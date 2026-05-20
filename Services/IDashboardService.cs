using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IDashboardService
{
    Task<DashboardStatsDto> GetStatsAsync();
}
