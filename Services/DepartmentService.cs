using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class DepartmentService : IDepartmentService
{
    private readonly IDepartmentRepository _repo;
    private readonly AppDbContext _context;

    public DepartmentService(IDepartmentRepository repo, AppDbContext context)
    {
        _repo = repo;
        _context = context;
    }

    public async Task<List<DepartmentDto>> GetAllAsync()
    {
        var departments = await _context.Departments
            .Include(d => d.Doctors)
            .OrderBy(d => d.Name)
            .ToListAsync();
        return departments.Select(d => new DepartmentDto(
            d.Id, d.Name, d.Description, d.Location, d.Icon, d.Doctors.Count, d.CreatedAt)).ToList();
    }

    public async Task<DepartmentDto> GetByIdAsync(int id)
    {
        var d = await _context.Departments.Include(dep => dep.Doctors).FirstOrDefaultAsync(dep => dep.Id == id);
        return d == null ? throw new KeyNotFoundException("Department not found") :
            new DepartmentDto(d.Id, d.Name, d.Description, d.Location, d.Icon, d.Doctors.Count, d.CreatedAt);
    }

    public async Task<DepartmentDto> CreateAsync(CreateDepartmentDto dto)
    {
        var department = new Models.Department
        {
            Name = dto.Name, Description = dto.Description,
            Location = dto.Location, Icon = dto.Icon, CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(department);
        await _repo.SaveChangesAsync();
        return new DepartmentDto(department.Id, department.Name, department.Description,
            department.Location, department.Icon, 0, department.CreatedAt);
    }

    public async Task<List<DepartmentDto>> GetWithDoctorCountsAsync()
        => await GetAllAsync();
}
