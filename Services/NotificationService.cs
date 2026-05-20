using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class NotificationService : INotificationService
{
    private readonly INotificationRepository _repo;

    public NotificationService(INotificationRepository repo)
    {
        _repo = repo;
    }

    public async Task<List<NotificationDto>> GetByUserAsync(int userId)
    {
        var items = await _repo.GetByUserAsync(userId);
        return items.Select(n => new NotificationDto(
            n.Id, n.UserId, n.Title, n.Message, n.Type, n.IsRead, n.CreatedAt)).ToList();
    }

    public async Task<int> GetUnreadCountAsync(int userId)
        => await _repo.GetUnreadCountAsync(userId);

    public async Task MarkAsReadAsync(int id)
    {
        var notif = await _repo.GetByIdAsync(id);
        if (notif != null) { notif.IsRead = true; await _repo.UpdateAsync(notif); await _repo.SaveChangesAsync(); }
    }

    public async Task<NotificationDto> CreateAsync(CreateNotificationDto dto)
    {
        var notif = new Notification
        {
            UserId = dto.UserId, Title = dto.Title, Message = dto.Message,
            Type = dto.Type, IsRead = false, CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(notif);
        await _repo.SaveChangesAsync();
        return new NotificationDto(notif.Id, notif.UserId, notif.Title, notif.Message,
            notif.Type, notif.IsRead, notif.CreatedAt);
    }
}
