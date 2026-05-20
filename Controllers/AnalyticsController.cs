using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHospitalAPI.Services;

namespace SmartHospitalAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AnalyticsController : ControllerBase
{
    private readonly IAnalyticsService _service;

    public AnalyticsController(IAnalyticsService service) => _service = service;

    [HttpGet("revenue")]
    public async Task<IActionResult> GetRevenueAnalytics()
    {
        var result = await _service.GetRevenueAnalyticsAsync();
        return Ok(result);
    }

    [HttpGet("heatmap")]
    public async Task<IActionResult> GetAppointmentHeatmap()
    {
        var result = await _service.GetAppointmentHeatmapAsync();
        return Ok(result);
    }

    [HttpGet("peak-hours")]
    public async Task<IActionResult> GetPeakHours()
    {
        var result = await _service.GetPeakHospitalHoursAsync();
        return Ok(result);
    }

    [HttpGet("doctor-performance")]
    public async Task<IActionResult> GetDoctorPerformance()
    {
        var result = await _service.GetDoctorPerformanceTrendsAsync();
        return Ok(result);
    }

    [HttpGet("department-activity")]
    public async Task<IActionResult> GetDepartmentActivity()
    {
        var result = await _service.GetDepartmentActivityStatsAsync();
        return Ok(result);
    }
}
