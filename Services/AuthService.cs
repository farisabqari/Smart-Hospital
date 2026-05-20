using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class AuthService : IAuthService
{
    private readonly IUserRepository _userRepo;
    private readonly IActivityLogService _log;
    private readonly JwtSettings _jwt;
    private readonly AppDbContext _context;

    public AuthService(IUserRepository userRepo, IActivityLogService log, IOptions<JwtSettings> jwt, AppDbContext context)
    {
        _userRepo = userRepo;
        _log = log;
        _jwt = jwt.Value;
        _context = context;
    }

    public async Task<LoginResponse> LoginAsync(LoginRequest request)
    {
        var user = await _userRepo.GetByUsernameAsync(request.Username);
        if (user == null || !BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash))
            throw new UnauthorizedAccessException("Invalid username or password");

        var token = GenerateToken(user);
        var refreshToken = await GenerateRefreshToken(user.Id);
        await _log.LogAsync("Login", "User", user.Id, $"User {user.Username} logged in", user.Id, user.FullName);

        return new LoginResponse(token, refreshToken, user.FullName, user.Role.Name, user.Id, user.ProfileImagePath);
    }

    public async Task<UserDto> GetUserByIdAsync(int id)
    {
        var user = await _userRepo.GetUserWithRoleAsync(id);
        if (user == null) throw new KeyNotFoundException("User not found");
        return MapUser(user);
    }

    public async Task<UserDto> UpdateProfileAsync(int userId, UpdateProfileDto dto)
    {
        var user = await _userRepo.GetByIdAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");
        user.FullName = dto.FullName;
        user.Email = dto.Email;
        await _userRepo.UpdateAsync(user);
        await _userRepo.SaveChangesAsync();
        var updated = await _userRepo.GetUserWithRoleAsync(userId);
      return MapUser(updated!);
    }

    public async Task<string?> UploadProfileImageAsync(int userId, IFormFile file)
    {
        var user = await _userRepo.GetByIdAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");

        var uploadsDir = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "profiles");
        Directory.CreateDirectory(uploadsDir);

        var ext = Path.GetExtension(file.FileName);
        var fileName = $"{userId}_{Guid.NewGuid()}{ext}";
        var filePath = Path.Combine(uploadsDir, fileName);

        using (var stream = new FileStream(filePath, FileMode.Create))
        {
            await file.CopyToAsync(stream);
        }

        user.ProfileImagePath = $"/uploads/profiles/{fileName}";
        await _userRepo.UpdateAsync(user);
        await _userRepo.SaveChangesAsync();

        return user.ProfileImagePath;
    }

    public async Task ChangePasswordAsync(int userId, ChangePasswordRequest request)
    {
        var user = await _userRepo.GetByIdAsync(userId);
        if (user == null) throw new KeyNotFoundException("User not found");
        if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash))
            throw new UnauthorizedAccessException("Current password is incorrect");
        user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword);
        await _userRepo.UpdateAsync(user);
        await _userRepo.SaveChangesAsync();
    }

    private string GenerateToken(Models.User user)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new(ClaimTypes.Name, user.Username),
            new(ClaimTypes.GivenName, user.FullName),
            new(ClaimTypes.Role, user.Role.Name)
        };

        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.SecretKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var token = new JwtSecurityToken(
            issuer: _jwt.Issuer,
            audience: _jwt.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(_jwt.ExpiryHours),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }

    public async Task<RefreshTokenResponse> RefreshTokenAsync(RefreshTokenRequest request)
    {
        var stored = await _context.RefreshTokens
            .Include(rt => rt.User)
            .ThenInclude(u => u.Role)
            .FirstOrDefaultAsync(rt => rt.Token == request.RefreshToken);

        if (stored == null || stored.IsRevoked || stored.Expires < DateTime.UtcNow)
            throw new UnauthorizedAccessException("Invalid or expired refresh token");

        stored.IsRevoked = true;
        await _context.SaveChangesAsync();

        var token = GenerateToken(stored.User);
        var refreshToken = await GenerateRefreshToken(stored.UserId);

        return new RefreshTokenResponse(token, refreshToken);
    }

    public async Task RevokeRefreshTokenAsync(int userId)
    {
        var tokens = await _context.RefreshTokens
            .Where(rt => rt.UserId == userId && !rt.IsRevoked)
            .ToListAsync();
        foreach (var t in tokens) t.IsRevoked = true;
        await _context.SaveChangesAsync();
    }

    private async Task<string> GenerateRefreshToken(int userId)
    {
        var randomBytes = new byte[64];
        using var rng = RandomNumberGenerator.Create();
        rng.GetBytes(randomBytes);
        var token = Convert.ToBase64String(randomBytes);

        _context.RefreshTokens.Add(new Models.RefreshToken
        {
            UserId = userId,
            Token = token,
            Expires = DateTime.UtcNow.AddDays(7),
            IsRevoked = false
        });
        await _context.SaveChangesAsync();

        return token;
    }

    private static UserDto MapUser(Models.User u) =>
        new(u.Id, u.Username, u.FullName, u.Email, u.Role.Name, u.ProfileImagePath);
}

public class JwtSettings
{
    public string SecretKey { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public int ExpiryHours { get; set; } = 8;
}
