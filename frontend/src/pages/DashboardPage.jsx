import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Stethoscope, CalendarCheck, ListOrdered, CheckCircle2, Ambulance, Building2, DollarSign, Activity, TrendingUp, BedDouble, AlertTriangle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from 'recharts';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/ui/StatusBadge';
import Card from '../components/ui/Card';
import { CardSkeleton } from '../components/ui/Skeleton';
import { dashboardService } from '../services/dashboardService';
import { analyticsService } from '../services/analyticsService';
import { bedService } from '../services/bedService';
import { emergencyService } from '../services/emergencyService';
import { useQueueHub, useAppointmentHub } from '../hooks/useSignalR';
import useAuthStore from '../store/useAuthStore';
import ActivityTimeline from '../components/ActivityTimeline';
import QuickActions from '../components/QuickActions';

const COLORS = ['#e60000', '#25282b', '#7e7e7e', '#bebebe', '#f2f2f2'];

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuthStore();

  const [enterpriseData, setEnterpriseData] = useState({ revenueTrend: [], bedStats: null, emergencyAlerts: [], doctorPerformance: [] });

  const fetchStats = async () => {
    try {
      const { data } = await dashboardService.getStats();
      setStats(data);
    } catch (err) {
      console.error('Dashboard fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnterprise = async () => {
    try {
      const [revRes, bedRes, emRes, perfRes] = await Promise.allSettled([
        analyticsService.getRevenueAnalytics(),
        bedService.getStats(),
        emergencyService.getAll({ page: 1, pageSize: 5 }),
        analyticsService.getDoctorPerformance(),
      ]);
      setEnterpriseData({
        revenueTrend: revRes.status === 'fulfilled' ? (revRes.value.data || []) : [],
        bedStats: bedRes.status === 'fulfilled' ? bedRes.value.data : null,
        emergencyAlerts: emRes.status === 'fulfilled' ? (emRes.value.data?.items || emRes.value.data || []) : [],
        doctorPerformance: perfRes.status === 'fulfilled' ? (perfRes.value.data || []) : [],
      });
    } catch (_) {}
  };

  useEffect(() => { fetchStats(); fetchEnterprise(); }, []);

  useQueueHub(() => fetchStats());
  useAppointmentHub(() => fetchStats());

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => <CardSkeleton key={i} />)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Dashboard</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">
            Welcome back, {user?.fullName?.split(' ')[0]} — {stats?.todayAppointments} appointments today
          </p>
        </div>
        <QuickActions />
      </div>

      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <StatCard title="Total Patients" value={stats?.totalPatients} icon={Users} trend={12} />
        <StatCard title="Total Doctors" value={stats?.totalDoctors} icon={Stethoscope} trend={8} />
        <StatCard title="Today's Appointments" value={stats?.todayAppointments} icon={CalendarCheck} />
        <StatCard title="Active Queue" value={stats?.waitingQueue} icon={ListOrdered} />
        <StatCard title="Completed Today" value={stats?.completedToday} icon={CheckCircle2} trendUp trend={24} />
        <StatCard title="Emergency Cases" value={stats?.emergencyCases} icon={Ambulance} trendUp={false} trend={0} />
        <StatCard title="Departments" value={stats?.totalDepartments} icon={Building2} />
        <StatCard title="Revenue" value={`$${stats?.revenue || '0'}`} icon={DollarSign} trend={5} />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="lg:col-span-2 bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#25282b]">Monthly Appointment Trend</h3>
            <div className="flex items-center gap-1 text-xs text-green-600 font-medium">
              <TrendingUp size={14} /> +12% vs last month
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={stats?.monthlyTrend || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f2f2f2" />
              <XAxis dataKey="month" stroke="#bebebe" tick={{ fontSize: 12, fill: '#7e7e7e' }} />
              <YAxis stroke="#bebebe" tick={{ fontSize: 12, fill: '#7e7e7e' }} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: '6px', color: '#25282b' }} />
              <Line type="monotone" dataKey="count" stroke="#e60000" strokeWidth={2} dot={{ fill: '#e60000', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Status Breakdown</h3>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie data={stats?.appointmentStatusBreakdown || []} cx="50%" cy="50%" innerRadius={50} outerRadius={90}
                dataKey="count" nameKey="status" label={({ status, percent }) => `${(percent * 100).toFixed(0)}%`}>
                {(stats?.appointmentStatusBreakdown || []).map((_, i) => (
                  <Cell key={i} fill={COLORS[i % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: '6px' }} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex flex-wrap gap-3 mt-4">
            {(stats?.appointmentStatusBreakdown || []).map((item, i) => (
              <div key={item.status} className="flex items-center gap-1.5 text-xs text-[#7e7e7e]">
                <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                <span>{item.status}: {item.count}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Patient Growth</h3>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={stats?.patientGrowth || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f2f2f2" />
              <XAxis dataKey="month" stroke="#bebebe" tick={{ fontSize: 10, fill: '#7e7e7e' }} />
              <YAxis stroke="#bebebe" tick={{ fontSize: 10, fill: '#7e7e7e' }} />
              <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: '6px' }} />
              <Bar dataKey="count" fill="#e60000" radius={[3, 3, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Top Active Doctors</h3>
          <div className="space-y-3">
            {stats?.topDoctors?.slice(0, 5).map((doc, i) => (
              <div key={doc.id} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#f2f2f2] flex items-center justify-center text-xs font-bold text-[#7e7e7e]">{i + 1}</span>
                  <div>
                    <p className="text-sm font-medium text-[#25282b]">{doc.name}</p>
                    <p className="text-xs text-[#7e7e7e]">{doc.specialization}</p>
                  </div>
                </div>
                <span className="text-sm font-bold text-[#e60000]">{doc.appointmentCount}</span>
              </div>
            ))}
            {(!stats?.topDoctors || stats.topDoctors.length === 0) && (
              <p className="text-sm text-[#7e7e7e] text-center py-4">No data available</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Department Stats</h3>
          <div className="space-y-3">
            {stats?.departmentStats?.slice(0, 6).map((dept) => (
              <div key={dept.name} className="flex items-center justify-between py-1">
                <span className="text-sm text-[#25282b]">{dept.name}</span>
                <div className="flex items-center gap-3 text-xs text-[#7e7e7e]">
                  <span>{dept.doctorCount} doctors</span>
                  <span className="text-[#e60000] font-medium">{dept.appointmentCount} apts</span>
                </div>
              </div>
            ))}
            {(!stats?.departmentStats || stats.departmentStats.length === 0) && (
              <p className="text-sm text-[#7e7e7e] text-center py-4">No data available</p>
            )}
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Today's Appointments</h3>
          <div className="space-y-3 max-h-72 overflow-y-auto">
            {stats?.todayAppointmentsList?.slice(0, 8).map((apt) => (
              <div key={apt.id} className="flex items-center justify-between p-3 rounded-[6px] bg-[#f2f2f2]">
                <div>
                  <p className="text-sm font-medium text-[#25282b]">{apt.patientName}</p>
                  <p className="text-xs text-[#7e7e7e]">{apt.doctorName} — {apt.startTime}</p>
                </div>
                <StatusBadge status={apt.status} />
              </div>
            ))}
            {(stats?.todayAppointmentsList?.length || 0) === 0 && (
              <p className="text-[#7e7e7e] text-sm text-center py-4">No appointments today</p>
            )}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Current Queue</h3>
          <div className="space-y-2 max-h-72 overflow-y-auto">
            {stats?.currentQueue?.slice(0, 8).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-3 rounded-[6px] bg-[#f2f2f2]">
                <div className="flex items-center gap-3">
                  <span className="text-lg font-bold text-[#e60000]">#{entry.queueNumber}</span>
                  <div>
                    <p className="text-sm font-medium text-[#25282b]">{entry.patientName}</p>
                    <p className="text-xs text-[#7e7e7e]">{entry.doctorName}{entry.roomNumber ? ` — Room ${entry.roomNumber}` : ''}</p>
                  </div>
                </div>
                <StatusBadge status={entry.status} />
              </div>
            ))}
            {(stats?.currentQueue?.length || 0) === 0 && (
              <p className="text-[#7e7e7e] text-sm text-center py-4">Queue is empty</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Enterprise Analytics Row */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-6"
      >
        {/* Bed Occupancy */}
        <div className="bg-white rounded-[6px] border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#25282b]">Bed Occupancy</h3>
            <BedDouble size={18} className="text-[#e60000]" />
          </div>
          {enterpriseData.bedStats ? (
            <div className="space-y-4">
              <div className="flex items-end gap-2">
                <span className="text-3xl font-bold text-[#25282b]">{enterpriseData.bedStats.occupied || 0}</span>
                <span className="text-sm text-[#7e7e7e] mb-1">/ {enterpriseData.bedStats.totalBeds || 0} occupied</span>
              </div>
              <div className="h-3 rounded-full bg-[#f2f2f2] overflow-hidden">
                <div className="h-full rounded-full bg-[#e60000] transition-all duration-500"
                  style={{ width: `${enterpriseData.bedStats.totalBeds ? ((enterpriseData.bedStats.occupied || 0) / enterpriseData.bedStats.totalBeds * 100) : 0}%` }}
                />
              </div>
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="bg-green-50 rounded-[6px] p-2">
                  <p className="font-bold text-green-700">{enterpriseData.bedStats.available || 0}</p>
                  <p className="text-green-600">Available</p>
                </div>
                <div className="bg-red-50 rounded-[6px] p-2">
                  <p className="font-bold text-red-700">{enterpriseData.bedStats.occupied || 0}</p>
                  <p className="text-red-600">Occupied</p>
                </div>
                <div className="bg-yellow-50 rounded-[6px] p-2">
                  <p className="font-bold text-yellow-700">{enterpriseData.bedStats.maintenance || 0}</p>
                  <p className="text-yellow-600">Maint.</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-24 flex items-center justify-center text-[#7e7e7e] text-sm">No bed data</div>
          )}
        </div>

        {/* Revenue Trend */}
        <div className="bg-white rounded-[6px] border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#25282b]">Revenue Trend</h3>
            <DollarSign size={18} className="text-[#e60000]" />
          </div>
          {enterpriseData.revenueTrend.length > 0 ? (
            <ResponsiveContainer width="100%" height={180}>
              <AreaChart data={enterpriseData.revenueTrend}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e60000" stopOpacity={0.2} />
                    <stop offset="95%" stopColor="#e60000" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f2f2f2" />
                <XAxis dataKey="month" stroke="#bebebe" tick={{ fontSize: 10, fill: '#7e7e7e' }} />
                <YAxis stroke="#bebebe" tick={{ fontSize: 10, fill: '#7e7e7e' }} />
                <Tooltip contentStyle={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: '6px', color: '#25282b' }} />
                <Area type="monotone" dataKey="revenue" stroke="#e60000" strokeWidth={2} fill="url(#revGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[180px] flex items-center justify-center text-[#7e7e7e] text-sm">No revenue data</div>
          )}
        </div>

        {/* Emergency Alerts */}
        <div className="bg-white rounded-[6px] border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-[#25282b]">Emergency Alerts</h3>
            <AlertTriangle size={18} className="text-[#e60000]" />
          </div>
          <div className="space-y-2 max-h-[180px] overflow-y-auto">
            {enterpriseData.emergencyAlerts.length > 0 ? (
              enterpriseData.emergencyAlerts.slice(0, 5).map((ec) => (
                <div key={ec.id} className="flex items-start gap-3 p-2.5 rounded-[6px] bg-red-50 border border-red-100">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${ec.priority === 'Critical' ? 'bg-red-500 animate-pulse' : ec.priority === 'High' ? 'bg-orange-400' : 'bg-yellow-400'}`} />
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#25282b] truncate">{ec.patientName || 'Unknown'}</p>
                    <p className="text-xs text-[#7e7e7e] truncate">{ec.condition}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge status={ec.priority} />
                      <span className="text-[10px] text-[#7e7e7e]">{ec.room ? `Room ${ec.room}` : ''}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex items-center justify-center h-[140px] text-[#7e7e7e] text-sm">
                <div className="text-center">
                  <CheckCircle2 size={28} className="mx-auto mb-2 text-green-500" />
                  <p>No active emergencies</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.55 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Recent Activity</h3>
          <div className="max-h-72 overflow-y-auto">
            <ActivityTimeline />
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
          className="bg-white rounded-[6px] border border-gray-100 p-6"
        >
          <h3 className="text-lg font-bold text-[#25282b] mb-4">Quick Overview</h3>
          <div className="grid grid-cols-2 gap-3">
            {[
              { label: 'Avg. Daily Appointments', value: Math.round((stats?.monthlyTrend?.reduce((a, b) => a + b.count, 0) || 0) / (stats?.monthlyTrend?.length || 1) / 30), icon: Activity },
              { label: 'Total Appointments All Time', value: stats?.totalAppointments, icon: CalendarCheck },
              { label: 'Doctor Availability', value: `${stats?.topDoctors?.length || 0} active`, icon: Stethoscope },
              { label: 'Queue Completion Rate', value: stats?.completedToday > 0 ? `${Math.round(stats.completedToday / (stats.todayAppointments || 1) * 100)}%` : '0%', icon: TrendingUp },
            ].map(({ label, value, icon: Icon }) => (
              <div key={label} className="bg-[#f2f2f2] rounded-[6px] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Icon size={14} className="text-[#e60000]" />
                  <span className="text-xs text-[#7e7e7e]">{label}</span>
                </div>
                <p className="text-xl font-bold text-[#25282b]">{value}</p>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}
