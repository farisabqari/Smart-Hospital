import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, CheckCircle, ArrowRight, User, Phone, Mail, Calendar, Clock, Stethoscope, FileText } from 'lucide-react';
import { publicService } from '../../services/publicService';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true },
  transition: { duration: 0.6 },
};

const initialForm = {
  firstName: '', lastName: '', email: '', phone: '',
  doctorId: '', appointmentDate: '', startTime: '09:00', endTime: '09:30',
  reason: '', notes: '',
};

export default function AppointmentBookingPage() {
  const [form, setForm] = useState(initialForm);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [appointmentId, setAppointmentId] = useState(null);

  useEffect(() => {
    publicService.getDoctors()
      .then(({ data }) => setDoctors(data.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await publicService.bookAppointment({
        ...form, doctorId: Number(form.doctorId),
        appointmentDate: new Date(form.appointmentDate).toISOString(),
      });
      setSuccess(true);
      setAppointmentId(data.appointmentId);
      setForm(initialForm);
    } catch {} finally { setSubmitting(false); }
  };

  if (success) {
    return (
      <div className="pt-16">
        <section className="min-h-[70vh] flex items-center py-20">
          <div className="max-w-lg mx-auto px-4 text-center">
            <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-6">
              <CheckCircle size={40} className="text-green-600" />
            </motion.div>
            <h1 className="text-3xl font-bold text-[#25282b] uppercase tracking-tight mb-3">Appointment Booked!</h1>
            <p className="text-gray-500 mb-2">Your appointment has been successfully scheduled.</p>
            {appointmentId && <p className="text-sm text-gray-400 mb-6">Reference ID: #{appointmentId}</p>}
            <p className="text-gray-500 text-sm mb-8">You will receive a confirmation email shortly.</p>
            <button onClick={() => setSuccess(false)}
              className="rounded-[60px] bg-primary-500 text-white px-8 py-3 font-medium hover:bg-primary-600 transition-all">
              BOOK ANOTHER
            </button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="pt-16">
      <section className="py-16 lg:py-24 bg-[#25282b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-5xl lg:text-6xl font-bold text-white uppercase tracking-tight mb-4">Book an Appointment</h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Schedule your visit with our expert medical team. We'll confirm your appointment promptly.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#f2f2f2]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="bg-white rounded-[6px] p-8 lg:p-10 shadow-xl shadow-black/5">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-[6px] bg-primary-50 flex items-center justify-center">
                <CalendarCheck size={22} className="text-primary-500" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-[#25282b] uppercase tracking-tight">Appointment Details</h2>
                <p className="text-sm text-gray-500">Fill in your information to book an appointment</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <h3 className="text-xs font-bold text-[#25282b] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <User size={14} className="text-primary-500" /> Personal Information
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">First Name *</label>
                    <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                      placeholder="John" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Last Name *</label>
                    <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                      placeholder="Smith" required />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email *</label>
                    <div className="relative">
                      <Mail size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                        placeholder="john@email.com" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <div className="relative">
                      <Phone size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                        placeholder="+1 (555) 123-4567" />
                    </div>
                  </div>
                </div>
              </div>

              <hr className="border-gray-100" />

              <div>
                <h3 className="text-xs font-bold text-[#25282b] uppercase tracking-wider mb-4 flex items-center gap-2">
                  <Stethoscope size={14} className="text-primary-500" /> Appointment Details
                </h3>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Doctor *</label>
                    <select value={form.doctorId} onChange={(e) => setForm({ ...form, doctorId: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors" required>
                      <option value="">Choose a doctor</option>
                      {loading ? <option disabled>Loading...</option> : doctors.map((d) => (
                        <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} - {d.specialization}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                    <div className="relative">
                      <Calendar size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="date" value={form.appointmentDate} onChange={(e) => setForm({ ...form, appointmentDate: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                        min={new Date().toISOString().split('T')[0]} required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Start</label>
                    <div className="relative">
                      <Clock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">End</label>
                    <div className="relative">
                      <Clock size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
                      <input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                        className="w-full pl-10 pr-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors" />
                    </div>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
                <div className="relative">
                  <FileText size={16} className="absolute left-4 top-3.5 text-gray-400" />
                  <input value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
                    className="w-full pl-10 pr-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                    placeholder="e.g., Annual checkup, consultation" required />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Notes</label>
                <textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  rows={3}
                  className="w-full px-4 py-3 rounded-[6px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors resize-none"
                  placeholder="Any specific concerns..." />
              </div>

              <button type="submit" disabled={submitting}
                className="w-full inline-flex items-center justify-center gap-2 rounded-[60px] bg-primary-500 text-white px-8 py-3.5 font-medium hover:bg-primary-600 transition-all disabled:opacity-50 shadow-lg shadow-primary-500/30">
                {submitting ? 'BOOKING...' : 'BOOK APPOINTMENT'} {!submitting && <ArrowRight size={18} />}
              </button>
            </form>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
