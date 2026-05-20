import { create } from 'zustand';
import api from '../services/api';

const useNotificationStore = create((set) => ({
  notifications: [],
  unreadCount: 0,

  fetchNotifications: async () => {
    const { data } = await api.get('/notifications');
    set({ notifications: data });
  },

  fetchUnreadCount: async () => {
    const { data } = await api.get('/notifications/unread-count');
    set({ unreadCount: data.count });
  },

  markAllAsRead: async () => {
    await api.put('/notifications/mark-all-read');
    set((state) => ({
      notifications: state.notifications.map(n => ({ ...n, isRead: true })),
      unreadCount: 0,
    }));
  },

  markAsRead: async (id) => {
    await api.put(`/notifications/${id}/read`);
    set((state) => ({
      notifications: state.notifications.map(n =>
        n.id === id ? { ...n, isRead: true } : n
      ),
      unreadCount: Math.max(0, state.unreadCount - 1),
    }));
  },

  addNotification: (notification) => set((state) => ({
    notifications: [notification, ...state.notifications],
    unreadCount: state.unreadCount + 1,
  })),
}));

export default useNotificationStore;
