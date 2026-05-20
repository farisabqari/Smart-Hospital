using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Repositories;
using SmartHospitalAPI.Models;
using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;

namespace SmartHospitalAPI.Services;

public class EmailService : IEmailService
{
    private readonly AppDbContext _context;
    private readonly IRepository<EmailTemplate> _templateRepo;
    private readonly IActivityLogService _log;

    public EmailService(AppDbContext context, IRepository<EmailTemplate> templateRepo, IActivityLogService log)
    {
        _context = context;
        _templateRepo = templateRepo;
        _log = log;
    }

    public async Task SendEmailAsync(string to, string subject, string body)
    {
        var smtpHost = await _context.HospitalSettings
            .Where(s => s.Key == "SmtpHost")
            .Select(s => s.Value)
            .FirstOrDefaultAsync() ?? "localhost";
        var smtpPort = await _context.HospitalSettings
            .Where(s => s.Key == "SmtpPort")
            .Select(s => s.Value)
            .FirstOrDefaultAsync() ?? "25";

        System.Console.WriteLine($"[EmailService] To: {to}, Subject: {subject}, Body: {body}");
        System.Console.WriteLine($"[EmailService] SMTP: {smtpHost}:{smtpPort} (logging only, no real send)");

        await _log.LogAsync("Send", "Email", 0, $"Email sent to {to} with subject '{subject}'");
    }

    public async Task SendTemplateEmailAsync(string to, string templateKey, Dictionary<string, string> variables)
    {
        var template = await _context.EmailTemplates.FirstOrDefaultAsync(t => t.TemplateKey == templateKey);
        if (template == null) throw new KeyNotFoundException($"Email template '{templateKey}' not found");

        var subject = template.Subject;
        var body = template.Body;

        foreach (var kv in variables)
        {
            subject = subject.Replace($"{{{{{kv.Key}}}}}", kv.Value);
            body = body.Replace($"{{{{{kv.Key}}}}}", kv.Value);
        }

        await SendEmailAsync(to, subject, body);
    }
}
