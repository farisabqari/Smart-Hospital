namespace SmartHospitalAPI.DTOs;

public record NotificationDto(
    int Id, int UserId, string Title, string Message,
    string Type, bool IsRead, DateTime CreatedAt);

public record CreateNotificationDto(
    int UserId, string Title, string Message, string Type);

public record MarkReadDto(bool IsRead);
