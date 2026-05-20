using Microsoft.EntityFrameworkCore;
using SmartHospitalAPI.Data;
using SmartHospitalAPI.Models;

namespace SmartHospitalAPI.Repositories;

public class QueueRepository : Repository<QueueEntry>, IQueueRepository
{
    public QueueRepository(AppDbContext context) : base(context) { }

    public async Task<List<QueueEntry>> GetCurrentQueueAsync()
        => await _dbSet
            .Include(q => q.Patient)
            .Include(q => q.Doctor)
            .Include(q => q.Department)
            .Where(q => q.Status == "Waiting" || q.Status == "InProgress")
            .OrderBy(q => q.QueueNumber)
            .ToListAsync();

    public async Task<int> GetNextQueueNumberAsync(int departmentId)
    {
        var maxNumber = await _dbSet
            .Where(q => q.DepartmentId == departmentId && q.CreatedAt.Date == DateTime.UtcNow.Date)
            .MaxAsync(q => (int?)q.QueueNumber) ?? 0;
        return maxNumber + 1;
    }
}
