using System.ComponentModel.DataAnnotations;

namespace SmartHospitalAPI.Models;

public class QueueEntry
{
    public int Id { get; set; }

    public int PatientId { get; set; }
    public Patient Patient { get; set; } = null!;

    public int DoctorId { get; set; }
    public Doctor Doctor { get; set; } = null!;

    public int DepartmentId { get; set; }
    public Department Department { get; set; } = null!;

    public int QueueNumber { get; set; }

    [MaxLength(10)]
    public string? RoomNumber { get; set; }

    [Required, MaxLength(20)]
    public string Status { get; set; } = "Waiting";

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? CalledAt { get; set; }
    public DateTime? CompletedAt { get; set; }
}
