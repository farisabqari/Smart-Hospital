using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Services;

namespace SmartHospitalAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class SessionsController : ControllerBase
{
    private readonly ISessionService _service;

    public SessionsController(ISessionService service) => _service = service;

    [HttpGet("user/{userId}")]
    public async Task<IActionResult> GetUserSessions(int userId)
    {
        var result = await _service.GetUserSessionsAsync(userId);
        return Ok(result);
    }

    [HttpGet("active")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetAllActive()
    {
        var result = await _service.GetAllActiveSessionsAsync();
        return Ok(result);
    }

    [HttpPost("{id}/terminate")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Terminate(int id)
    {
        await _service.TerminateSessionAsync(id);
        return Ok(new { message = "Session terminated" });
    }
}
