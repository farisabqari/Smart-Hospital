using Microsoft.AspNetCore.Http;
using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IAuthService
{
    Task<LoginResponse> LoginAsync(LoginRequest request);
    Task<UserDto> GetUserByIdAsync(int id);
    Task<UserDto> UpdateProfileAsync(int userId, UpdateProfileDto dto);
    Task ChangePasswordAsync(int userId, ChangePasswordRequest request);
    Task<string?> UploadProfileImageAsync(int userId, IFormFile file);
    Task<RefreshTokenResponse> RefreshTokenAsync(RefreshTokenRequest request);
    Task RevokeRefreshTokenAsync(int userId);
}

public record UserDto(int Id, string Username, string FullName, string Email, string Role, string? ProfileImagePath);
public record UpdateProfileDto(string FullName, string Email);
