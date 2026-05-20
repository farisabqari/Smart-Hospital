using System.ComponentModel.DataAnnotations;

namespace SmartHospitalAPI.Models;

public class Appointment
{
    public int Id { get; set; }

    public int PatientId { get; set; }
    public Patient Patient { get; set; } = null!;

    public int DoctorId { get; set; }
    public Doctor Doctor { get; set; } = null!;

    public DateTime AppointmentDate { get; set; }

    [MaxLength(5)]
    public string StartTime { get; set; } = string.Empty;

    [MaxLength(5)]
    public string EndTime { get; set; } = string.Empty;

    [Required, MaxLength(20)]
    public string Status { get; set; } = "Scheduled";

    [MaxLength(500)]
    public string Reason { get; set; } = string.Empty;

    public string Notes { get; set; } = string.Empty;

    public bool IsDeleted { get; set; }
    public DateTime? DeletedAt { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
