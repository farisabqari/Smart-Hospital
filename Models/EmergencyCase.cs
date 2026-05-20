namespace SmartHospitalAPI.Models;

public class EmergencyCase
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public string Priority { get; set; } = "Medium";
    public string Condition { get; set; } = string.Empty;
    public string TriageNotes { get; set; } = string.Empty;
    public int? AssignedDoctorId { get; set; }
    public string Status { get; set; } = "Waiting";
    public DateTime ArrivalTime { get; set; } = DateTime.UtcNow;
    public DateTime? TreatedTime { get; set; }
    public string RoomNumber { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Patient Patient { get; set; } = null!;
    public Doctor? AssignedDoctor { get; set; }
}
