using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class DoctorService : IDoctorService
{
    private readonly IDoctorRepository _repo;
    private readonly IActivityLogService _log;

    public DoctorService(IDoctorRepository repo, IActivityLogService log)
    {
        _repo = repo;
        _log = log;
    }

    public async Task<PagedResult<DoctorDto>> GetAllAsync(int page, int pageSize, string? search, string? sortBy, bool descending)
    {
        var (items, total) = await _repo.GetPagedAsync(page, pageSize, search, sortBy, descending);
        return new PagedResult<DoctorDto>(items.Select(Map).ToList(), total, page, pageSize);
    }

    public async Task<DoctorDto> GetByIdAsync(int id)
    {
        var d = await _repo.GetByIdAsync(id);
        return d == null ? throw new KeyNotFoundException("Doctor not found") : Map(d);
    }

    public async Task<DoctorDto> CreateAsync(CreateDoctorDto dto)
    {
        var doctor = new Doctor
        {
            FirstName = dto.FirstName, LastName = dto.LastName, Specialization = dto.Specialization,
            Phone = dto.Phone, Email = dto.Email, DepartmentId = dto.DepartmentId, IsAvailable = dto.IsAvailable,
            CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(doctor);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "Doctor", doctor.Id, $"Added doctor: Dr. {doctor.FirstName} {doctor.LastName}");
        return Map(doctor);
    }

    public async Task<DoctorDto> UpdateAsync(int id, UpdateDoctorDto dto)
    {
        var doctor = await _repo.GetByIdAsync(id);
        if (doctor == null) throw new KeyNotFoundException("Doctor not found");
        doctor.FirstName = dto.FirstName; doctor.LastName = dto.LastName;
        doctor.Specialization = dto.Specialization; doctor.Phone = dto.Phone; doctor.Email = dto.Email;
        doctor.DepartmentId = dto.DepartmentId; doctor.IsAvailable = dto.IsAvailable;
        await _repo.UpdateAsync(doctor);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "Doctor", doctor.Id, $"Updated doctor: Dr. {doctor.FirstName} {doctor.LastName}");
        return Map(doctor);
    }

    public async Task DeleteAsync(int id)
    {
        var doctor = await _repo.GetByIdAsync(id);
        if (doctor == null) throw new KeyNotFoundException("Doctor not found");
        doctor.IsDeleted = true;
        doctor.DeletedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(doctor);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "Doctor", id, $"Deleted doctor: Dr. {doctor.FirstName} {doctor.LastName}");
    }

    public async Task RestoreAsync(int id)
    {
        var doctor = await _repo.GetByIdAsync(id);
        if (doctor == null) throw new KeyNotFoundException("Doctor not found");
        doctor.IsDeleted = false;
        doctor.DeletedAt = null;
        await _repo.UpdateAsync(doctor);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Restore", "Doctor", id, $"Restored doctor: Dr. {doctor.FirstName} {doctor.LastName}");
    }

    public async Task<List<DoctorDto>> GetByDepartmentAsync(int departmentId)
    {
        var doctors = await _repo.GetByDepartmentAsync(departmentId);
        return doctors.Select(Map).ToList();
    }

    public async Task<List<DoctorDto>> GetAvailableAsync()
    {
        var doctors = await _repo.GetAvailableDoctorsAsync();
        return doctors.Select(Map).ToList();
    }

    private static DoctorDto Map(Doctor d) => new(
        d.Id, d.FirstName, d.LastName, d.Specialization, d.Phone, d.Email,
        d.DepartmentId, d.Department?.Name ?? "", d.IsAvailable, d.CreatedAt, d.Appointments?.Count ?? 0);
}
