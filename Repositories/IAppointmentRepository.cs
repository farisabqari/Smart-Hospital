using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IAppointmentRepository : IRepository<Appointment>
{
    Task<(List<Appointment> Items, int Total)> GetPagedAsync(int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true);
    Task<List<Appointment>> GetByPatientAsync(int patientId);
    Task<List<Appointment>> GetByDoctorAsync(int doctorId);
    Task<List<Appointment>> GetByDateAsync(DateTime date);
    Task<List<Appointment>> GetTodayAppointmentsAsync();
    Task<List<Appointment>> GetByStatusAsync(string status);
    Task<List<AppointmentStatusCount>> GetStatusCountsAsync();
}
