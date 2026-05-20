using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IDepartmentRepository : IRepository<Department>
{
    Task<Department?> GetDepartmentWithDoctorsAsync(int id);
}
