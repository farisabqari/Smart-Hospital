using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IQueueRepository : IRepository<QueueEntry>
{
    Task<List<QueueEntry>> GetCurrentQueueAsync();
    Task<int> GetNextQueueNumberAsync(int departmentId);
}
