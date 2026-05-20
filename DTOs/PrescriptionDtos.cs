namespace SmartHospitalAPI.DTOs;

public record PrescriptionDto(
    int Id, int PatientId, string PatientName, int DoctorId, string DoctorName,
    int? AppointmentId, string MedicineName, string Dosage, string Frequency,
    string Duration, string Instructions, DateTime PrescriptionDate, DateTime CreatedAt
);

public record CreatePrescriptionDto(
    int PatientId, int? AppointmentId, string MedicineName, string Dosage,
    string Frequency, string Duration, string Instructions
);

public record UpdatePrescriptionDto(
    string MedicineName, string Dosage, string Frequency,
    string Duration, string Instructions
);
