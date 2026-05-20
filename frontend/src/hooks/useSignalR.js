import { useEffect, useState } from 'react';
import * as signalR from '@microsoft/signalr';

const hubUrls = {
  queue: import.meta.env.VITE_HUB_URL + '/queue' || 'http://localhost:5036/hubs/queue',
  appointments: import.meta.env.VITE_HUB_URL + '/appointments' || 'http://localhost:5036/hubs/appointments',
  notifications: import.meta.env.VITE_HUB_URL + '/notifications' || 'http://localhost:5036/hubs/notifications',
};

export function useQueueHub(onQueueUpdated) {
  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrls.queue)
      .withAutomaticReconnect()
      .build();

    connection.on('QueueUpdated', (data) => onQueueUpdated?.(data));
    connection.start().catch(console.error);

    return () => connection.stop();
  }, []);
}

export function useAppointmentHub(onAppointmentUpdated) {
  useEffect(() => {
    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrls.appointments)
      .withAutomaticReconnect()
      .build();

    connection.on('AppointmentUpdated', (data) => onAppointmentUpdated?.(data));
    connection.on('AppointmentDeleted', (data) => onAppointmentUpdated?.({ deleted: true, ...data }));
    connection.start().catch(console.error);

    return () => connection.stop();
  }, []);
}

export function useNotificationHub(token, onNewNotification) {
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!token) return;

    const connection = new signalR.HubConnectionBuilder()
      .withUrl(hubUrls.notifications, { accessTokenFactory: () => token })
      .withAutomaticReconnect()
      .build();

    connection.on('NewNotification', (data) => onNewNotification?.(data));
    connection.start().then(() => setConnected(true)).catch(console.error);

    return () => connection.stop();
  }, [token]);

  return connected;
}
