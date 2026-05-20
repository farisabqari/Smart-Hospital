using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Hubs;
using SmartHospitalAPI.Services;

namespace SmartHospitalAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class NotificationsController : ControllerBase
{
    private readonly INotificationService _service;
    private readonly IHubContext<NotificationHub> _hub;

    public NotificationsController(INotificationService service, IHubContext<NotificationHub> hub)
    {
        _service = service;
        _hub = hub;
    }

    [HttpGet]
    public async Task<IActionResult> GetMyNotifications()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var result = await _service.GetByUserAsync(userId);
        return Ok(result);
    }

    [HttpGet("unread-count")]
    public async Task<IActionResult> GetUnreadCount()
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        var count = await _service.GetUnreadCountAsync(userId);
        return Ok(new { count });
    }

    [HttpPut("{id}/read")]
    public async Task<IActionResult> MarkAsRead(int id)
    {
        await _service.MarkAsReadAsync(id);
        return NoContent();
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> Create([FromBody] CreateNotificationDto dto)
    {
        var result = await _service.CreateAsync(dto);
        await _hub.Clients.Group($"user-{dto.UserId}").SendAsync("NewNotification", result);
        return CreatedAtAction(nameof(GetMyNotifications), null, result);
    }
}
