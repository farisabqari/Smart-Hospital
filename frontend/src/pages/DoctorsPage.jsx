import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { doctorService } from '../services/doctorService';
import { departmentService } from '../services/departmentService';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import Card from '../components/ui/Card';

const initForm = { firstName: '', lastName: '', specialization: '', phone: '', email: '', departmentId: 1, isAvailable: true };

export default function DoctorsPage() {
  const [data, setData] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initForm);
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await doctorService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load doctors');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    departmentService.getAll().then(({ data }) => setDepartments(data)).catch(() => {});
  }, []);

  const handleSort = (key) => {
    if (sortBy === key) setDescending(!descending);
    else { setSortBy(key); setDescending(true); }
  };

  const openCreate = () => { setEditId(null); setForm(initForm); setModalOpen(true); };

  const openEdit = (row) => {
    setEditId(row.id);
    setForm({
      firstName: row.firstName, lastName: row.lastName, specialization: row.specialization,
      phone: row.phone, email: row.email, departmentId: row.departmentId, isAvailable: row.isAvailable,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) { await doctorService.update(editId, form); toast.success('Doctor updated'); }
      else { await doctorService.create(form); toast.success('Doctor added'); }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this doctor?')) return;
    try { await doctorService.delete(id); toast.success('Doctor deleted'); fetchData(); }
    catch (err) { toast.error('Failed to delete'); }
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'firstName', label: 'Name', render: (r) => `Dr. ${r.firstName} ${r.lastName}` },
    { key: 'specialization', label: 'Specialization', sortable: true },
    { key: 'departmentName', label: 'Department', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'isAvailable', label: 'Status', sortable: true, render: (r) => <Badge variant={r.isAvailable ? 'Active' : 'Inactive'}>{r.isAvailable ? 'Available' : 'Unavailable'}</Badge> },
    {
      key: 'actions', label: 'Actions',
      render: (r) => (
        <div className="flex gap-2">
          <button onClick={(e) => { e.stopPropagation(); openEdit(r); }} className="p-1.5 rounded-[6px] hover:bg-[#f2f2f2] text-blue-600"><Edit2 size={16} /></button>
          <button onClick={(e) => { e.stopPropagation(); handleDelete(r.id); }} className="p-1.5 rounded-[6px] hover:bg-[#f2f2f2] text-red-600"><Trash2 size={16} /></button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Doctors</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Manage medical staff</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} /> Add Doctor</Button>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search doctors..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Doctor' : 'Add Doctor'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">First Name</label>
              <input className="input-voda" value={form.firstName} onChange={(e) => setForm({...form, firstName: e.target.value})} required />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Last Name</label>
              <input className="input-voda" value={form.lastName} onChange={(e) => setForm({...form, lastName: e.target.value})} required />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Specialization</label>
              <input className="input-voda" value={form.specialization} onChange={(e) => setForm({...form, specialization: e.target.value})} required />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Department</label>
              <select className="select-voda" value={form.departmentId} onChange={(e) => setForm({...form, departmentId: Number(e.target.value)})}>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Phone</label>
              <input className="input-voda" value={form.phone} onChange={(e) => setForm({...form, phone: e.target.value})} />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Email</label>
              <input type="email" className="input-voda" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Available</label>
              <select className="select-voda" value={form.isAvailable} onChange={(e) => setForm({...form, isAvailable: e.target.value === 'true'})}>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
