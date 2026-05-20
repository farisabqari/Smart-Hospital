namespace SmartHospitalAPI.DTOs;

public record DoctorDto(
    int Id, string FirstName, string LastName, string Specialization,
    string Phone, string Email, int DepartmentId, string DepartmentName,
    bool IsAvailable, DateTime CreatedAt, int AppointmentCount);

public record CreateDoctorDto(
    string FirstName, string LastName, string Specialization,
    string Phone, string Email, int DepartmentId, bool IsAvailable);

public record UpdateDoctorDto(
    string FirstName, string LastName, string Specialization,
    string Phone, string Email, int DepartmentId, bool IsAvailable);
