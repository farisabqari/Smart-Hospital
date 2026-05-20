import { useState, useEffect, useCallback } from 'react';
import { Plus, SkipForward, Clock, User, Phone, Calendar, FileText } from 'lucide-react';
import toast from 'react-hot-toast';
import { queueService } from '../services/queueService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import SearchBar from '../components/ui/SearchBar';
import { CardSkeleton } from '../components/ui/Skeleton';
import { useQueueHub } from '../hooks/useSignalR';

const statusOrder = { Waiting: 0, InProgress: 1, Completed: 2, Cancelled: 3 };

export default function ReceptionQueuePage() {
  const [queue, setQueue] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', priority: 'Normal', notes: '', roomNumber: '' });

  const fetchData = useCallback(async () => {
    try {
      const { data } = await queueService.getCurrent();
      setQueue(data);
    } catch { toast.error('Failed to load queue'); }
    setLoading(false);
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    patientService.getAll({ page: 1, pageSize: 200 }).then(({ data }) => setPatients(data.items)).catch(() => {});
    doctorService.getAll({ page: 1, pageSize: 200 }).then(({ data }) => setDoctors(data.items)).catch(() => {});
  }, []);

  useQueueHub(() => fetchData());

  const handleStatusChange = async (id, status) => {
    try {
      await queueService.updateStatus(id, status);
      toast.success(`Queue entry ${status.toLowerCase()}`);
      fetchData();
    } catch { toast.error('Failed to update status'); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await queueService.addToQueue({
        ...form,
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
      });
      toast.success('Added to queue');
      setModalOpen(false);
      setForm({ patientId: '', doctorId: '', priority: 'Normal', notes: '', roomNumber: '' });
      fetchData();
    } catch { toast.error('Failed to add to queue'); }
  };

  const filtered = queue.filter(e =>
    !search || e.patientName?.toLowerCase().includes(search.toLowerCase()) ||
    e.doctorName?.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => statusOrder[a.status] - statusOrder[b.status]);

  const waiting = filtered.filter(e => e.status === 'Waiting');
  const inProgress = filtered.filter(e => e.status === 'InProgress');
  const completed = filtered.filter(e => e.status === 'Completed');

  if (loading) return <CardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Queue Management</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Manage patient queue in real-time</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> Add to Queue</Button>
      </div>

      <div className="flex items-center gap-2 text-sm text-[#7e7e7e]">
        <Clock size={14} /> Total: {filtered.length} | Waiting: {waiting.length} | In Progress: {inProgress.length} | Completed: {completed.length}
      </div>

      <SearchBar value={search} onChange={setSearch} placeholder="Search queue by patient or doctor..." className="mb-2" />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#25282b] uppercase tracking-wider">Waiting</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#fff0f0] text-[#e60000] font-medium">{waiting.length}</span>
          </div>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {waiting.map(entry => (
              <div key={entry.id} className="p-3 rounded-[6px] border border-gray-100 hover:bg-[#f2f2f2] transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-[#e60000]">#{entry.queueNumber}</span>
                    <div>
                      <p className="text-sm font-medium text-[#25282b]">{entry.patientName}</p>
                      <p className="text-xs text-[#7e7e7e]">{entry.doctorName}</p>
                    </div>
                  </div>
                  <StatusBadge status={entry.status} />
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-[#bebebe]">
                  <span className="flex items-center gap-1"><User size={12} /> {entry.priority || 'Normal'}</span>
                  {entry.roomNumber && <span className="flex items-center gap-1">Room {entry.roomNumber}</span>}
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleStatusChange(entry.id, 'InProgress')}
                    className="flex-1 text-xs rounded-[60px] bg-[#e60000] text-white py-1.5 hover:bg-[#cc0000] transition-colors">
                    Start
                  </button>
                  <button onClick={() => handleStatusChange(entry.id, 'Cancelled')}
                    className="text-xs rounded-[60px] border border-gray-200 text-[#7e7e7e] py-1.5 px-3 hover:bg-[#f2f2f2] transition-colors">
                    Remove
                  </button>
                </div>
              </div>
            ))}
            {waiting.length === 0 && (
              <p className="text-sm text-[#7e7e7e] text-center py-8">No patients waiting</p>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#25282b] uppercase tracking-wider">In Progress</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#e6f7ed] text-green-700 font-medium">{inProgress.length}</span>
          </div>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {inProgress.map(entry => (
              <div key={entry.id} className="p-3 rounded-[6px] border border-green-100 bg-green-50/30">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-bold text-[#25282b]">#{entry.queueNumber}</span>
                    <div>
                      <p className="text-sm font-medium text-[#25282b]">{entry.patientName}</p>
                      <p className="text-xs text-[#7e7e7e]">{entry.doctorName}</p>
                    </div>
                  </div>
                  <StatusBadge status={entry.status} />
                </div>
                <div className="flex items-center gap-3 mt-2 text-xs text-[#7e7e7e]">
                  {entry.roomNumber && <span className="font-medium">Room {entry.roomNumber}</span>}
                </div>
                <div className="flex gap-2 mt-2">
                  <button onClick={() => handleStatusChange(entry.id, 'Completed')}
                    className="flex-1 text-xs rounded-[60px] bg-green-600 text-white py-1.5 hover:bg-green-700 transition-colors">
                    Complete
                  </button>
                  <button onClick={() => handleStatusChange(entry.id, 'Waiting')}
                    className="text-xs rounded-[60px] border border-gray-200 text-[#7e7e7e] py-1.5 px-3 hover:bg-[#f2f2f2] transition-colors">
                    Send Back
                  </button>
                </div>
              </div>
            ))}
            {inProgress.length === 0 && (
              <p className="text-sm text-[#7e7e7e] text-center py-8">No active consultations</p>
            )}
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-bold text-[#25282b] uppercase tracking-wider">Completed</h3>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#e6f7ed] text-green-700 font-medium">{completed.length}</span>
          </div>
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {completed.slice(0, 20).map(entry => (
              <div key={entry.id} className="p-3 rounded-[6px] border border-gray-100">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#7e7e7e]">#{entry.queueNumber}</span>
                    <div>
                      <p className="text-sm text-[#25282b]">{entry.patientName}</p>
                      <p className="text-xs text-[#bebebe]">{entry.doctorName}</p>
                    </div>
                  </div>
                  <StatusBadge status={entry.status} />
                </div>
              </div>
            ))}
            {completed.length === 0 && (
              <p className="text-sm text-[#7e7e7e] text-center py-8">No completed entries</p>
            )}
          </div>
        </Card>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add to Queue" size="md">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Patient</label>
              <select className="select-voda w-full" value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} required>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Doctor</label>
              <select className="select-voda w-full" value={form.doctorId} onChange={(e) => setForm({...form, doctorId: e.target.value})} required>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Priority</label>
              <select className="select-voda w-full" value={form.priority} onChange={(e) => setForm({...form, priority: e.target.value})}>
                <option>Normal</option>
                <option>Urgent</option>
                <option>Emergency</option>
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Room Number</label>
              <input className="input-voda w-full" value={form.roomNumber} onChange={(e) => setForm({...form, roomNumber: e.target.value})} placeholder="e.g. A101" />
            </div>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Notes</label>
            <textarea className="input-voda w-full" rows={2} value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add to Queue</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
