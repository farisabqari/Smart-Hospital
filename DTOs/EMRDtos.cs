namespace SmartHospitalAPI.DTOs;

public record EMRDto(
    int Id, int PatientId, string PatientName, int? DoctorId, string? DoctorName,
    string BloodType, string Allergies, string ChronicDiseases, string Diagnosis,
    string Treatment, string DoctorNotes, string LabResults, string DocumentPaths,
    DateTime RecordDate, DateTime CreatedAt, DateTime UpdatedAt
);

public record CreateEMRDto(
    int PatientId, int? DoctorId, string BloodType, string Allergies,
    string ChronicDiseases, string Diagnosis, string Treatment,
    string DoctorNotes, string LabResults, DateTime RecordDate
);

public record UpdateEMRDto(
    string BloodType, string Allergies, string ChronicDiseases,
    string Diagnosis, string Treatment, string DoctorNotes,
    string LabResults
);
