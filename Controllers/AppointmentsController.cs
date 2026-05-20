using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Hubs;
using SmartHospitalAPI.Services;

namespace SmartHospitalAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Doctor,Receptionist")]
public class AppointmentsController : ControllerBase
{
    private readonly IAppointmentService _service;
    private readonly IHubContext<AppointmentHub> _hub;

    public AppointmentsController(IAppointmentService service, IHubContext<AppointmentHub> hub)
    {
        _service = service;
        _hub = hub;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int page = 1, [FromQuery] int pageSize = 10,
        [FromQuery] string? search = null, [FromQuery] string? sortBy = "Id", [FromQuery] bool descending = true)
    {
        var result = await _service.GetAllAsync(page, pageSize, search, sortBy, descending);
        return Ok(result);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var result = await _service.GetByIdAsync(id);
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateAppointmentDto dto)
    {
        var result = await _service.CreateAsync(dto);
        await _hub.Clients.All.SendAsync("AppointmentUpdated", result);
        return CreatedAtAction(nameof(GetById), new { id = result.Id }, result);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateAppointmentDto dto)
    {
        var result = await _service.UpdateAsync(id, dto);
        await _hub.Clients.All.SendAsync("AppointmentUpdated", result);
        return Ok(result);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        await _service.DeleteAsync(id);
        await _hub.Clients.All.SendAsync("AppointmentDeleted", new { id });
        return NoContent();
    }

    [HttpPost("{id}/restore")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Restore(int id)
    {
        await _service.RestoreAsync(id);
        await _hub.Clients.All.SendAsync("AppointmentUpdated", new { id });
        return Ok(new { message = "Appointment restored" });
    }

    [HttpGet("by-patient/{patientId}")]
    public async Task<IActionResult> GetByPatient(int patientId)
    {
        var result = await _service.GetByPatientAsync(patientId);
        return Ok(result);
    }

    [HttpGet("by-doctor/{doctorId}")]
    public async Task<IActionResult> GetByDoctor(int doctorId)
    {
        var result = await _service.GetByDoctorAsync(doctorId);
        return Ok(result);
    }

    [HttpGet("by-date")]
    public async Task<IActionResult> GetByDate([FromQuery] DateTime date)
    {
        var result = await _service.GetByDateAsync(date);
        return Ok(result);
    }
}
