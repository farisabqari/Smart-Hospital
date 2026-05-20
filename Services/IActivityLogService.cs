using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IActivityLogService
{
    Task<PagedResult<ActivityLogDto>> GetAllAsync(int page, int pageSize);
    Task LogAsync(string action, string entityType, int? entityId, string details, int? userId = null, string? userName = null);
}
