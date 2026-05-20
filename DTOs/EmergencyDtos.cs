namespace SmartHospitalAPI.DTOs;

public record EmergencyCaseDto(
    int Id, int PatientId, string PatientName, string Priority,
    string Condition, string TriageNotes, int? AssignedDoctorId, string? DoctorName,
    string Status, DateTime ArrivalTime, DateTime? TreatedTime, string RoomNumber
);

public record CreateEmergencyCaseDto(
    int PatientId, string Priority, string Condition, string TriageNotes,
    int? AssignedDoctorId, string RoomNumber
);

public record UpdateEmergencyCaseDto(
    string Priority, string Condition, string TriageNotes,
    int? AssignedDoctorId, string Status, string RoomNumber
);
