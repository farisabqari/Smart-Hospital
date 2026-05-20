namespace SmartHospitalAPI.DTOs;

public record HospitalSettingDto(int Id, string Key, string Value, string Group);

public record UpdateHospitalSettingDto(string Value);

public record EmailTemplateDto(int Id, string TemplateKey, string Subject, string Body, string Variables);

public record UpdateEmailTemplateDto(string Subject, string Body);
