namespace SmartHospitalAPI.Models;

public class Bed
{
    public int Id { get; set; }
    public string BedNumber { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public string Status { get; set; } = "Available";
    public int? PatientId { get; set; }
    public int? DepartmentId { get; set; }
    public DateTime? AssignedDate { get; set; }
    public string Notes { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Patient? Patient { get; set; }
    public Department? Department { get; set; }
}
