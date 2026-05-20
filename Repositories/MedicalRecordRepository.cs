using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class MedicalRecordRepository : Repository<MedicalRecord>, IMedicalRecordRepository
{
    public MedicalRecordRepository(AppDbContext context) : base(context) { }

    public async Task<List<MedicalRecord>> GetByPatientAsync(int patientId)
        => await _dbSet
            .Include(m => m.Doctor)
            .Include(m => m.Appointment)
            .Where(m => m.PatientId == patientId)
            .OrderByDescending(m => m.RecordDate)
            .ToListAsync();
}
