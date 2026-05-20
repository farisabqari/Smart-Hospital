using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class PermissionService : IPermissionService
{
    private readonly AppDbContext _context;
    private readonly IRepository<Permission> _permRepo;
    private readonly IRepository<RolePermission> _rolePermRepo;
    private readonly IActivityLogService _log;

    public PermissionService(AppDbContext context, IRepository<Permission> permRepo,
        IRepository<RolePermission> rolePermRepo, IActivityLogService log)
    {
        _context = context;
        _permRepo = permRepo;
        _rolePermRepo = rolePermRepo;
        _log = log;
    }

    public async Task<List<PermissionDto>> GetAllPermissionsAsync()
    {
        var perms = await _context.Permissions.OrderBy(p => p.Group).ThenBy(p => p.Name).ToListAsync();
        return perms.Select(p => new PermissionDto(p.Id, p.Name, p.Description, p.Group)).ToList();
    }

    public async Task<List<RolePermissionDto>> GetRolePermissionsAsync(int roleId)
    {
        var rolePerms = await _context.RolePermissions
            .Where(rp => rp.RoleId == roleId)
            .ToListAsync();
        return rolePerms.Select(rp => new RolePermissionDto(rp.RoleId, rp.PermissionId, rp.IsGranted)).ToList();
    }

    public async Task SetRolePermissionAsync(RolePermissionDto dto)
    {
        var existing = await _context.RolePermissions
            .FirstOrDefaultAsync(rp => rp.RoleId == dto.RoleId && rp.PermissionId == dto.PermissionId);
        if (existing != null)
        {
            existing.IsGranted = dto.IsGranted;
            await _rolePermRepo.UpdateAsync(existing);
        }
        else
        {
            await _rolePermRepo.AddAsync(new RolePermission
            {
                RoleId = dto.RoleId, PermissionId = dto.PermissionId, IsGranted = dto.IsGranted
            });
        }
        await _rolePermRepo.SaveChangesAsync();
        await _log.LogAsync("Update", "RolePermission", 0, $"Permission {dto.PermissionId} for role {dto.RoleId} set to {dto.IsGranted}");
    }
}
