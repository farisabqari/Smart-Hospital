using System.Security.Claims;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class ActivityLogService : IActivityLogService
{
    private readonly IActivityLogRepository _repo;
    private readonly IHttpContextAccessor _http;

    public ActivityLogService(IActivityLogRepository repo, IHttpContextAccessor http)
    {
        _repo = repo;
        _http = http;
    }

    public async Task<PagedResult<ActivityLogDto>> GetAllAsync(int page, int pageSize)
    {
        var (items, total) = await _repo.GetPagedAsync(page, pageSize);
        return new PagedResult<ActivityLogDto>(
            items.Select(l => new ActivityLogDto(l.Id, l.UserId, l.UserName, l.Action,
                l.EntityType, l.EntityId, l.Details, l.Timestamp)).ToList(),
            total, page, pageSize);
    }

    public async Task LogAsync(string action, string entityType, int? entityId, string details, int? userId, string? userName)
    {
        userId ??= GetCurrentUserId();
        userName ??= GetCurrentUserName() ?? "System";

        var log = new ActivityLog
        {
            UserId = userId, UserName = userName, Action = action,
            EntityType = entityType, EntityId = entityId, Details = details,
            Timestamp = DateTime.UtcNow
        };
        await _repo.AddAsync(log);
        await _repo.SaveChangesAsync();
    }

    private int? GetCurrentUserId()
    {
        var claim = _http.HttpContext?.User?.FindFirst(ClaimTypes.NameIdentifier);
        return claim != null ? int.Parse(claim.Value) : null;
    }

    private string? GetCurrentUserName()
    {
        return _http.HttpContext?.User?.FindFirst(ClaimTypes.GivenName)?.Value;
    }
}
