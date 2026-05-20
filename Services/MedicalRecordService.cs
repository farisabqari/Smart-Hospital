using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class MedicalRecordService : IMedicalRecordService
{
    private readonly IMedicalRecordRepository _repo;
    private readonly IActivityLogService _log;

    public MedicalRecordService(IMedicalRecordRepository repo, IActivityLogService log)
    {
        _repo = repo;
        _log = log;
    }

    public async Task<List<MedicalRecordDto>> GetByPatientAsync(int patientId)
    {
        var records = await _repo.GetByPatientAsync(patientId);
        return records.Select(Map).ToList();
    }

    public async Task<MedicalRecordDto> CreateAsync(CreateMedicalRecordDto dto)
    {
        var record = new MedicalRecord
        {
            PatientId = dto.PatientId, DoctorId = dto.DoctorId, AppointmentId = dto.AppointmentId,
            Diagnosis = dto.Diagnosis, Prescription = dto.Prescription, Notes = dto.Notes,
            RecordDate = dto.RecordDate, CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(record);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "MedicalRecord", record.Id, $"Medical record created for patient #{dto.PatientId}");
        return Map(record);
    }

    public async Task<MedicalRecordDto> UpdateAsync(int id, UpdateMedicalRecordDto dto)
    {
        var record = await _repo.GetByIdAsync(id);
        if (record == null) throw new KeyNotFoundException("Medical record not found");
        record.Diagnosis = dto.Diagnosis; record.Prescription = dto.Prescription; record.Notes = dto.Notes;
        await _repo.UpdateAsync(record);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "MedicalRecord", id, $"Medical record #{id} updated");
        return Map(record);
    }

    private static MedicalRecordDto Map(MedicalRecord m) => new(
        m.Id, m.PatientId, "", m.DoctorId,
        $"Dr. {m.Doctor?.FirstName} {m.Doctor?.LastName}".Trim(), m.AppointmentId,
        m.Diagnosis, m.Prescription, m.Notes, m.RecordDate, m.CreatedAt);
}
