using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Services;

namespace SmartHospitalAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class SettingsController : ControllerBase
{
    private readonly ISettingsService _service;

    public SettingsController(ISettingsService service) => _service = service;

    [HttpGet]
    public async Task<IActionResult> GetAllSettings()
    {
        var result = await _service.GetAllSettingsAsync();
        return Ok(result);
    }

    [HttpGet("setting/{key}")]
    public async Task<IActionResult> GetSettingByKey(string key)
    {
        var result = await _service.GetSettingByKeyAsync(key);
        return Ok(result);
    }

    [HttpPut("setting/{id}")]
    public async Task<IActionResult> UpdateSetting(int id, [FromBody] UpdateHospitalSettingDto dto)
    {
        var result = await _service.UpdateSettingAsync(id, dto);
        return Ok(result);
    }

    [HttpGet("templates")]
    public async Task<IActionResult> GetAllTemplates()
    {
        var result = await _service.GetAllTemplatesAsync();
        return Ok(result);
    }

    [HttpGet("templates/{key}")]
    public async Task<IActionResult> GetTemplateByKey(string key)
    {
        var result = await _service.GetTemplateByKeyAsync(key);
        return Ok(result);
    }

    [HttpPut("templates/{id}")]
    public async Task<IActionResult> UpdateTemplate(int id, [FromBody] UpdateEmailTemplateDto dto)
    {
        var result = await _service.UpdateTemplateAsync(id, dto);
        return Ok(result);
    }
}
