namespace SmartHospitalAPI.DTOs;

public record DashboardStatsDto(
    int TotalPatients,
    int TotalDoctors,
    int TotalAppointments,
    int TodayAppointments,
    int WaitingQueue,
    int CompletedToday,
    int TotalDepartments,
    int EmergencyCases,
    decimal Revenue,
    List<AppointmentDto> TodayAppointmentsList,
    List<QueueEntryDto> CurrentQueue,
    List<AppointmentStatusCount> AppointmentStatusBreakdown,
    List<MonthlyAppointmentCount> MonthlyTrend,
    List<TopDoctorDto> TopDoctors,
    List<DepartmentStatsDto> DepartmentStats,
    List<PatientGrowthDto> PatientGrowth);

public record MonthlyAppointmentCount(string Month, int Count);

public record TopDoctorDto(int Id, string Name, string Specialization, int AppointmentCount);

public record DepartmentStatsDto(string Name, int DoctorCount, int AppointmentCount);

public record PatientGrowthDto(string Month, int Count);
