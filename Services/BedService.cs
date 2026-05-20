using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class BedService : IBedService
{
    private readonly AppDbContext _context;
    private readonly IRepository<Bed> _repo;
    private readonly IActivityLogService _log;

    public BedService(AppDbContext context, IRepository<Bed> repo, IActivityLogService log)
    {
        _context = context;
        _repo = repo;
        _log = log;
    }

    public async Task<List<BedDto>> GetAllAsync()
    {
        var beds = await _context.Beds
            .Include(b => b.Patient)
            .Include(b => b.Department)
            .OrderBy(b => b.BedNumber)
            .ToListAsync();
        return beds.Select(Map).ToList();
    }

    public async Task<BedDto> GetByIdAsync(int id)
    {
        var bed = await _context.Beds
            .Include(b => b.Patient)
            .Include(b => b.Department)
            .FirstOrDefaultAsync(b => b.Id == id);
        return bed == null ? throw new KeyNotFoundException("Bed not found") : Map(bed);
    }

    public async Task<List<BedDto>> GetAvailableAsync()
    {
        var beds = await _context.Beds
            .Include(b => b.Patient)
            .Include(b => b.Department)
            .Where(b => b.Status == "Available")
            .OrderBy(b => b.BedNumber)
            .ToListAsync();
        return beds.Select(Map).ToList();
    }

    public async Task<BedDto> CreateAsync(CreateBedDto dto)
    {
        var bed = new Bed
        {
            BedNumber = dto.BedNumber, Category = dto.Category,
            Notes = dto.Notes, Status = "Available"
        };
        await _repo.AddAsync(bed);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "Bed", bed.Id, $"Bed {bed.BedNumber} added");
        return await GetByIdAsync(bed.Id);
    }

    public async Task<BedDto> UpdateAsync(int id, UpdateBedDto dto)
    {
        var bed = await _repo.GetByIdAsync(id);
        if (bed == null) throw new KeyNotFoundException("Bed not found");
        bed.Status = dto.Status; bed.PatientId = dto.PatientId;
        bed.DepartmentId = dto.DepartmentId; bed.AssignedDate = dto.AssignedDate;
        bed.Notes = dto.Notes;
        await _repo.UpdateAsync(bed);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "Bed", id, $"Bed #{id} updated");
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var bed = await _repo.GetByIdAsync(id);
        if (bed == null) throw new KeyNotFoundException("Bed not found");
        await _repo.DeleteAsync(bed);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "Bed", id, $"Bed #{id} deleted");
    }

    private static BedDto Map(Bed b) => new(
        b.Id, b.BedNumber, b.Category, b.Status,
        b.PatientId, b.Patient != null ? $"{b.Patient.FirstName} {b.Patient.LastName}".Trim() : null,
        b.DepartmentId, b.Department?.Name, b.AssignedDate, b.Notes);
}
