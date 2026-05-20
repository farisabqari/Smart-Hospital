using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class ActivityLogRepository : Repository<ActivityLog>, IActivityLogRepository
{
    public ActivityLogRepository(AppDbContext context) : base(context) { }

    public async Task<(List<ActivityLog> Items, int Total)> GetPagedAsync(int page, int pageSize)
    {
        var query = _dbSet.OrderByDescending(a => a.Timestamp);
        var total = await query.CountAsync();
        var items = await query.Skip((page - 1) * pageSize).Take(pageSize).ToListAsync();
        return (items, total);
    }
}
