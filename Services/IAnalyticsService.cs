using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public record RevenueAnalyticsDto(decimal TotalRevenue, decimal MonthlyRevenue, decimal DailyAverage, Dictionary<string, decimal> RevenueByMonth);
public record AppointmentHeatmapDto(string DayOfWeek, string Hour, int Count);
public record PeakHoursDto(int Hour, int AppointmentCount);
public record DoctorPerformanceDto(int DoctorId, string DoctorName, int TotalAppointments, int CompletedAppointments, double AvgRating);
public record DepartmentActivityDto(string DepartmentName, int AppointmentCount, int PatientCount, int DoctorCount);

public interface IAnalyticsService
{
    Task<RevenueAnalyticsDto> GetRevenueAnalyticsAsync();
    Task<List<AppointmentHeatmapDto>> GetAppointmentHeatmapAsync();
    Task<List<PeakHoursDto>> GetPeakHospitalHoursAsync();
    Task<List<DoctorPerformanceDto>> GetDoctorPerformanceTrendsAsync();
    Task<List<DepartmentActivityDto>> GetDepartmentActivityStatsAsync();
}
