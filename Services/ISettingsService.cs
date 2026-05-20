using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface ISettingsService
{
    Task<List<HospitalSettingDto>> GetAllSettingsAsync();
    Task<HospitalSettingDto> GetSettingByKeyAsync(string key);
    Task<HospitalSettingDto> UpdateSettingAsync(int id, UpdateHospitalSettingDto dto);
    Task<List<EmailTemplateDto>> GetAllTemplatesAsync();
    Task<EmailTemplateDto> GetTemplateByKeyAsync(string key);
    Task<EmailTemplateDto> UpdateTemplateAsync(int id, UpdateEmailTemplateDto dto);
}
