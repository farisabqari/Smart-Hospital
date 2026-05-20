import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Users, Stethoscope, CalendarCheck, ListOrdered,
  Building2, Activity, LogOut, ChevronLeft, Hospital, Calendar,
  ClipboardList, Notebook, UserPlus, Receipt, BedDouble, Ambulance,
  FileText, Pill, Settings
} from 'lucide-react';
import { useState } from 'react';
import useAuthStore from '../store/useAuthStore';

const allLinks = [
  { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/patients', icon: Users, label: 'Patients', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/doctors', icon: Stethoscope, label: 'Doctors', roles: ['Admin', 'Doctor'] },
  { to: '/appointments', icon: CalendarCheck, label: 'Appointments', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/queue', icon: ListOrdered, label: 'Queue', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/departments', icon: Building2, label: 'Departments', roles: ['Admin'] },
  { to: '/activity-logs', icon: Activity, label: 'Activity Logs', roles: ['Admin'] },
  { to: '/calendar', icon: Calendar, label: 'Calendar', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/my-patients', icon: ClipboardList, label: 'My Patients', roles: ['Doctor'] },
  { to: '/medical-notes', icon: Notebook, label: 'Medical Notes', roles: ['Doctor'] },
  { to: '/invoices', icon: Receipt, label: 'Invoices', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/beds', icon: BedDouble, label: 'Bed Management', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/emergency', icon: Ambulance, label: 'Emergency', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/emr', icon: FileText, label: 'EMR Records', roles: ['Admin', 'Doctor'] },
  { to: '/prescriptions', icon: Pill, label: 'Prescriptions', roles: ['Admin', 'Doctor', 'Receptionist'] },
  { to: '/settings', icon: Settings, label: 'Settings', roles: ['Admin'] },
  { to: '/reception-queue', icon: UserPlus, label: 'Quick Queue', roles: ['Receptionist'] },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();

  const links = allLinks.filter(link => link.roles.includes(user?.role));

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 256 }}
      className="h-screen fixed left-0 top-0 bg-white border-r border-gray-100 flex flex-col z-40 overflow-hidden"
    >
      <div className="flex items-center gap-3 px-5 h-16 border-b border-gray-100">
        <div className="w-8 h-8 rounded-[6px] bg-[#e60000] flex items-center justify-center flex-shrink-0">
          <Hospital size={18} className="text-white" />
        </div>
        {!collapsed && (
          <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="font-bold text-lg text-[#25282b] whitespace-nowrap">
            Smart<span className="text-[#e60000]">Hospital</span>
          </motion.span>
        )}
      </div>

      <nav className="flex-1 py-4 space-y-1 px-2 overflow-y-auto">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-2.5 rounded-[6px] text-sm transition-all duration-200 group ${isActive ? 'bg-[#fff0f0] text-[#e60000] font-semibold' : 'text-[#7e7e7e] hover:text-[#25282b] hover:bg-[#f2f2f2]'}`
            }
          >
            <Icon size={20} className="flex-shrink-0" />
            {!collapsed && <span>{label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="p-3 border-t border-gray-100 space-y-2">
        {!collapsed && user && (
          <div className="px-3 py-2">
            <p className="text-sm font-medium text-[#25282b] truncate">{user.fullName}</p>
            <p className="text-xs text-[#7e7e7e]">{user.role}</p>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-[#7e7e7e] hover:text-[#25282b] hover:bg-[#f2f2f2] transition-colors text-sm"
        >
          <ChevronLeft size={18} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
          {!collapsed && <span>Collapse</span>}
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-[6px] text-[#e60000] hover:text-red-700 hover:bg-[#fff0f0] transition-colors text-sm"
        >
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
}
