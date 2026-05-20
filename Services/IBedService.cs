using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IBedService
{
    Task<List<BedDto>> GetAllAsync();
    Task<BedDto> GetByIdAsync(int id);
    Task<List<BedDto>> GetAvailableAsync();
    Task<BedDto> CreateAsync(CreateBedDto dto);
    Task<BedDto> UpdateAsync(int id, UpdateBedDto dto);
    Task DeleteAsync(int id);
}
