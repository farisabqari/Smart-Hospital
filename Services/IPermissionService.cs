using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IPermissionService
{
    Task<List<PermissionDto>> GetAllPermissionsAsync();
    Task<List<RolePermissionDto>> GetRolePermissionsAsync(int roleId);
    Task SetRolePermissionAsync(RolePermissionDto dto);
}
