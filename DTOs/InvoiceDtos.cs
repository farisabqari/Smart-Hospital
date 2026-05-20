namespace SmartHospitalAPI.DTOs;

public record InvoiceDto(
    int Id, string InvoiceNumber, int PatientId, string PatientName,
    int? AppointmentId, decimal ConsultationFee, decimal TreatmentFee,
    decimal MedicineFee, decimal AdditionalCharges, decimal TotalAmount,
    string Status, DateTime IssueDate, DateTime? PaidDate, string PaymentMethod,
    string Notes
);

public record CreateInvoiceDto(
    int PatientId, int? AppointmentId, decimal ConsultationFee,
    decimal TreatmentFee, decimal MedicineFee, decimal AdditionalCharges,
    string Notes
);

public record UpdateInvoiceStatusDto(string Status, string PaymentMethod);
