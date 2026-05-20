using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface INotificationService
{
    Task<List<NotificationDto>> GetByUserAsync(int userId);
    Task<int> GetUnreadCountAsync(int userId);
    Task MarkAsReadAsync(int id);
    Task<NotificationDto> CreateAsync(CreateNotificationDto dto);
}
