namespace SmartHospitalAPI.DTOs;

public record LoginRequest(string Username, string Password);

public record LoginResponse(string Token, string RefreshToken, string FullName, string Role, int UserId, string? ProfileImagePath);

public record RefreshTokenRequest(string RefreshToken);

public record RefreshTokenResponse(string Token, string RefreshToken);

public record RegisterRequest(string Username, string Password, string FullName, string Email, string Role);

public record ChangePasswordRequest(string CurrentPassword, string NewPassword);
