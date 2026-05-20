using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class SettingsService : ISettingsService
{
    private readonly AppDbContext _context;
    private readonly IRepository<HospitalSetting> _settingRepo;
    private readonly IRepository<EmailTemplate> _templateRepo;
    private readonly IActivityLogService _log;

    public SettingsService(AppDbContext context, IRepository<HospitalSetting> settingRepo,
        IRepository<EmailTemplate> templateRepo, IActivityLogService log)
    {
        _context = context;
        _settingRepo = settingRepo;
        _templateRepo = templateRepo;
        _log = log;
    }

    public async Task<List<HospitalSettingDto>> GetAllSettingsAsync()
    {
        var settings = await _context.HospitalSettings.OrderBy(s => s.Group).ThenBy(s => s.Key).ToListAsync();
        return settings.Select(s => new HospitalSettingDto(s.Id, s.Key, s.Value, s.Group)).ToList();
    }

    public async Task<HospitalSettingDto> GetSettingByKeyAsync(string key)
    {
        var setting = await _context.HospitalSettings.FirstOrDefaultAsync(s => s.Key == key);
        return setting == null ? throw new KeyNotFoundException($"Setting '{key}' not found")
            : new HospitalSettingDto(setting.Id, setting.Key, setting.Value, setting.Group);
    }

    public async Task<HospitalSettingDto> UpdateSettingAsync(int id, UpdateHospitalSettingDto dto)
    {
        var setting = await _settingRepo.GetByIdAsync(id);
        if (setting == null) throw new KeyNotFoundException("Setting not found");
        setting.Value = dto.Value;
        setting.UpdatedAt = DateTime.UtcNow;
        await _settingRepo.UpdateAsync(setting);
        await _settingRepo.SaveChangesAsync();
        await _log.LogAsync("Update", "HospitalSetting", id, $"Setting '{setting.Key}' updated");
        return new HospitalSettingDto(setting.Id, setting.Key, setting.Value, setting.Group);
    }

    public async Task<List<EmailTemplateDto>> GetAllTemplatesAsync()
    {
        var templates = await _context.EmailTemplates.OrderBy(t => t.TemplateKey).ToListAsync();
        return templates.Select(t => new EmailTemplateDto(t.Id, t.TemplateKey, t.Subject, t.Body, t.Variables)).ToList();
    }

    public async Task<EmailTemplateDto> GetTemplateByKeyAsync(string key)
    {
        var template = await _context.EmailTemplates.FirstOrDefaultAsync(t => t.TemplateKey == key);
        return template == null ? throw new KeyNotFoundException($"Template '{key}' not found")
            : new EmailTemplateDto(template.Id, template.TemplateKey, template.Subject, template.Body, template.Variables);
    }

    public async Task<EmailTemplateDto> UpdateTemplateAsync(int id, UpdateEmailTemplateDto dto)
    {
        var template = await _templateRepo.GetByIdAsync(id);
        if (template == null) throw new KeyNotFoundException("Template not found");
        template.Subject = dto.Subject;
        template.Body = dto.Body;
        template.UpdatedAt = DateTime.UtcNow;
        await _templateRepo.UpdateAsync(template);
        await _templateRepo.SaveChangesAsync();
        await _log.LogAsync("Update", "EmailTemplate", id, $"Template '{template.TemplateKey}' updated");
        return new EmailTemplateDto(template.Id, template.TemplateKey, template.Subject, template.Body, template.Variables);
    }
}
