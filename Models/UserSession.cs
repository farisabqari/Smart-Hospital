namespace SmartHospitalAPI.Models;

public class UserSession
{
    public int Id { get; set; }
    public int UserId { get; set; }
    public string DeviceInfo { get; set; } = string.Empty;
    public string IpAddress { get; set; } = string.Empty;
    public string TokenId { get; set; } = string.Empty;
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? LastActivity { get; set; }

    public User User { get; set; } = null!;
}
