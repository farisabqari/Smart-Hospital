import { motion } from 'framer-motion';
import { Plus, Stethoscope, CalendarCheck, ListOrdered, Building2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const actions = [
  { label: 'Add Patient', icon: Plus, path: '/patients?action=create', color: 'bg-[#e60000]' },
  { label: 'Add Doctor', icon: Stethoscope, path: '/doctors?action=create', color: 'bg-[#25282b]' },
  { label: 'Book Appointment', icon: CalendarCheck, path: '/appointments?action=create', color: 'bg-[#7e7e7e]' },
  { label: 'Open Queue', icon: ListOrdered, path: '/queue', color: 'bg-[#e60000]' },
  { label: 'New Department', icon: Building2, path: '/departments?action=create', color: 'bg-[#25282b]' },
];

export default function QuickActions() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-wrap gap-3">
      {actions.map(({ label, icon: Icon, path, color }, i) => (
        <motion.button
          key={label}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
          whileHover={{ y: -2 }}
          onClick={() => navigate(path)}
          className={`${color} text-white rounded-[60px] px-5 py-2.5 text-sm font-medium flex items-center gap-2 hover:opacity-90 transition-all shadow-sm`}
        >
          <Icon size={16} />
          {label}
        </motion.button>
      ))}
    </div>
  );
}
