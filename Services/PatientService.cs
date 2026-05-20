using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class PatientService : IPatientService
{
    private readonly IPatientRepository _repo;
    private readonly IActivityLogService _log;

    public PatientService(IPatientRepository repo, IActivityLogService log)
    {
        _repo = repo;
        _log = log;
    }

    public async Task<PagedResult<PatientDto>> GetAllAsync(int page, int pageSize, string? search, string? sortBy, bool descending)
    {
        var (items, total) = await _repo.GetPagedAsync(page, pageSize, search, sortBy, descending);
        return new PagedResult<PatientDto>(
            items.Select(Map).ToList(), total, page, pageSize);
    }

    public async Task<PatientDto> GetByIdAsync(int id)
    {
        var p = await _repo.GetPatientWithAppointmentsAsync(id);
        return p == null ? throw new KeyNotFoundException("Patient not found") : Map(p);
    }

    public async Task<PatientDto> CreateAsync(CreatePatientDto dto)
    {
        var patient = new Patient
        {
            FirstName = dto.FirstName, LastName = dto.LastName, DateOfBirth = dto.DateOfBirth,
            Gender = dto.Gender, Phone = dto.Phone, Email = dto.Email, Address = dto.Address,
            BloodType = dto.BloodType, Allergies = dto.Allergies, CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(patient);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "Patient", patient.Id, $"Registered patient: {patient.FirstName} {patient.LastName}");
        return Map(patient);
    }

    public async Task<PatientDto> UpdateAsync(int id, UpdatePatientDto dto)
    {
        var patient = await _repo.GetByIdAsync(id);
        if (patient == null) throw new KeyNotFoundException("Patient not found");
        patient.FirstName = dto.FirstName; patient.LastName = dto.LastName;
        patient.DateOfBirth = dto.DateOfBirth; patient.Gender = dto.Gender;
        patient.Phone = dto.Phone; patient.Email = dto.Email;
        patient.Address = dto.Address; patient.BloodType = dto.BloodType; patient.Allergies = dto.Allergies;
        await _repo.UpdateAsync(patient);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "Patient", patient.Id, $"Updated patient: {patient.FirstName} {patient.LastName}");
        return Map(patient);
    }

    public async Task DeleteAsync(int id)
    {
        var patient = await _repo.GetByIdAsync(id);
        if (patient == null) throw new KeyNotFoundException("Patient not found");
        patient.IsDeleted = true;
        patient.DeletedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(patient);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "Patient", id, $"Deleted patient: {patient.FirstName} {patient.LastName}");
    }

    public async Task RestoreAsync(int id)
    {
        var patient = await _repo.GetByIdAsync(id);
        if (patient == null) throw new KeyNotFoundException("Patient not found");
        patient.IsDeleted = false;
        patient.DeletedAt = null;
        await _repo.UpdateAsync(patient);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Restore", "Patient", id, $"Restored patient: {patient.FirstName} {patient.LastName}");
    }

    private static PatientDto Map(Patient p) => new(
        p.Id, p.FirstName, p.LastName, p.DateOfBirth, p.Gender, p.Phone, p.Email,
        p.Address, p.BloodType, p.Allergies, p.CreatedAt, p.Appointments?.Count ?? 0);
}
