namespace SmartHospitalAPI.Models;

public class Invoice
{
    public int Id { get; set; }
    public string InvoiceNumber { get; set; } = string.Empty;
    public int PatientId { get; set; }
    public int? AppointmentId { get; set; }
    public decimal ConsultationFee { get; set; }
    public decimal TreatmentFee { get; set; }
    public decimal MedicineFee { get; set; }
    public decimal AdditionalCharges { get; set; }
    public decimal TotalAmount => ConsultationFee + TreatmentFee + MedicineFee + AdditionalCharges;
    public string Status { get; set; } = "Pending";
    public DateTime IssueDate { get; set; } = DateTime.UtcNow;
    public DateTime? PaidDate { get; set; }
    public string PaymentMethod { get; set; } = string.Empty;
    public string Notes { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Patient Patient { get; set; } = null!;
    public Appointment? Appointment { get; set; }
}
