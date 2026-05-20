using SmartHospitalAPI.DTOs;

namespace SmartHospitalAPI.Services;

public interface IQueueService
{
    Task<List<QueueEntryDto>> GetCurrentQueueAsync();
    Task<QueueEntryDto> AddToQueueAsync(CreateQueueEntryDto dto);
    Task<QueueEntryDto> UpdateStatusAsync(int id, string status);
}
