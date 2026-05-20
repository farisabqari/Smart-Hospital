using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IEmergencyService
{
    Task<List<EmergencyCaseDto>> GetAllAsync();
    Task<EmergencyCaseDto> GetByIdAsync(int id);
    Task<EmergencyCaseDto> CreateAsync(CreateEmergencyCaseDto dto);
    Task<EmergencyCaseDto> UpdateAsync(int id, UpdateEmergencyCaseDto dto);
    Task DeleteAsync(int id);
}
