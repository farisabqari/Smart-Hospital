using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class SessionService : ISessionService
{
    private readonly AppDbContext _context;
    private readonly IRepository<UserSession> _repo;
    private readonly IActivityLogService _log;

    public SessionService(AppDbContext context, IRepository<UserSession> repo, IActivityLogService log)
    {
        _context = context;
        _repo = repo;
        _log = log;
    }

    public async Task<List<UserSessionDto>> GetUserSessionsAsync(int userId)
    {
        var sessions = await _context.UserSessions
            .Where(s => s.UserId == userId)
            .OrderByDescending(s => s.CreatedAt)
            .ToListAsync();
        return sessions.Select(Map).ToList();
    }

    public async Task<List<UserSessionDto>> GetAllActiveSessionsAsync()
    {
        var sessions = await _context.UserSessions
            .Include(s => s.User)
            .Where(s => s.IsActive)
            .OrderByDescending(s => s.LastActivity)
            .ToListAsync();
        return sessions.Select(Map).ToList();
    }

    public async Task TerminateSessionAsync(int id)
    {
        var session = await _repo.GetByIdAsync(id);
        if (session == null) throw new KeyNotFoundException("Session not found");
        session.IsActive = false;
        session.LastActivity = DateTime.UtcNow;
        await _repo.UpdateAsync(session);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Terminate", "UserSession", id, $"Session #{id} terminated");
    }

    private static UserSessionDto Map(UserSession s) => new(
        s.Id, s.UserId, s.DeviceInfo, s.IpAddress, s.IsActive, s.CreatedAt, s.LastActivity);
}
