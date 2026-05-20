namespace SmartHospitalAPI.DTOs;

public record AppointmentDto(
    int Id, int PatientId, string PatientName, int DoctorId,
    string DoctorName, string DoctorSpecialization, DateTime AppointmentDate,
    string StartTime, string EndTime, string Status, string Reason,
    string Notes, DateTime CreatedAt);

public record CreateAppointmentDto(
    int PatientId, int DoctorId, DateTime AppointmentDate,
    string StartTime, string EndTime, string Reason, string Notes);

public record UpdateAppointmentDto(string? Status, string? Notes);

public record AppointmentStatusCount(string Status, int Count);
