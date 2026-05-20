namespace SmartHospitalAPI.DTOs;

public record MedicalRecordDto(
    int Id, int PatientId, string PatientName, int DoctorId,
    string DoctorName, int? AppointmentId, string Diagnosis,
    string Prescription, string Notes, DateTime RecordDate, DateTime CreatedAt);

public record CreateMedicalRecordDto(
    int PatientId, int DoctorId, int? AppointmentId,
    string Diagnosis, string Prescription, string Notes, DateTime RecordDate);

public record UpdateMedicalRecordDto(
    string Diagnosis, string Prescription, string Notes);
