using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class AppointmentRepository : Repository<Appointment>, IAppointmentRepository
{
    public AppointmentRepository(AppDbContext context) : base(context) { }

    private IQueryable<Appointment> IncludeRelated()
        => _dbSet.Include(a => a.Patient).Include(a => a.Doctor).ThenInclude(d => d.Department).Where(a => !a.IsDeleted);

    public async Task<(List<Appointment> Items, int Total)> GetPagedAsync(
        int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true)
    {
        var query = IncludeRelated().AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(a =>
                a.Patient.FirstName.ToLower().Contains(s) ||
                a.Patient.LastName.ToLower().Contains(s) ||
                a.Doctor.FirstName.ToLower().Contains(s) ||
                a.Doctor.LastName.ToLower().Contains(s) ||
                a.Status.ToLower().Contains(s) ||
                a.Reason.ToLower().Contains(s));
        }

        var total = await query.CountAsync();

        query = (sortBy?.ToLower()) switch
        {
            "date" => descending ? query.OrderByDescending(a => a.AppointmentDate) : query.OrderBy(a => a.AppointmentDate),
            "patient" => descending ? query.OrderByDescending(a => a.Patient.LastName) : query.OrderBy(a => a.Patient.LastName),
            "doctor" => descending ? query.OrderByDescending(a => a.Doctor.LastName) : query.OrderBy(a => a.Doctor.LastName),
            "status" => descending ? query.OrderByDescending(a => a.Status) : query.OrderBy(a => a.Status),
            _ => descending ? query.OrderByDescending(a => a.AppointmentDate).ThenByDescending(a => a.StartTime) : query.OrderBy(a => a.AppointmentDate).ThenBy(a => a.StartTime)
        };

        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }

    public async Task<List<Appointment>> GetByPatientAsync(int patientId)
        => await IncludeRelated().Where(a => a.PatientId == patientId).OrderByDescending(a => a.AppointmentDate).ToListAsync();

    public async Task<List<Appointment>> GetByDoctorAsync(int doctorId)
        => await IncludeRelated().Where(a => a.DoctorId == doctorId).OrderByDescending(a => a.AppointmentDate).ToListAsync();

    public async Task<List<Appointment>> GetByDateAsync(DateTime date)
        => await IncludeRelated().Where(a => a.AppointmentDate.Date == date.Date).OrderBy(a => a.StartTime).ToListAsync();

    public async Task<List<Appointment>> GetTodayAppointmentsAsync()
        => await GetByDateAsync(DateTime.UtcNow);

    public async Task<List<Appointment>> GetByStatusAsync(string status)
        => await IncludeRelated().Where(a => a.Status == status).OrderByDescending(a => a.AppointmentDate).ToListAsync();

    public async Task<List<AppointmentStatusCount>> GetStatusCountsAsync()
        => await _dbSet.Where(a => !a.IsDeleted).GroupBy(a => a.Status)
            .Select(g => new AppointmentStatusCount(g.Key, g.Count()))
            .ToListAsync();
}

public record AppointmentStatusCount(string Status, int Count);
