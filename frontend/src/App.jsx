import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import useAuthStore from './store/useAuthStore';
import useThemeStore from './store/useThemeStore';
import useNotificationStore from './store/useNotificationStore';
import { useNotificationHub } from './hooks/useSignalR';
import ProtectedRoute from './components/ProtectedRoute';
import MainLayout from './layouts/MainLayout';
import PublicLayout from './layouts/PublicLayout';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/public/HomePage';
import AboutPage from './pages/public/AboutPage';
import DoctorsPublicPage from './pages/public/DoctorsPage';
import ServicesPage from './pages/public/ServicesPage';
import AchievementsPage from './pages/public/AchievementsPage';
import ContactPage from './pages/public/ContactPage';
import AppointmentBookingPage from './pages/public/AppointmentBookingPage';
import DashboardPage from './pages/DashboardPage';
import PatientsPage from './pages/PatientsPage';
import DoctorsPage from './pages/DoctorsPage';
import AppointmentsPage from './pages/AppointmentsPage';
import QueuePage from './pages/QueuePage';
import DepartmentsPage from './pages/DepartmentsPage';
import ActivityLogPage from './pages/ActivityLogPage';
import CalendarPage from './pages/CalendarPage';
import MyPatientsPage from './pages/MyPatientsPage';
import MedicalNotesPage from './pages/MedicalNotesPage';
import ReceptionQueuePage from './pages/ReceptionQueuePage';
import InvoicesPage from './pages/InvoicesPage';
import BedsPage from './pages/BedsPage';
import EmergencyPage from './pages/EmergencyPage';
import EMRPage from './pages/EMRPage';
import PrescriptionsPage from './pages/PrescriptionsPage';
import SettingsPage from './pages/SettingsPage';
import LoadingScreen from './components/LoadingScreen';

export default function App() {
  const { loadUser, isLoading, isAuthenticated, token } = useAuthStore();
  const initTheme = useThemeStore((s) => s.init);
  const { addNotification, fetchUnreadCount } = useNotificationStore();

  useEffect(() => {
    initTheme();
    loadUser();
  }, []);

  useEffect(() => {
    if (isAuthenticated) {
      fetchUnreadCount();
    }
  }, [isAuthenticated]);

  useNotificationHub(token, (notification) => {
    addNotification(notification);
  });

  if (isLoading) return <LoadingScreen />;

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public website */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/our-doctors" element={<DoctorsPublicPage />} />
          <Route path="/services" element={<ServicesPage />} />
          <Route path="/achievements" element={<AchievementsPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/appointment" element={<AppointmentBookingPage />} />
        </Route>

        {/* Login */}
        <Route path="/login" element={isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />} />

        {/* Protected dashboards */}
        <Route
          element={
            <ProtectedRoute>
              <MainLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/doctors" element={<DoctorsPage />} />
          <Route path="/appointments" element={<AppointmentsPage />} />
          <Route path="/queue" element={<QueuePage />} />
          <Route path="/departments" element={<DepartmentsPage />} />
          <Route path="/activity-logs" element={<ActivityLogPage />} />
          <Route path="/calendar" element={<CalendarPage />} />
          <Route path="/my-patients" element={<MyPatientsPage />} />
          <Route path="/medical-notes" element={<MedicalNotesPage />} />
          <Route path="/invoices" element={<InvoicesPage />} />
          <Route path="/beds" element={<BedsPage />} />
          <Route path="/emergency" element={<EmergencyPage />} />
          <Route path="/emr" element={<EMRPage />} />
          <Route path="/prescriptions" element={<PrescriptionsPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="/reception-queue" element={<ReceptionQueuePage />} />
        </Route>

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}
