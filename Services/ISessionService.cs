using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface ISessionService
{
    Task<List<UserSessionDto>> GetUserSessionsAsync(int userId);
    Task<List<UserSessionDto>> GetAllActiveSessionsAsync();
    Task TerminateSessionAsync(int id);
}
