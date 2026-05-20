using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IEmailService
{
    Task SendEmailAsync(string to, string subject, string body);
    Task SendTemplateEmailAsync(string to, string templateKey, Dictionary<string, string> variables);
}
