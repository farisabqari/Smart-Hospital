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
public class QueueController : ControllerBase
{
    private readonly IQueueService _service;
    private readonly IHubContext<QueueHub> _hub;

    public QueueController(IQueueService service, IHubContext<QueueHub> hub)
    {
        _service = service;
        _hub = hub;
    }

    [HttpGet]
    public async Task<IActionResult> GetCurrentQueue()
    {
        var result = await _service.GetCurrentQueueAsync();
        return Ok(result);
    }

    [HttpPost]
    public async Task<IActionResult> AddToQueue([FromBody] CreateQueueEntryDto dto)
    {
        var result = await _service.AddToQueueAsync(dto);
        await _hub.Clients.All.SendAsync("QueueUpdated", await _service.GetCurrentQueueAsync());
        return CreatedAtAction(nameof(GetCurrentQueue), null, result);
    }

    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var result = await _service.UpdateStatusAsync(id, status);
        await _hub.Clients.All.SendAsync("QueueUpdated", await _service.GetCurrentQueueAsync());
        return Ok(result);
    }
}
