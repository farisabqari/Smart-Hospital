using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class DoctorRepository : Repository<Doctor>, IDoctorRepository
{
    public DoctorRepository(AppDbContext context) : base(context) { }

    public async Task<(List<Doctor> Items, int Total)> GetPagedAsync(
        int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true)
    {
        var query = _dbSet.Include(d => d.Department).Where(d => !d.IsDeleted).AsQueryable();

        if (!string.IsNullOrWhiteSpace(search))
        {
            var s = search.ToLower();
            query = query.Where(d =>
                d.FirstName.ToLower().Contains(s) ||
                d.LastName.ToLower().Contains(s) ||
                d.Specialization.ToLower().Contains(s));
        }

        var total = await query.CountAsync();

        query = (sortBy?.ToLower()) switch
        {
            "firstname" => descending ? query.OrderByDescending(d => d.FirstName) : query.OrderBy(d => d.FirstName),
            "specialization" => descending ? query.OrderByDescending(d => d.Specialization) : query.OrderBy(d => d.Specialization),
            "department" => descending ? query.OrderByDescending(d => d.Department.Name) : query.OrderBy(d => d.Department.Name),
            "isavailable" => descending ? query.OrderByDescending(d => d.IsAvailable) : query.OrderBy(d => d.IsAvailable),
            _ => descending ? query.OrderByDescending(d => d.Id) : query.OrderBy(d => d.Id)
        };

        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }

    public async Task<List<Doctor>> GetByDepartmentAsync(int departmentId)
        => await _dbSet.Include(d => d.Department).Where(d => d.DepartmentId == departmentId && !d.IsDeleted).ToListAsync();

    public async Task<List<Doctor>> GetAvailableDoctorsAsync()
        => await _dbSet.Include(d => d.Department).Where(d => d.IsAvailable && !d.IsDeleted).ToListAsync();
}
