using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IMedicalRecordService
{
    Task<List<MedicalRecordDto>> GetByPatientAsync(int patientId);
    Task<MedicalRecordDto> CreateAsync(CreateMedicalRecordDto dto);
    Task<MedicalRecordDto> UpdateAsync(int id, UpdateMedicalRecordDto dto);
}
