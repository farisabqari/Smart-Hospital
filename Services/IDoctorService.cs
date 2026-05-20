using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IDoctorService
{
    Task<PagedResult<DoctorDto>> GetAllAsync(int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true);
    Task<DoctorDto> GetByIdAsync(int id);
    Task<DoctorDto> CreateAsync(CreateDoctorDto dto);
    Task<DoctorDto> UpdateAsync(int id, UpdateDoctorDto dto);
    Task DeleteAsync(int id);
    Task RestoreAsync(int id);
    Task<List<DoctorDto>> GetByDepartmentAsync(int departmentId);
    Task<List<DoctorDto>> GetAvailableAsync();
}
