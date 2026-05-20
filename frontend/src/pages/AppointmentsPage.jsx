import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';
import { appointmentService } from '../services/appointmentService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import Card from '../components/ui/Card';
import { useAppointmentHub } from '../hooks/useSignalR';

export default function AppointmentsPage() {
  const [data, setData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ patientId: '', doctorId: '', appointmentDate: '', startTime: '', endTime: '', reason: '', notes: '' });
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await appointmentService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load appointments');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
    doctorService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setDoctors(data.items)).catch(() => {});
  }, []);

  useAppointmentHub(() => fetchData());

  const handleSort = (key) => {
    if (sortBy === key) setDescending(!descending);
    else { setSortBy(key); setDescending(true); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await appointmentService.create({
        ...form,
        patientId: Number(form.patientId),
        doctorId: Number(form.doctorId),
        appointmentDate: new Date(form.appointmentDate),
      });
      toast.success('Appointment booked');
      setModalOpen(false);
      setForm({ patientId: '', doctorId: '', appointmentDate: '', startTime: '', endTime: '', reason: '', notes: '' });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to book');
    }
  };

  const handleStatusChange = async (id, status) => {
    try { await appointmentService.update(id, { status }); toast.success(`Appointment ${status}`); fetchData(); }
    catch (err) { toast.error('Update failed'); }
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'patientName', label: 'Patient', sortable: true },
    { key: 'doctorName', label: 'Doctor', sortable: true },
    { key: 'appointmentDate', label: 'Date', sortable: true, render: (r) => new Date(r.appointmentDate).toLocaleDateString() },
    { key: 'startTime', label: 'Time', sortable: true, render: (r) => `${r.startTime} - ${r.endTime}` },
    { key: 'reason', label: 'Reason' },
    { key: 'status', label: 'Status', sortable: true, render: (r) => (
      <div className="flex items-center gap-2">
        <StatusBadge status={r.status} />
        {r.status === 'Scheduled' && (
          <div className="flex gap-1">
            <button onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'Completed'); }} className="text-xs px-2 py-0.5 rounded-[60px] bg-green-50 text-green-700 border border-green-200 hover:bg-green-100">Complete</button>
            <button onClick={(e) => { e.stopPropagation(); handleStatusChange(r.id, 'Cancelled'); }} className="text-xs px-2 py-0.5 rounded-[60px] bg-red-50 text-red-700 border border-red-200 hover:bg-red-100">Cancel</button>
          </div>
        )}
      </div>
    )},
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Appointments</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Schedule and manage appointments</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> Book Appointment</Button>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search appointments..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Book Appointment" size="lg">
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
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Doctor</label>
              <select className="select-voda" value={form.doctorId} onChange={(e) => setForm({...form, doctorId: e.target.value})} required>
                <option value="">Select doctor</option>
                {doctors.map(d => <option key={d.id} value={d.id}>Dr. {d.firstName} {d.lastName} ({d.specialization})</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Date</label>
              <input type="date" className="input-voda" value={form.appointmentDate} onChange={(e) => setForm({...form, appointmentDate: e.target.value})} required />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">From</label>
                <input type="time" className="input-voda" value={form.startTime} onChange={(e) => setForm({...form, startTime: e.target.value})} required />
              </div>
              <div>
                <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">To</label>
                <input type="time" className="input-voda" value={form.endTime} onChange={(e) => setForm({...form, endTime: e.target.value})} required />
              </div>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Reason</label>
              <input className="input-voda" value={form.reason} onChange={(e) => setForm({...form, reason: e.target.value})} />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Notes</label>
              <input className="input-voda" value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Book Appointment</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
