import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Ambulance, AlertTriangle, Clock, User, Stethoscope } from 'lucide-react';
import toast from 'react-hot-toast';
import { emergencyService } from '../services/emergencyService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import StatCard from '../components/StatCard';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import SearchBar from '../components/ui/SearchBar';

const priorityOrder = { Critical: 0, High: 1, Medium: 2, Low: 3 };
const priorityColors = {
  Critical: { border: 'border-red-500', bg: 'bg-red-50', dot: 'bg-red-500', text: 'text-red-700' },
  High: { border: 'border-orange-400', bg: 'bg-orange-50', dot: 'bg-orange-400', text: 'text-orange-700' },
  Medium: { border: 'border-yellow-400', bg: 'bg-yellow-50', dot: 'bg-yellow-400', text: 'text-yellow-700' },
  Low: { border: 'border-green-400', bg: 'bg-green-50', dot: 'bg-green-500', text: 'text-green-700' },
};

export default function EmergencyPage() {
  const [data, setData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [stats, setStats] = useState({ activeCases: 0, criticalCount: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedCase, setSelectedCase] = useState(null);
  const [form, setForm] = useState({
    patientId: '', priority: 'Medium', condition: '', triageNotes: '',
    doctorId: '', room: ''
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await emergencyService.getAll({ search });
      setData(res.items || res);
    } catch (err) {
      toast.error('Failed to load emergency cases');
    } finally {
      setLoading(false);
    }
  }, [search]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    emergencyService.getStats().then(({ data }) => setStats(data)).catch(() => {});
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
    doctorService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setDoctors(data.items)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await emergencyService.create({
        patientId: Number(form.patientId),
        priority: form.priority,
        condition: form.condition,
        triageNotes: form.triageNotes,
        doctorId: form.doctorId ? Number(form.doctorId) : null,
        room: form.room,
      });
      toast.success('Emergency case created');
      setModalOpen(false);
      setForm({ patientId: '', priority: 'Medium', condition: '', triageNotes: '', doctorId: '', room: '' });
      fetchData();
      emergencyService.getStats().then(({ data: s }) => setStats(s)).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create case');
    }
  };

  const handleStatusChange = async (id, status) => {
    try {
      await emergencyService.update(id, { status });
      toast.success(`Case ${status}`);
      setActionModalOpen(false);
      fetchData();
      emergencyService.getStats().then(({ data: s }) => setStats(s)).catch(() => {});
    } catch (err) {
      toast.error('Update failed');
    }
  };

  const sortedData = [...data].sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

  const getTimeAgo = (dateStr) => {
    if (!dateStr) return '';
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    return `${hrs}h ${mins % 60}m ago`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Emergency</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Triage and manage emergency cases</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> New Emergency Case</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard title="Active Cases" value={stats.activeCases} icon={Ambulance} />
        <StatCard title="Critical" value={stats.criticalCount} icon={AlertTriangle} />
      </div>

      <div className="mb-4">
        <SearchBar value={search} onChange={setSearch} placeholder="Search emergency cases..." />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <div key={n} className="bg-white rounded-[6px] border border-gray-100 p-5 animate-pulse">
              <div className="h-4 bg-[#f2f2f2] rounded w-2/3 mb-3" />
              <div className="h-3 bg-[#f2f2f2] rounded w-1/2 mb-2" />
              <div className="h-3 bg-[#f2f2f2] rounded w-3/4" />
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedData.map((item, i) => {
            const pc = priorityColors[item.priority] || priorityColors.Medium;
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                whileHover={{ y: -2 }}
                onClick={() => { setSelectedCase(item); setActionModalOpen(true); }}
                className={`bg-white rounded-[6px] border-l-4 ${pc.border} border-gray-100 border-t border-r border-b p-5 cursor-pointer transition-shadow hover:shadow-sm`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`inline-block w-3 h-3 rounded-full ${pc.dot}`} />
                    <StatusBadge status={item.priority} />
                  </div>
                  <StatusBadge status={item.status || 'Waiting'} />
                </div>
                <h3 className="text-lg font-bold text-[#25282b] mb-2">{item.patientName || 'Unknown Patient'}</h3>
                <p className="text-sm text-[#7e7e7e] mb-3">{item.condition}</p>
                <div className="space-y-1.5 text-xs text-[#7e7e7e]">
                  <div className="flex items-center gap-2">
                    <Clock size={12} />
                    <span>{getTimeAgo(item.arrivalTime || item.createdAt)}</span>
                  </div>
                  {item.room && (
                    <div className="flex items-center gap-2">
                      <Stethoscope size={12} />
                      <span>Room {item.room}</span>
                    </div>
                  )}
                  {item.doctorName && (
                    <div className="flex items-center gap-2">
                      <User size={12} />
                      <span>Dr. {item.doctorName}</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2 mt-4 pt-3 border-t border-gray-100">
                  {item.status !== 'Admitted' && item.status !== 'Discharged' && (
                    <button onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, 'Admitted'); }} className="flex-1 text-xs px-3 py-1.5 rounded-[60px] bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors">Admit</button>
                  )}
                  {item.status !== 'InTreatment' && item.status !== 'Discharged' && (
                    <button onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, 'InTreatment'); }} className="flex-1 text-xs px-3 py-1.5 rounded-[60px] bg-purple-50 text-purple-700 border border-purple-200 hover:bg-purple-100 transition-colors">Treat</button>
                  )}
                  {item.status !== 'Discharged' && (
                    <button onClick={(e) => { e.stopPropagation(); handleStatusChange(item.id, 'Discharged'); }} className="flex-1 text-xs px-3 py-1.5 rounded-[60px] bg-green-50 text-green-700 border border-green-200 hover:bg-green-100 transition-colors">Discharge</button>
                  )}
                </div>
              </motion.div>
            );
          })}
          {sortedData.length === 0 && (
            <div className="col-span-full text-center py-12 text-[#7e7e7e]">
              <Ambulance size={40} className="mx-auto mb-3 opacity-40" />
              <p>No emergency cases found</p>
            </div>
          )}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Emergency Case" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Patient</label>
              <select className="select-voda" value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} required>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Priority</label>
              <select className="select-voda" value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})}>
                <option value="Critical">Critical</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
            </div>
            <div className="col-span-2">
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Condition / Complaint</label>
              <input className="input-voda" value={form.condition} onChange={(e) => setForm({...form, condition: e.target.value})} required placeholder="e.g. Chest pain, difficulty breathing" />
            </div>
            <div className="col-span-2">
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Triage Notes</label>
              <textarea className="input-voda" rows={3} value={form.triageNotes} onChange={(e) => setForm({...form, triageNotes: e.target.value})} placeholder="Initial assessment notes" />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Assigned Doctor</label>
              <select className="select-voda" value={form.doctorId} onChange={(e) => setForm({...form, doctorId: e.target.value})}>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Room</label>
              <input className="input-voda" value={form.room} onChange={(e) => setForm({...form, room: e.target.value})} placeholder="e.g. ER-3" />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Case</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={actionModalOpen} onClose={() => setActionModalOpen(false)} title={`Case: ${selectedCase?.patientName || ''}`} size="md">
        {selectedCase && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className={`inline-block w-3 h-3 rounded-full ${priorityColors[selectedCase.priority]?.dot || 'bg-gray-400'}`} />
              <StatusBadge status={selectedCase.priority} />
              <StatusBadge status={selectedCase.status || 'Waiting'} />
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[#7e7e7e]">Condition</p>
                <p className="text-[#25282b] font-medium">{selectedCase.condition}</p>
              </div>
              {selectedCase.room && (
                <div>
                  <p className="text-[#7e7e7e]">Room</p>
                  <p className="text-[#25282b] font-medium">{selectedCase.room}</p>
                </div>
              )}
              <div>
                <p className="text-[#7e7e7e]">Arrival</p>
                <p className="text-[#25282b] font-medium">
                  {selectedCase.arrivalTime ? new Date(selectedCase.arrivalTime).toLocaleString() : '-'}
                </p>
              </div>
              {selectedCase.doctorName && (
                <div>
                  <p className="text-[#7e7e7e]">Doctor</p>
                  <p className="text-[#25282b] font-medium">{selectedCase.doctorName}</p>
                </div>
              )}
            </div>
            {selectedCase.triageNotes && (
              <div>
                <p className="text-sm text-[#7e7e7e]">Triage Notes</p>
                <p className="text-sm text-[#25282b] mt-1 bg-[#f2f2f2] p-3 rounded-[6px]">{selectedCase.triageNotes}</p>
              </div>
            )}
            <div className="flex justify-end gap-3 pt-3 border-t border-gray-100">
              {selectedCase.status !== 'Discharged' && (
                <>
                  <Button variant="outline" onClick={() => handleStatusChange(selectedCase.id, 'Discharged')}>Discharge</Button>
                  {selectedCase.status !== 'InTreatment' && (
                    <Button onClick={() => handleStatusChange(selectedCase.id, 'InTreatment')}>Start Treatment</Button>
                  )}
                  {selectedCase.status !== 'Admitted' && (
                    <Button onClick={() => handleStatusChange(selectedCase.id, 'Admitted')}>Admit</Button>
                  )}
                </>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
