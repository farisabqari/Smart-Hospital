import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { activityLogService } from '../services/activityLogService';

const actionIcons = {
  Login: '🔑',
  Create: '➕',
  Update: '✏️',
  Delete: '🗑️',
  Restore: '🔄',
};

export default function ActivityTimeline() {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const loadingRef = useRef(null);

  const fetchActivities = async () => {
    try {
      const { data } = await activityLogService.getAll({ page, pageSize: 10 });
      setActivities(prev => [...prev, ...data.items]);
    } catch { /* ignore */ }
    setLoading(false);
  };

  useEffect(() => { fetchActivities(); }, [page]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting && !loading) setPage(p => p + 1); },
      { threshold: 0.1 }
    );
    if (loadingRef.current) observer.observe(loadingRef.current);
    return () => observer.disconnect();
  }, [loading]);

  return (
    <div className="space-y-0">
      {activities.slice(0, 15).map((act, i) => (
        <motion.div
          key={act.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.03 }}
          className="flex items-start gap-3 pb-4 pl-0 relative"
        >
          <div className="flex flex-col items-center">
            <div className="w-8 h-8 rounded-full bg-[#f2f2f2] flex items-center justify-center text-xs flex-shrink-0 border border-gray-100">
              {act.userName?.charAt(0)?.toUpperCase() || '?'}
            </div>
            {i < activities.length - 1 && <div className="w-px flex-1 bg-gray-100 mt-1" />}
          </div>
          <div className="flex-1 min-w-0 pt-1">
            <p className="text-sm text-[#25282b]">
              <span className="font-medium">{act.userName}</span>
              <span className="text-[#7e7e7e]"> {act.action?.toLowerCase()}d </span>
              <span className="font-medium">{act.entityType?.toLowerCase()}</span>
            </p>
            {act.details && <p className="text-xs text-[#7e7e7e] mt-0.5 truncate">{act.details}</p>}
            <p className="text-[10px] text-[#bebebe] mt-0.5">{new Date(act.timestamp).toLocaleString()}</p>
          </div>
        </motion.div>
      ))}
      <div ref={loadingRef} className="h-4" />
      {loading && <p className="text-xs text-[#7e7e7e] text-center py-2">Loading more...</p>}
    </div>
  );
}
