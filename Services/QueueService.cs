using SmartHospitalAPI.DTOs;
using SmartHospitalAPI.Models;
using SmartHospitalAPI.Repositories;

namespace SmartHospitalAPI.Services;

public class QueueService : IQueueService
{
    private readonly IQueueRepository _repo;
    private readonly IActivityLogService _log;

    public QueueService(IQueueRepository repo, IActivityLogService log)
    {
        _repo = repo;
        _log = log;
    }

    public async Task<List<QueueEntryDto>> GetCurrentQueueAsync()
    {
        var entries = await _repo.GetCurrentQueueAsync();
        return entries.Select(Map).ToList();
    }

    public async Task<QueueEntryDto> AddToQueueAsync(CreateQueueEntryDto dto)
    {
        var queueNumber = await _repo.GetNextQueueNumberAsync(dto.DepartmentId);
        var entry = new QueueEntry
        {
            PatientId = dto.PatientId, DoctorId = dto.DoctorId, DepartmentId = dto.DepartmentId,
            QueueNumber = queueNumber, Status = "Waiting", RoomNumber = dto.RoomNumber,
            CreatedAt = DateTime.UtcNow
        };
        await _repo.AddAsync(entry);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Create", "QueueEntry", entry.Id, $"Added patient #{dto.PatientId} to queue #{queueNumber}");
        return Map(entry);
    }

    public async Task<QueueEntryDto> UpdateStatusAsync(int id, string status)
    {
        var entry = await _repo.GetByIdAsync(id);
        if (entry == null) throw new KeyNotFoundException("Queue entry not found");
        entry.Status = status;
        if (status == "InProgress") entry.CalledAt = DateTime.UtcNow;
        if (status == "Completed") entry.CompletedAt = DateTime.UtcNow;
        await _repo.UpdateAsync(entry);
        await _repo.SaveChangesAsync();
        await _log.LogAsync("Update", "QueueEntry", id, $"Queue #{entry.QueueNumber} status: {status}");
        return Map(entry);
    }

    private static QueueEntryDto Map(QueueEntry q) => new(
        q.Id, q.QueueNumber, q.PatientId,
        $"{q.Patient?.FirstName} {q.Patient?.LastName}".Trim(),
        q.DoctorId, $"Dr. {q.Doctor?.FirstName} {q.Doctor?.LastName}".Trim(),
        q.DepartmentId, q.Department?.Name ?? "", q.Status, q.RoomNumber,
        q.CreatedAt, q.CalledAt, q.CompletedAt);
}
