import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, CheckCheck, CalendarCheck, AlertTriangle, Info, ListOrdered, X } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import useNotificationStore from '../store/useNotificationStore';
import { useNotificationHub } from '../hooks/useSignalR';

const typeIcons = {
  Appointment: CalendarCheck,
  Emergency: AlertTriangle,
  Queue: ListOrdered,
  Info,
};

const typeColors = {
  Appointment: 'text-blue-600 bg-blue-50',
  Emergency: 'text-red-600 bg-red-50',
  Queue: 'text-amber-600 bg-amber-50',
  Info: 'text-gray-600 bg-gray-50',
};

export default function NotificationDropdown() {
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, markAsRead, markAllAsRead, addNotification } = useNotificationStore();
  const navigate = useNavigate();
  const ref = useRef(null);

  useNotificationHub((notification) => addNotification(notification));

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} className="relative p-2 rounded-[6px] hover:bg-[#f2f2f2] transition-colors">
        <Bell size={18} className="text-[#7e7e7e]" />
        {unreadCount > 0 && (
          <span className="absolute -top-0.5 -right-0.5 w-4.5 h-4.5 rounded-full bg-[#e60000] text-white text-[10px] font-bold flex items-center justify-center">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="absolute right-0 mt-2 w-80 bg-white rounded-[6px] border border-gray-100 shadow-lg overflow-hidden z-50"
          >
            <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
              <span className="text-sm font-bold text-[#25282b]">Notifications</span>
              {unreadCount > 0 && (
                <button onClick={markAllAsRead} className="text-xs text-[#e60000] hover:text-[#cc0000] flex items-center gap-1">
                  <CheckCheck size={14} /> Mark all read
                </button>
              )}
            </div>

            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="text-sm text-[#7e7e7e] text-center py-8">No notifications yet</p>
              ) : (
                notifications.slice(0, 20).map((n) => {
                  const Icon = typeIcons[n.type] || Info;
                  const colorClass = typeColors[n.type] || typeColors.Info;
                  return (
                    <button
                      key={n.id}
                      onClick={() => { markAsRead(n.id); navigate('/queue'); setOpen(false); }}
                      className={`w-full text-left px-4 py-3 hover:bg-[#f2f2f2] transition-colors border-b border-gray-50 ${!n.isRead ? 'bg-[#fff0f0]' : ''}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`p-1.5 rounded-full ${colorClass} mt-0.5`}>
                          <Icon size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#25282b] truncate">{n.title}</p>
                          <p className="text-xs text-[#7e7e7e] mt-0.5 line-clamp-2">{n.message}</p>
                          <p className="text-[10px] text-[#bebebe] mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                        </div>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
