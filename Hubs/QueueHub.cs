using Microsoft.AspNetCore.SignalR;

namespace SmartHospitalAPI.Hubs;

public class QueueHub : Hub
{
    public async Task JoinQueueGroup(string departmentId)
        => await Groups.AddToGroupAsync(Context.ConnectionId, $"queue-{departmentId}");

    public async Task LeaveQueueGroup(string departmentId)
        => await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"queue-{departmentId}");

    public async Task NotifyQueueUpdate(object queueData)
        => await Clients.All.SendAsync("QueueUpdated", queueData);
}
