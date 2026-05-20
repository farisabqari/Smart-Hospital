using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Services;

public class AnalyticsService : IAnalyticsService
{
    private readonly AppDbContext _context;

    public AnalyticsService(AppDbContext context)
    {
        _context = context;
    }

    public async Task<RevenueAnalyticsDto> GetRevenueAnalyticsAsync()
    {
        var invoices = await _context.Invoices.Where(i => i.Status == "Paid").ToListAsync();
        var total = invoices.Sum(i => i.TotalAmount);

        var now = DateTime.UtcNow;
        var monthStart = new DateTime(now.Year, now.Month, 1, 0, 0, 0, DateTimeKind.Utc);
        var monthlyInvoices = invoices.Where(i => i.PaidDate >= monthStart).ToList();
        var monthly = monthlyInvoices.Sum(i => i.TotalAmount);

        var dailyCount = Math.Max(1, DateTime.UtcNow.Day);
        var dailyAvg = monthly / dailyCount;

        var revenueByMonth = invoices
            .GroupBy(i => i.PaidDate.HasValue ? i.PaidDate.Value.ToString("yyyy-MM") : "Unknown")
            .ToDictionary(g => g.Key, g => g.Sum(i => i.TotalAmount));

        return new RevenueAnalyticsDto(total, monthly, Math.Round(dailyAvg, 2), revenueByMonth);
    }

    public async Task<List<AppointmentHeatmapDto>> GetAppointmentHeatmapAsync()
    {
        var appointments = await _context.Appointments.ToListAsync();
        var heatmap = appointments
            .GroupBy(a => new { Day = a.AppointmentDate.DayOfWeek.ToString(), Hour = a.StartTime?.Split(':')[0] ?? "00" })
            .Select(g => new AppointmentHeatmapDto(g.Key.Day, $"{g.Key.Hour}:00", g.Count()))
            .ToList();
        return heatmap;
    }

    public async Task<List<PeakHoursDto>> GetPeakHospitalHoursAsync()
    {
        var appointments = await _context.Appointments.ToListAsync();
        var peak = appointments
            .GroupBy(a => int.Parse(a.StartTime?.Split(':')[0] ?? "0"))
            .Select(g => new PeakHoursDto(g.Key, g.Count()))
            .OrderByDescending(p => p.AppointmentCount)
            .ToList();
        return peak;
    }

    public async Task<List<DoctorPerformanceDto>> GetDoctorPerformanceTrendsAsync()
    {
        var doctors = await _context.Doctors.Include(d => d.Appointments).ToListAsync();
        return doctors.Select(d =>
        {
            var total = d.Appointments?.Count ?? 0;
            var completed = d.Appointments?.Count(a => a.Status == "Completed") ?? 0;
            return new DoctorPerformanceDto(
                d.Id, $"Dr. {d.FirstName} {d.LastName}".Trim(),
                total, completed, total > 0 ? Math.Round((double)completed / total * 5, 1) : 0);
        }).ToList();
    }

    public async Task<List<DepartmentActivityDto>> GetDepartmentActivityStatsAsync()
    {
        var depts = await _context.Departments
            .Include(d => d.Doctors)
            .ThenInclude(doc => doc.Appointments)
            .ToListAsync();

        return depts.Select(d =>
        {
            var appointmentCount = d.Doctors?.Sum(doc => doc.Appointments?.Count ?? 0) ?? 0;
            var patientIds = d.Doctors?.SelectMany(doc => doc.Appointments ?? Enumerable.Empty<Appointment>())
                .Select(a => a.PatientId).Distinct().Count() ?? 0;
            return new DepartmentActivityDto(
                d.Name, appointmentCount, patientIds, d.Doctors?.Count ?? 0);
        }).ToList();
    }
}
