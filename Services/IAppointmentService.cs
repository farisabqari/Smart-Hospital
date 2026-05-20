using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IAppointmentService
{
    Task<PagedResult<AppointmentDto>> GetAllAsync(int page, int pageSize, string? search = null, string? sortBy = "Id", bool descending = true);
    Task<AppointmentDto> GetByIdAsync(int id);
    Task<AppointmentDto> CreateAsync(CreateAppointmentDto dto);
    Task<AppointmentDto> UpdateAsync(int id, UpdateAppointmentDto dto);
    Task DeleteAsync(int id);
    Task RestoreAsync(int id);
    Task<List<AppointmentDto>> GetByPatientAsync(int patientId);
    Task<List<AppointmentDto>> GetByDoctorAsync(int doctorId);
    Task<List<AppointmentDto>> GetByDateAsync(DateTime date);
}
