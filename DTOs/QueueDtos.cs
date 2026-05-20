namespace SmartHospitalAPI.DTOs;

public record QueueEntryDto(
    int Id, int QueueNumber, int PatientId, string PatientName,
    int DoctorId, string DoctorName, int DepartmentId, string DepartmentName,
    string Status, string? RoomNumber, DateTime CreatedAt, DateTime? CalledAt, DateTime? CompletedAt);

public record CreateQueueEntryDto(int PatientId, int DoctorId, int DepartmentId, string? RoomNumber);
