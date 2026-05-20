using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IPrescriptionService
{
    Task<List<PrescriptionDto>> GetAllAsync();
    Task<PrescriptionDto> GetByIdAsync(int id);
    Task<List<PrescriptionDto>> GetByPatientAsync(int patientId);
    Task<PrescriptionDto> CreateAsync(CreatePrescriptionDto dto);
    Task<PrescriptionDto> UpdateAsync(int id, UpdatePrescriptionDto dto);
    Task DeleteAsync(int id);
}
