using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IDoctorRepository : IRepository<Doctor>
{
    Task<(List<Doctor> Items, int Total)> GetPagedAsync(int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true);
    Task<List<Doctor>> GetByDepartmentAsync(int departmentId);
    Task<List<Doctor>> GetAvailableDoctorsAsync();
}
