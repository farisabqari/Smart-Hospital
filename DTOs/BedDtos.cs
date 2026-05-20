namespace SmartHospitalAPI.DTOs;

public record BedDto(
    int Id, string BedNumber, string Category, string Status,
    int? PatientId, string? PatientName, int? DepartmentId, string? DepartmentName,
    DateTime? AssignedDate, string Notes
);

public record CreateBedDto(
    string BedNumber, string Category, string Notes
);

public record UpdateBedDto(
    string Status, int? PatientId, int? DepartmentId, DateTime? AssignedDate, string Notes
);
