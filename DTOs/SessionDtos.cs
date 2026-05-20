namespace SmartHospitalAPI.DTOs;

public record UserSessionDto(int Id, int UserId, string DeviceInfo, string IpAddress, bool IsActive, DateTime CreatedAt, DateTime? LastActivity);
