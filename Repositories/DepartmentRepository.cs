using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class DepartmentRepository : Repository<Department>, IDepartmentRepository
{
    public DepartmentRepository(AppDbContext context) : base(context) { }

    public async Task<Department?> GetDepartmentWithDoctorsAsync(int id)
        => await _dbSet.Include(d => d.Doctors).FirstOrDefaultAsync(d => d.Id == id);
}
