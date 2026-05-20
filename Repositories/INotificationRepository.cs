using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface INotificationRepository : IRepository<Notification>
{
    Task<List<Notification>> GetByUserAsync(int userId);
    Task<int> GetUnreadCountAsync(int userId);
}
