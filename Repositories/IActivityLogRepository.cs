using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public interface IActivityLogRepository : IRepository<ActivityLog>
{
    Task<(List<ActivityLog> Items, int Total)> GetPagedAsync(int page, int pageSize);
}
