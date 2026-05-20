namespace SmartHospitalAPI.DTOs;

public record PatientDto(
    int Id, string FirstName, string LastName, DateTime DateOfBirth,
    string Gender, string Phone, string Email, string Address,
    string BloodType, string Allergies, DateTime CreatedAt, int AppointmentCount);

public record CreatePatientDto(
    string FirstName, string LastName, DateTime DateOfBirth,
    string Gender, string Phone, string Email, string Address,
    string BloodType, string Allergies);

public record UpdatePatientDto(
    string FirstName, string LastName, DateTime DateOfBirth,
    string Gender, string Phone, string Email, string Address,
    string BloodType, string Allergies);
