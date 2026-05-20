using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class AppointmentService : IAppointmentService
{
    private readonly IAppointmentRepository _repo;
    private readonly IActivityLogService _log;

    public AppointmentService(IAppointmentRepository repo, IActivityLogService log)
    {
        _repo = repo;
        _log = log;
    }

    public async Task<PagedResult<AppointmentDto>> GetAllAsync(int page, int pageSize, string? search, string? sortBy, bool descending)
    {
        var (items, total) = await _repo.GetPagedAsync(page, pageSize, search, sortBy, descending);
        return new PagedResult<AppointmentDto>(items.Select(Map).ToList(), total, page, pageSize);
    }

    public async Task<AppointmentDto> GetByIdAsync(int id)
    {
        var a = await _repo.GetByIdAsync(id);
        return a == null ? throw new KeyNotFoundException("Appointment not found") : Map(a);
    }

    public async Task<AppointmentDto> CreateAsync(CreateAppointmentDto dto)
    {
        var appointment = new Appointment
        {
            PatientId = dto.PatientId, DoctorId = dto.DoctorId, AppointmentDate = dto.AppointmentDate,
            StartTime = dto.StartTime, EndTime = dto.EndTime, Reason = dto.Reason, Notes = dto.Notes,
            Status = "Scheduled", CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(appointment);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "Appointment", appointment.Id, $"Booked appointment for patient #{dto.PatientId}");
        return Map(appointment);
    }

    public async Task<AppointmentDto> UpdateAsync(int id, UpdateAppointmentDto dto)
    {
        var appointment = await _repo.GetByIdAsync(id);
        if (appointment == null) throw new KeyNotFoundException("Appointment not found");
        if (dto.Status != null) appointment.Status = dto.Status;
        if (dto.Notes != null) appointment.Notes = dto.Notes;
        await _repo.UpdateAsync(appointment);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "Appointment", id, $"Updated appointment #{id} status to {appointment.Status}");
        return Map(appointment);
    }

    public async Task DeleteAsync(int id)
    {
        var appointment = await _repo.GetByIdAsync(id);
        if (appointment == null) throw new KeyNotFoundException("Appointment not found");
        appointment.IsDeleted = true;
        appointment.DeletedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(appointment);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "Appointment", id, $"Cancelled appointment #{id}");
    }

    public async Task RestoreAsync(int id)
    {
        var appointment = await _repo.GetByIdAsync(id);
        if (appointment == null) throw new KeyNotFoundException("Appointment not found");
        appointment.IsDeleted = false;
        appointment.DeletedAt = null;
        await _repo.UpdateAsync(appointment);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Restore", "Appointment", id, $"Restored appointment #{id}");
    }

    public async Task<List<AppointmentDto>> GetByPatientAsync(int patientId)
    {
        var items = await _repo.GetByPatientAsync(patientId);
        return items.Select(Map).ToList();
    }

    public async Task<List<AppointmentDto>> GetByDoctorAsync(int doctorId)
    {
        var items = await _repo.GetByDoctorAsync(doctorId);
        return items.Select(Map).ToList();
    }

    public async Task<List<AppointmentDto>> GetByDateAsync(DateTime date)
    {
        var items = await _repo.GetByDateAsync(date);
        return items.Select(Map).ToList();
    }

    private static AppointmentDto Map(Appointment a) => new(
        a.Id, a.PatientId, $"{a.Patient?.FirstName} {a.Patient?.LastName}".Trim(),
        a.DoctorId, $"Dr. {a.Doctor?.FirstName} {a.Doctor?.LastName}".Trim(),
        a.Doctor?.Specialization ?? "", a.AppointmentDate, a.StartTime, a.EndTime,
        a.Status, a.Reason, a.Notes, a.CreatedAt);
}
