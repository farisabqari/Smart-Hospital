using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IPatientService
{
    Task<PagedResult<PatientDto>> GetAllAsync(int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true);
    Task<PatientDto> GetByIdAsync(int id);
    Task<PatientDto> CreateAsync(CreatePatientDto dto);
    Task<PatientDto> UpdateAsync(int id, UpdatePatientDto dto);
    Task DeleteAsync(int id);
    Task RestoreAsync(int id);
}
