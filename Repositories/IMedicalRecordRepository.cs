using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IMedicalRecordRepository : IRepository<MedicalRecord>
{
    Task<List<MedicalRecord>> GetByPatientAsync(int patientId);
}
