using System.ComponentModel.DataAnnotations;

namespace SmartHospitalAPI.Models;

public class MedicalRecord
{
    public int Id { get; set; }

    public int PatientId { get; set; }
    public Patient Patient { get; set; } = null!;

    public int DoctorId { get; set; }
    public Doctor Doctor { get; set; } = null!;

    public int? AppointmentId { get; set; }
    public Appointment? Appointment { get; set; }

    [MaxLength(500)]
    public string Diagnosis { get; set; } = string.Empty;

    public string Prescription { get; set; } = string.Empty;

    public string Notes { get; set; } = string.Empty;

    public DateTime RecordDate { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}
