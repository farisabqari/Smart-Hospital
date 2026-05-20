using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IEMRService
{
    Task<List<EMRDto>> GetAllAsync();
    Task<EMRDto> GetByIdAsync(int id);
    Task<List<EMRDto>> GetByPatientAsync(int patientId);
    Task<EMRDto> CreateAsync(CreateEMRDto dto);
    Task<EMRDto> UpdateAsync(int id, UpdateEMRDto dto);
    Task DeleteAsync(int id);
}
