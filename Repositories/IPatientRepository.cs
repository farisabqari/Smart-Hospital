using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IPatientRepository : IRepository<Patient>
{
    Task<(List<Patient> Items, int Total)> GetPagedAsync(int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true);
    Task<Patient?> GetPatientWithAppointmentsAsync(int id);
}
