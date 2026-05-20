import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, Users, Stethoscope, CalendarCheck, Building2, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import { departmentService } from '../services/departmentService';

export default function GlobalSearch({ isOpen, onClose }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState({ patients: [], doctors: [], appointments: [], departments: [] });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const inputRef = useRef(null);

  useEffect(() => {
    if (isOpen) setTimeout(() => inputRef.current?.focus(), 100);
  }, [isOpen]);

  useEffect(() => {
    if (query.length < 2) { setResults({ patients: [], doctors: [], appointments: [], departments: [] }); return; }
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const [pat, doc, apt, dept] = await Promise.all([
          patientService.getAll({ page: 1, pageSize: 5, search: query }).catch(() => ({ data: { items: [] } })),
          doctorService.getAll({ page: 1, pageSize: 5, search: query }).catch(() => ({ data: { items: [] } })),
          appointmentService.getAll({ page: 1, pageSize: 5, search: query }).catch(() => ({ data: { items: [] } })),
          departmentService.getAll({ page: 1, pageSize: 5, search: query }).catch(() => ({ data: { items: [] } })),
        ]);
        setResults({
          patients: pat.data.items || [],
          doctors: doc.data.items || [],
          appointments: apt.data.items || [],
          departments: dept.data || [],
        });
      } catch { /* ignore */ }
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  const handleNavigate = (path) => { onClose(); navigate(path); };

  const sections = [
    { key: 'patients', icon: Users, label: 'Patients', color: 'text-blue-600', items: results.patients, path: (r) => `/patients?id=${r.id}` },
    { key: 'doctors', icon: Stethoscope, label: 'Doctors', color: 'text-purple-600', items: results.doctors, path: (r) => `/doctors?id=${r.id}` },
    { key: 'appointments', icon: CalendarCheck, label: 'Appointments', color: 'text-green-600', items: results.appointments, path: (r) => `/appointments?id=${r.id}` },
    { key: 'departments', icon: Building2, label: 'Departments', color: 'text-amber-600', items: results.departments, path: (r) => `/departments?id=${r.id}` },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-24">
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/30" onClick={onClose} />
          <motion.div initial={{ opacity: 0, y: -20, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -20, scale: 0.95 }} className="relative w-full max-w-xl bg-white rounded-[6px] border border-gray-100 shadow-lg overflow-hidden">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
              <Search size={18} className="text-[#bebebe] flex-shrink-0" />
              <input ref={inputRef} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search patients, doctors, appointments, departments..." className="flex-1 text-sm text-[#25282b] placeholder-[#bebebe] outline-none" />
              <button onClick={onClose} className="p-1 rounded-[6px] hover:bg-[#f2f2f2]"><X size={16} className="text-[#7e7e7e]" /></button>
            </div>
            <div className="max-h-96 overflow-y-auto p-2">
              {loading && <p className="text-sm text-[#7e7e7e] text-center py-4">Searching...</p>}
              {!loading && query.length >= 2 && sections.every(s => s.items.length === 0) && (
                <p className="text-sm text-[#7e7e7e] text-center py-8">No results found for "{query}"</p>
              )}
              {!loading && query.length >= 2 && sections.map(({ key, icon: Icon, label, color, items, path }) =>
                items.length > 0 && (
                  <div key={key}>
                    <div className="flex items-center gap-2 px-3 py-2 mt-1">
                      <Icon size={14} className={color} />
                      <span className="text-xs font-semibold text-[#7e7e7e] uppercase tracking-wider">{label}</span>
                    </div>
                    {items.map((r) => (
                      <button key={r.id} onClick={() => handleNavigate(path(r))} className="w-full flex items-center justify-between px-3 py-2.5 rounded-[6px] hover:bg-[#f2f2f2] transition-colors text-left">
                        <span className="text-sm text-[#25282b]">{r.firstName ? `${r.firstName} ${r.lastName}` : r.patientName || r.name || `#${r.id}`}</span>
                        <ArrowRight size={14} className="text-[#bebebe]" />
                      </button>
                    ))}
                  </div>
                )
              )}
              {!loading && query.length < 2 && (
                <p className="text-sm text-[#bebebe] text-center py-8">Type at least 2 characters to search</p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
