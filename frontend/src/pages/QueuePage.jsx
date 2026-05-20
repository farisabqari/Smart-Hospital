import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, SkipForward, Check, UserCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { queueService } from '../services/queueService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { departmentService } from '../services/departmentService';
import { useQueueHub } from '../hooks/useSignalR';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';

export default function QueuePage() {
  const [queue, setQueue] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', departmentId: '' });

  const fetchQueue = useCallback(async () => {
    try {
      const { data } = await queueService.getCurrent();
      setQueue(data);
    } catch (err) {
      toast.error('Failed to load queue');
    }
  }, []);

  useEffect(() => { fetchQueue(); }, [fetchQueue]);

  useEffect(() => {
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
    doctorService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setDoctors(data.items)).catch(() => {});
    departmentService.getAll().then(({ data }) => setDepartments(data)).catch(() => {});
  }, []);

  useQueueHub(() => fetchQueue());

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await queueService.addToQueue({ ...form, patientId: Number(form.patientId), doctorId: Number(form.doctorId), departmentId: Number(form.departmentId) });
      toast.success('Added to queue');
      setModalOpen(false);
      setForm({ patientId: '', doctorId: '', departmentId: '' });
      fetchQueue();
    } catch (err) {
      toast.error('Failed to add to queue');
    }
  };

  const handleStatus = async (id, status) => {
    try { await queueService.updateStatus(id, status); toast.success(`Queue ${status}`); fetchQueue(); }
    catch (err) { toast.error('Update failed'); }
  };

  const waiting = queue.filter(q => q.status === 'Waiting');
  const inProgress = queue.filter(q => q.status === 'InProgress');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Queue Management</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Real-time patient queue monitoring</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> Add to Queue</Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-[6px] border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-[#25282b] mb-4 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-green-500 animate-pulse" />
            In Progress ({inProgress.length})
          </h3>
          <div className="space-y-3">
            <AnimatePresence>
              {inProgress.map(entry => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }}
                  className="bg-[#f2f2f2] rounded-[6px] p-4 border-l-4 border-[#e60000]"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <span className="text-2xl font-bold text-[#e60000]">#{entry.queueNumber}</span>
                      <div>
                        <p className="font-medium text-[#25282b]">{entry.patientName}</p>
                        <p className="text-sm text-[#7e7e7e]">{entry.doctorName} — {entry.departmentName}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => handleStatus(entry.id, 'Completed')} className="p-2 rounded-[6px] bg-green-50 text-green-700 hover:bg-green-100 transition-colors border border-green-200" title="Complete">
                        <Check size={18} />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
              {inProgress.length === 0 && (
                <p className="text-[#7e7e7e] text-sm text-center py-8">No patients in progress</p>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="bg-white rounded-[6px] border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-[#25282b] mb-4 flex items-center gap-2">
            <span className="w-3 h-3 rounded-full bg-amber-500 animate-pulse" />
            Waiting ({waiting.length})
          </h3>
          <div className="space-y-2">
            <AnimatePresence>
              {waiting.map(entry => (
                <motion.div
                  key={entry.id}
                  initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
                  className="flex items-center justify-between p-3 rounded-[6px] bg-[#f2f2f2] hover:bg-gray-200 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-lg font-bold text-[#7e7e7e]">#{entry.queueNumber}</span>
                    <div>
                      <p className="text-sm font-medium text-[#25282b]">{entry.patientName}</p>
                      <p className="text-xs text-[#7e7e7e]">{entry.doctorName}</p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleStatus(entry.id, 'InProgress')} className="p-1.5 rounded-[6px] bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200" title="Call patient">
                      <UserCheck size={16} />
                    </button>
                    <button onClick={() => handleStatus(entry.id, 'Skipped')} className="p-1.5 rounded-[6px] bg-gray-50 text-gray-700 hover:bg-gray-100 border border-gray-200" title="Skip">
                      <SkipForward size={16} />
                    </button>
                  </div>
                </motion.div>
              ))}
              {waiting.length === 0 && (
                <p className="text-[#7e7e7e] text-sm text-center py-8">Queue is empty</p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add to Queue">
        <form onSubmit={handleAdd} className="space-y-4">
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Patient</label>
            <select className="select-voda" value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} required>
              <option value="">Select patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Doctor</label>
            <select className="select-voda" value={form.doctorId} onChange={(e) => setForm({...form, doctorId: e.target.value})} required>
              <option value="">Select doctor</option>
              {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Department</label>
            <select className="select-voda" value={form.departmentId} onChange={(e) => setForm({...form, departmentId: e.target.value})} required>
              <option value="">Select department</option>
              {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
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
