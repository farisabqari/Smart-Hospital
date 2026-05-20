using System.Security.Claims;
using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class PrescriptionService : IPrescriptionService
{
    private readonly AppDbContext _context;
    private readonly IRepository<Prescription> _repo;
    private readonly IActivityLogService _log;
    private readonly IHttpContextAccessor _http;

    public PrescriptionService(AppDbContext context, IRepository<Prescription> repo,
        IActivityLogService log, IHttpContextAccessor http)
    {
        _context = context;
        _repo = repo;
        _log = log;
        _http = http;
    }

    public async Task<List<PrescriptionDto>> GetAllAsync()
    {
        var items = await _context.Prescriptions
            .Include(p => p.Patient)
            .Include(p => p.Doctor)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
        return items.Select(Map).ToList();
    }

    public async Task<PrescriptionDto> GetByIdAsync(int id)
    {
        var item = await _context.Prescriptions
            .Include(p => p.Patient)
            .Include(p => p.Doctor)
            .FirstOrDefaultAsync(p => p.Id == id);
        return item == null ? throw new KeyNotFoundException("Prescription not found") : Map(item);
    }

    public async Task<List<PrescriptionDto>> GetByPatientAsync(int patientId)
    {
        var items = await _context.Prescriptions
            .Include(p => p.Patient)
            .Include(p => p.Doctor)
            .Where(p => p.PatientId == patientId)
            .OrderByDescending(p => p.PrescriptionDate)
            .ToListAsync();
        return items.Select(Map).ToList();
    }

    public async Task<PrescriptionDto> CreateAsync(CreatePrescriptionDto dto)
    {
        var username = _http.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);
        var user = username != null ? await _context.Users.FirstOrDefaultAsync(u => u.Username == username) : null;
        var doctor = user != null ? await _context.Doctors.FirstOrDefaultAsync(d => d.Email == user.Email) : null;
        var doctorId = doctor?.Id ?? 1;

        var item = new Prescription
        {
            PatientId = dto.PatientId, DoctorId = doctorId, AppointmentId = dto.AppointmentId,
            MedicineName = dto.MedicineName, Dosage = dto.Dosage, Frequency = dto.Frequency,
            Duration = dto.Duration, Instructions = dto.Instructions,
            PrescriptionDate = DateTime.UtcNow, CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "Prescription", item.Id, $"Prescription created for patient #{dto.PatientId}");
        return await GetByIdAsync(item.Id);
    }

    public async Task<PrescriptionDto> UpdateAsync(int id, UpdatePrescriptionDto dto)
    {
        var item = await _repo.GetByIdAsync(id);
        if (item == null) throw new KeyNotFoundException("Prescription not found");
        item.MedicineName = dto.MedicineName; item.Dosage = dto.Dosage;
        item.Frequency = dto.Frequency; item.Duration = dto.Duration;
        item.Instructions = dto.Instructions;
        await _repo.UpdateAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "Prescription", id, $"Prescription #{id} updated");
        return await GetByIdAsync(id);
    }

    public async Task DeleteAsync(int id)
    {
        var item = await _repo.GetByIdAsync(id);
        if (item == null) throw new KeyNotFoundException("Prescription not found");
        await _repo.DeleteAsync(item);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Delete", "Prescription", id, $"Prescription #{id} deleted");
    }

    private static PrescriptionDto Map(Prescription p) => new(
        p.Id, p.PatientId, $"{p.Patient?.FirstName} {p.Patient?.LastName}".Trim(),
        p.DoctorId, $"Dr. {p.Doctor?.FirstName} {p.Doctor?.LastName}".Trim(),
        p.AppointmentId, p.MedicineName, p.Dosage, p.Frequency, p.Duration,
        p.Instructions, p.PrescriptionDate, p.CreatedAt);
}
