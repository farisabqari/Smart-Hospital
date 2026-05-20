using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class EMRService : IEMRService
{
    private readonly IRepository<EMR> _repo;
    private readonly AppDbContext _context;
    private readonly IActivityLogService _log;

    public EMRService(IRepository<EMR> repo, AppDbContext context, IActivityLogService log)
    {
        _repo = repo;
        _context = context;
        _log = log;
    }

    public async Task<List<EMRDto>> GetAllAsync()
    {
        var records = await _context.EMRs
            .Include(e => e.Patient)
            .Include(e => e.Doctor)
            .OrderByDescending(e => e.CreatedAt)
            .ToListAsync();
        return records.Select(Map).ToList();
    }

    public async Task<EMRDto> GetByIdAsync(int id)
    {
        var record = await _context.EMRs
            .Include(e => e.Patient)
            .Include(e => e.Doctor)
            .FirstOrDefaultAsync(e => e.Id == id);
        return record == null ? throw new KeyNotFoundException("EMR not found") : Map(record);
    }

    public async Task<List<EMRDto>> GetByPatientAsync(int patientId)
    {
        var records = await _context.EMRs
            .Include(e => e.Patient)
            .Include(e => e.Doctor)
            .Where(e => e.PatientId == patientId)
            .OrderByDescending(e => e.RecordDate)
            .ToListAsync();
        return records.Select(Map).ToList();
    }

    public async Task<EMRDto> CreateAsync(CreateEMRDto dto)
    {
        var record = new EMR
        {
            PatientId = dto.PatientId, DoctorId = dto.DoctorId,
            BloodType = dto.BloodType, Allergies = dto.Allergies,
            ChronicDiseases = dto.ChronicDiseases, Diagnosis = dto.Diagnosis,
            Treatment = dto.Treatment, DoctorNotes = dto.DoctorNotes,
            LabResults = dto.LabResults, RecordDate = dto.RecordDate,
            CreatedAt = DateTime.UtcNow, UpdatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(record);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "EMR", record.Id, $"EMR created for patient #{dto.PatientId}");
        return await GetByIdAsync(record.Id);
    }

    public async Task<EMRDto> UpdateAsync(int id, UpdateEMRDto dto)
    {
        var record = await _repo.GetByIdAsync(id);
        if (record == null) throw new KeyNotFoundException("EMR not found");
        record.BloodType = dto.BloodType; record.Allergies = dto.Allergies;
        record.ChronicDiseases = dto.ChronicDiseases; record.Diagnosis = dto.Diagnosis;
        record.Treatment = dto.Treatment; record.DoctorNotes = dto.DoctorNotes;
        record.LabResults = dto.LabResults; record.UpdatedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(record);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "EMR", id, $"EMR #{id} updated");
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var record = await _repo.GetByIdAsync(id);
        if (record == null) throw new KeyNotFoundException("EMR not found");
        await _repo.DeleteAsync(record);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "EMR", id, $"EMR #{id} deleted");
    }

    private static EMRDto Map(EMR e) => new(
        e.Id, e.PatientId, $"{e.Patient?.FirstName} {e.Patient?.LastName}".Trim(),
        e.DoctorId, e.Doctor != null ? $"Dr. {e.Doctor.FirstName} {e.Doctor.LastName}".Trim() : null,
        e.BloodType, e.Allergies, e.ChronicDiseases, e.Diagnosis, e.Treatment,
        e.DoctorNotes, e.LabResults, e.DocumentPaths, e.RecordDate, e.CreatedAt, e.UpdatedAt);
}
