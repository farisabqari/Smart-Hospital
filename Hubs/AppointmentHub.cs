using Microsoft.AspNetCore.SignalR;

namespace SmartHospitalAPI.Hubs;

public class AppointmentHub : Hub
{
    public async Task JoinDoctorGroup(string doctorId)
        => await Groups.AddToGroupAsync(Context.ConnectionId, $"doctor-{doctorId}");

    public async Task LeaveDoctorGroup(string doctorId)
        => await Groups.RemoveFromGroupAsync(Context.ConnectionId, $"doctor-{doctorId}");

    public async Task NotifyAppointmentUpdate(object appointmentData)
        => await Clients.All.SendAsync("AppointmentUpdated", appointmentData);
}
