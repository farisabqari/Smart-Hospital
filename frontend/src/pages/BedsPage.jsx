import { useState, useEffect, useCallback } from 'react';
import { Plus, BedDouble, CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import toast from 'react-hot-toast';
import { bedService } from '../services/bedService';
import { patientService } from '../services/patientService';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import Card from '../components/ui/Card';

const categories = ['All', 'ICU', 'VIP', 'Emergency', 'General Ward'];
const statuses = ['All', 'Available', 'Occupied', 'Maintenance'];

export default function BedsPage() {
  const [data, setData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({ totalBeds: 0, available: 0, occupied: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [assignModalOpen, setAssignModalOpen] = useState(false);
  const [selectedBed, setSelectedBed] = useState(null);
  const [form, setForm] = useState({ bedNumber: '', category: 'General Ward', notes: '' });
  const [assignForm, setAssignForm] = useState({ status: 'Occupied', patientId: '', department: '' });
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, pageSize, search, sortBy, descending };
      if (categoryFilter !== 'All') params.category = categoryFilter;
      if (statusFilter !== 'All') params.status = statusFilter;
      const { data: res } = await bedService.getAll(params);
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load beds');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending, categoryFilter, statusFilter]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    bedService.getStats().then(({ data }) => setStats(data)).catch(() => {});
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
  }, []);

  useEffect(() => {
    setPage(1);
  }, [categoryFilter, statusFilter]);

  const handleSort = (key) => {
    if (sortBy === key) setDescending(!descending);
    else { setSortBy(key); setDescending(true); }
  };

  const handleAddBed = async (e) => {
    e.preventDefault();
    try {
      await bedService.create(form);
      toast.success('Bed added');
      setAddModalOpen(false);
      setForm({ bedNumber: '', category: 'General Ward', notes: '' });
      fetchData();
      bedService.getStats().then(({ data: s }) => setStats(s)).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to add bed');
    }
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    if (!selectedBed) return;
    try {
      await bedService.update(selectedBed.id, {
        status: assignForm.status,
        patientId: assignForm.patientId ? Number(assignForm.patientId) : null,
        department: assignForm.department,
      });
      toast.success('Bed updated');
      setAssignModalOpen(false);
      setAssignForm({ status: 'Occupied', patientId: '', department: '' });
      fetchData();
      bedService.getStats().then(({ data: s }) => setStats(s)).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to update bed');
    }
  };

  const StatusDot = ({ status }) => {
    const colors = { Available: 'bg-green-500', Occupied: 'bg-red-500', Maintenance: 'bg-yellow-500' };
    return <span className={`inline-block w-2.5 h-2.5 rounded-full ${colors[status] || 'bg-gray-400'} mr-2`} />;
  };

  const columns = [
    { key: 'bedNumber', label: 'Bed #', sortable: true },
    { key: 'category', label: 'Category', sortable: true, render: (r) => (
      <span className="text-xs font-medium px-2 py-1 rounded-[6px] bg-[#f2f2f2] text-[#25282b]">{r.category}</span>
    )},
    { key: 'status', label: 'Status', sortable: true, render: (r) => (
      <span className="inline-flex items-center">
        <StatusDot status={r.status} />
        <StatusBadge status={r.status} />
      </span>
    )},
    { key: 'patientName', label: 'Patient', render: (r) => r.patientName || '-' },
    { key: 'department', label: 'Department', render: (r) => r.department || '-' },
    { key: 'assignedDate', label: 'Assigned Date', sortable: true, render: (r) => r.assignedDate ? new Date(r.assignedDate).toLocaleDateString() : '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Bed Management</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Manage hospital bed inventory and assignments</p>
        </div>
        <Button onClick={() => setAddModalOpen(true)}><Plus size={18} /> Add Bed</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard title="Total Beds" value={stats.totalBeds} icon={BedDouble} />
        <StatCard title="Available" value={stats.available} icon={CheckCircle} />
        <StatCard title="Occupied" value={stats.occupied} icon={XCircle} />
      </div>

      <Card>
        <div className="flex flex-wrap items-center gap-4 mb-4">
          <SearchBar value={search} onChange={setSearch} placeholder="Search beds..." className="flex-1 min-w-[200px]" />
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#7e7e7e]">Category:</span>
            <select className="select-voda w-auto" value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)}>
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-[#7e7e7e]">Status:</span>
            <select className="select-voda w-auto" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              {statuses.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
        </div>
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} onRowClick={(row) => { setSelectedBed(row); setAssignForm({ status: row.status, patientId: row.patientId || '', department: row.department || '' }); setAssignModalOpen(true); }} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add Bed">
        <form onSubmit={handleAddBed} className="space-y-4">
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Bed Number</label>
            <input className="input-voda" value={form.bedNumber} onChange={(e) => setForm({...form, bedNumber: e.target.value})} required placeholder="e.g. ICU-101" />
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Category</label>
            <select className="select-voda" value={form.category} onChange={(e) => setForm({...form, category: e.target.value})}>
              {categories.filter(c => c !== 'All').map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Notes</label>
            <textarea className="input-voda" rows={3} value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} placeholder="Optional notes" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setAddModalOpen(false)}>Cancel</Button>
            <Button type="submit">Add Bed</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={assignModalOpen} onClose={() => setAssignModalOpen(false)} title={`Bed ${selectedBed?.bedNumber} - Assignment`} size="md">
        <form onSubmit={handleAssign} className="space-y-4">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-sm text-[#7e7e7e]">Current Status:</span>
            {selectedBed && <StatusBadge status={selectedBed.status} />}
            {selectedBed && <span className="text-xs text-[#7e7e7e]">({selectedBed.category})</span>}
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Status</label>
            <select className="select-voda" value={assignForm.status} onChange={(e) => setAssignForm({...assignForm, status: e.target.value})}>
              <option value="Available">Available</option>
              <option value="Occupied">Occupied</option>
              <option value="Maintenance">Maintenance</option>
            </select>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Assign Patient</label>
            <select className="select-voda" value={assignForm.patientId} onChange={(e) => setAssignForm({...assignForm, patientId: e.target.value})}>
              <option value="">No patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Department</label>
            <input className="input-voda" value={assignForm.department} onChange={(e) => setAssignForm({...assignForm, department: e.target.value})} placeholder="e.g. Cardiology" />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setAssignModalOpen(false)}>Cancel</Button>
            <Button type="submit">Update Bed</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
