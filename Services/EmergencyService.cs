using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class EmergencyService : IEmergencyService
{
    private readonly AppDbContext _context;
    private readonly IRepository<EmergencyCase> _repo;
    private readonly IActivityLogService _log;

    public EmergencyService(AppDbContext context, IRepository<EmergencyCase> repo, IActivityLogService log)
    {
        _context = context;
        _repo = repo;
        _log = log;
    }

    public async Task<List<EmergencyCaseDto>> GetAllAsync()
    {
        var cases = await _context.EmergencyCases
            .Include(e => e.Patient)
            .Include(e => e.AssignedDoctor)
            .OrderByDescending(e => e.ArrivalTime)
            .ToListAsync();
        return cases.Select(Map).ToList();
    }

    public async Task<EmergencyCaseDto> GetByIdAsync(int id)
    {
        var item = await _context.EmergencyCases
            .Include(e => e.Patient)
            .Include(e => e.AssignedDoctor)
            .FirstOrDefaultAsync(e => e.Id == id);
        return item == null ? throw new KeyNotFoundException("Emergency case not found") : Map(item);
    }

    public async Task<EmergencyCaseDto> CreateAsync(CreateEmergencyCaseDto dto)
    {
        var item = new EmergencyCase
        {
            PatientId = dto.PatientId, Priority = dto.Priority,
            Condition = dto.Condition, TriageNotes = dto.TriageNotes,
            AssignedDoctorId = dto.AssignedDoctorId, RoomNumber = dto.RoomNumber,
            ArrivalTime = DateTime.UtcNow, Status = "Waiting"
        };
        await _repo.AddAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "EmergencyCase", item.Id, $"Emergency case created for patient #{dto.PatientId}");
        return await GetByIdAsync(item.Id);
    }

    public async Task<EmergencyCaseDto> UpdateAsync(int id, UpdateEmergencyCaseDto dto)
    {
        var item = await _repo.GetByIdAsync(id);
        if (item == null) throw new KeyNotFoundException("Emergency case not found");
        item.Priority = dto.Priority; item.Condition = dto.Condition;
        item.TriageNotes = dto.TriageNotes; item.AssignedDoctorId = dto.AssignedDoctorId;
        item.Status = dto.Status; item.RoomNumber = dto.RoomNumber;
        if (dto.Status == "Treated" && item.TreatedTime == null)
            item.TreatedTime = DateTime.UtcNow;
        await _repo.UpdateAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "EmergencyCase", id, $"Emergency case #{id} updated");
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await _repo.GetByIdAsync(id);
        if (item == null) throw new KeyNotFoundException("Emergency case not found");
        await _repo.DeleteAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "EmergencyCase", id, $"Emergency case #{id} deleted");
    }

    private static EmergencyCaseDto Map(EmergencyCase e) => new(
        e.Id, e.PatientId, $"{e.Patient?.FirstName} {e.Patient?.LastName}".Trim(),
        e.Priority, e.Condition, e.TriageNotes,
        e.AssignedDoctorId, e.AssignedDoctor != null ? $"Dr. {e.AssignedDoctor.FirstName} {e.AssignedDoctor.LastName}".Trim() : null,
        e.Status, e.ArrivalTime, e.TreatedTime, e.RoomNumber);
}
