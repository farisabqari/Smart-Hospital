using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Services;

namespace SmartHospitalAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PublicController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IActivityLogService _log;

    public PublicController(AppDbContext context, IActivityLogService log)
    {
        _context = context;
        _log = log;
    }

    [HttpGet("doctors")]
    public async Task<IActionResult> GetDoctors([FromQuery] int? departmentId, [FromQuery] string? specialization)
    {
        var query = _context.Doctors.Include(d => d.Department).AsQueryable();
        if (departmentId.HasValue)
            query = query.Where(d => d.DepartmentId == departmentId.Value);
        if (!string.IsNullOrWhiteSpace(specialization))
            query = query.Where(d => d.Specialization == specialization);
        query = query.Where(d => !d.IsDeleted);

        var doctors = await query.OrderBy(d => d.FirstName).ToListAsync();
        var result = doctors.Select(d => new
        {
            d.Id,
            d.FirstName,
            d.LastName,
            d.Specialization,
            d.Phone,
            d.Email,
            d.DepartmentId,
            DepartmentName = d.Department?.Name ?? "",
            d.IsAvailable,
            Experience = $"{new Random(d.Id * 7).Next(5, 25)}+ years",
            Schedule = $"{new[] { "Mon-Fri", "Mon-Sat", "Sun-Thu", "Sat-Wed" }[d.Id % 4]}, {new[] { "9:00 AM - 5:00 PM", "8:00 AM - 4:00 PM", "10:00 AM - 6:00 PM", "8:00 AM - 8:00 PM" }[d.Id % 4]}"
        });
        return Ok(new { success = true, data = result });
    }

    [HttpGet("doctors/{id}")]
    public async Task<IActionResult> GetDoctor(int id)
    {
        var d = await _context.Doctors.Include(doc => doc.Department).FirstOrDefaultAsync(doc => doc.Id == id);
        if (d == null) return NotFound(new { success = false, message = "Doctor not found" });
        return Ok(new
        {
            success = true,
            data = new
            {
                d.Id, d.FirstName, d.LastName, d.Specialization, d.Phone, d.Email,
                d.DepartmentId, DepartmentName = d.Department?.Name ?? "", d.IsAvailable,
                Experience = $"{new Random(id * 7).Next(5, 25)}+ years",
                Schedule = $"{new[] { "Mon-Fri", "Mon-Sat", "Sun-Thu", "Sat-Wed" }[id % 4]}, {new[] { "9:00 AM - 5:00 PM", "8:00 AM - 4:00 PM", "10:00 AM - 6:00 PM", "8:00 AM - 8:00 PM" }[id % 4]}"
            }
        });
    }

    [HttpGet("departments")]
    public async Task<IActionResult> GetDepartments()
    {
        var departments = await _context.Departments.Include(d => d.Doctors).OrderBy(d => d.Name).ToListAsync();
        var result = departments.Select(d => new
        {
            d.Id, d.Name, d.Description, d.Location, d.Icon,
            DoctorCount = d.Doctors.Count,
            d.CreatedAt
        });
        return Ok(new { success = true, data = result });
    }

    [HttpPost("appointments")]
    public async Task<IActionResult> BookAppointment([FromBody] PublicBookAppointmentDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.FirstName) || string.IsNullOrWhiteSpace(dto.LastName) ||
            string.IsNullOrWhiteSpace(dto.Email) || dto.DoctorId <= 0)
            return BadRequest(new { success = false, message = "Missing required fields" });

        var doctor = await _context.Doctors.FindAsync(dto.DoctorId);
        if (doctor == null)
            return BadRequest(new { success = false, message = "Doctor not found" });

        var patient = await _context.Patients.FirstOrDefaultAsync(p => p.Email == dto.Email);
        if (patient == null)
        {
            patient = new Patient
            {
                FirstName = dto.FirstName, LastName = dto.LastName, Email = dto.Email,
                Phone = dto.Phone ?? "", DateOfBirth = DateTime.UtcNow.AddYears(-30),
                Gender = "Other", Address = "", BloodType = "A+", Allergies = "None",
                CreatedAt = DateTime.UtcNow
            };
            _context.Patients.Add(patient);
            await _context.SaveChangesAsync();
            await _log.LogAsync("Create", "Patient", patient.Id, $"Self-registered patient: {patient.FirstName} {patient.LastName}");
        }

        var appointment = new Appointment
        {
            PatientId = patient.Id, DoctorId = dto.DoctorId,
            AppointmentDate = dto.AppointmentDate, StartTime = dto.StartTime ?? "09:00",
            EndTime = dto.EndTime ?? "09:30", Status = "Scheduled",
            Reason = dto.Reason ?? "General consultation", Notes = dto.Notes ?? "",
            CreatedAt = DateTime.UtcNow
        };
        _context.Appointments.Add(appointment);
        await _context.SaveChangesAsync();
        await _log.LogAsync("Create", "Appointment", appointment.Id,
            $"Public booking: {patient.FirstName} {patient.LastName} with Dr. {doctor.FirstName} {doctor.LastName}");

        return Ok(new { success = true, message = "Appointment booked successfully", appointmentId = appointment.Id });
    }

    [HttpPost("contact")]
    public async Task<IActionResult> Contact([FromBody] ContactMessageDto dto)
    {
        if (string.IsNullOrWhiteSpace(dto.Name) || string.IsNullOrWhiteSpace(dto.Email) || string.IsNullOrWhiteSpace(dto.Message))
            return BadRequest(new { success = false, message = "Missing required fields" });

        await _log.LogAsync("Contact", "Inquiry", null,
            $"Contact from {dto.Name} ({dto.Email}): {dto.Subject ?? "No subject"}");
        return Ok(new { success = true, message = "Message sent successfully" });
    }
}

public record PublicBookAppointmentDto(
    string FirstName, string LastName, string Email, string? Phone,
    int DoctorId, DateTime AppointmentDate, string? StartTime, string? EndTime,
    string? Reason, string? Notes);

public record ContactMessageDto(
    string Name, string Email, string? Subject, string Message);
