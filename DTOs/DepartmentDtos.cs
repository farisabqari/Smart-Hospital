namespace SmartHospitalAPI.DTOs;

public record DepartmentDto(
    int Id, string Name, string Description, string Location,
    string Icon, int DoctorCount, DateTime CreatedAt);

public record CreateDepartmentDto(
    string Name, string Description, string Location, string Icon);
