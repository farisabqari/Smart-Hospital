using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IDepartmentService
{
    Task<List<DepartmentDto>> GetAllAsync();
    Task<DepartmentDto> GetByIdAsync(int id);
    Task<DepartmentDto> CreateAsync(CreateDepartmentDto dto);
    Task<List<DepartmentDto>> GetWithDoctorCountsAsync();
}
