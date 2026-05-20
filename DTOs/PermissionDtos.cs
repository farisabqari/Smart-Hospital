namespace SmartHospitalAPI.DTOs;

public record PermissionDto(int Id, string Name, string Description, string Group);
public record RolePermissionDto(int RoleId, int PermissionId, bool IsGranted);
