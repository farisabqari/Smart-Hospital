using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public class DashboardService : IDashboardService
{
    private readonly AppDbContext _context;

    public DashboardService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardStatsDto> GetStatsAsync()
    {
        var today = DateTime.UtcNow.Date;
        var tomorrow = today.AddDays(1);

        var totalPatients = await _context.Patients.CountAsync(p => !p.IsDeleted);
        var totalDoctors = await _context.Doctors.CountAsync(d => !d.IsDeleted);
        var totalAppointments = await _context.Appointments.CountAsync(a => !a.IsDeleted);
        var todayAppointments = await _context.Appointments.CountAsync(a => 
            a.AppointmentDate >= today && a.AppointmentDate < tomorrow && !a.IsDeleted);
        var waitingQueue = await _context.QueueEntries.CountAsync(q => q.Status == "Waiting");
        var completedToday = await _context.Appointments.CountAsync(a =>
            a.AppointmentDate >= today && a.AppointmentDate < tomorrow && a.Status == "Completed" && !a.IsDeleted);
        var totalDepartments = await _context.Departments.CountAsync();
        var emergencyCases = await _context.Appointments.CountAsync(a =>
            a.AppointmentDate >= today && a.AppointmentDate < tomorrow && a.Reason.Contains("Emergency"));

        var todayList = await _context.Appointments
            .Include(a => a.Patient).Include(a => a.Doctor)
            .Where(a => a.AppointmentDate >= today && a.AppointmentDate < tomorrow && !a.IsDeleted)
            .OrderBy(a => a.StartTime).ToListAsync();

        var currentQueue = await _context.QueueEntries
            .Include(q => q.Patient).Include(q => q.Doctor).Include(q => q.Department)
            .Where(q => q.Status == "Waiting" || q.Status == "InProgress")
            .OrderBy(q => q.QueueNumber).ToListAsync();

        var statusBreakdown = await _context.Appointments
            .Where(a => !a.IsDeleted)
            .GroupBy(a => a.Status)
            .Select(g => new AppointmentStatusCount(g.Key, g.Count()))
            .ToListAsync();

        var monthlyRaw = await _context.Appointments
            .Where(a => !a.IsDeleted)
            .GroupBy(a => new { a.AppointmentDate.Year, a.AppointmentDate.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .OrderBy(m => m.Year).ThenBy(m => m.Month)
            .ToListAsync();

        var monthlyData = monthlyRaw.Select(m => new MonthlyAppointmentCount(
            $"{m.Year}-{m.Month:D2}", m.Count)).ToList();

        var topDoctors = await _context.Appointments
            .Where(a => !a.IsDeleted)
            .GroupBy(a => new { a.DoctorId, a.Doctor.FirstName, a.Doctor.LastName, a.Doctor.Specialization })
            .Select(g => new {
                g.Key.DoctorId,
                Name = $"Dr. {g.Key.FirstName} {g.Key.LastName}",
                g.Key.Specialization,
                Count = g.Count()
            })
            .OrderByDescending(d => d.Count)
            .Take(5)
            .ToListAsync();

        var topDoctorsDto = topDoctors.Select(d => new TopDoctorDto(
            d.DoctorId, d.Name, d.Specialization, d.Count)).ToList();

        var deptStats = await _context.Departments
            .Select(d => new {
                d.Name,
                DoctorCount = d.Doctors.Count,
                AppointmentCount = d.Doctors.SelectMany(doc => doc.Appointments).Count()
            })
            .ToListAsync();

        var deptStatsDto = deptStats.Select(d => new DepartmentStatsDto(
            d.Name, d.DoctorCount, d.AppointmentCount)).ToList();

        var growthRaw = await _context.Patients
            .Where(p => !p.IsDeleted)
            .GroupBy(p => new { p.CreatedAt.Year, p.CreatedAt.Month })
            .Select(g => new { g.Key.Year, g.Key.Month, Count = g.Count() })
            .OrderBy(p => p.Year).ThenBy(p => p.Month)
            .ToListAsync();

        var patientGrowth = growthRaw.Select(p => new PatientGrowthDto(
            $"{p.Year}-{p.Month:D2}", p.Count)).ToList();

        return new DashboardStatsDto(
            totalPatients, totalDoctors, totalAppointments, todayAppointments,
            waitingQueue, completedToday, totalDepartments,
            emergencyCases, 0m,
            todayList.Select(a => new AppointmentDto(
                a.Id, a.PatientId, $"{a.Patient.FirstName} {a.Patient.LastName}", a.DoctorId,
                $"Dr. {a.Doctor.FirstName} {a.Doctor.LastName}", a.Doctor.Specialization,
                a.AppointmentDate, a.StartTime, a.EndTime, a.Status, a.Reason, a.Notes, a.CreatedAt)).ToList(),
            currentQueue.Select(q => new QueueEntryDto(
                q.Id, q.QueueNumber, q.PatientId, $"{q.Patient.FirstName} {q.Patient.LastName}",
                q.DoctorId, $"Dr. {q.Doctor.FirstName} {q.Doctor.LastName}", q.DepartmentId,
                q.Department.Name, q.Status, q.RoomNumber, q.CreatedAt, q.CalledAt, q.CompletedAt)).ToList(),
            statusBreakdown, monthlyData, topDoctorsDto, deptStatsDto, patientGrowth);
    }
}
