import { useState, useEffect, useCallback } from 'react';
import { Plus, Edit2, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { patientService } from '../services/patientService';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import Card from '../components/ui/Card';

const initialForm = { firstName: '', lastName: '', dateOfBirth: '', gender: 'Male', phone: '', email: '', address: '', bloodType: 'A+', allergies: '' };
const genders = ['Male', 'Female', 'Other'];
const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export default function PatientsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(initialForm);
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await patientService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load patients');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const handleSort = (key) => {
    if (sortBy === key) setDescending(!descending);
    else { setSortBy(key); setDescending(true); }
  };

  const openCreate = () => { setEditId(null); setForm(initialForm); setModalOpen(true); };

  const openEdit = (row) => {
    setEditId(row.id);
    setForm({
      firstName: row.firstName, lastName: row.lastName,
      dateOfBirth: row.dateOfBirth?.split('T')[0] || '', gender: row.gender,
      phone: row.phone, email: row.email, address: row.address,
      bloodType: row.bloodType, allergies: row.allergies,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editId) {
        await patientService.update(editId, form);
        toast.success('Patient updated');
      } else {
        await patientService.create({ ...form, dateOfBirth: new Date(form.dateOfBirth) });
        toast.success('Patient created');
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Operation failed');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this patient?')) return;
    try {
      await patientService.delete(id);
      toast.success('Patient deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete patient');
    }
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'firstName', label: 'Name', sortable: true, render: (r) => `${r.firstName} ${r.lastName}` },
    { key: 'gender', label: 'Gender', render: (r) => <StatusBadge status={r.gender} /> },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email' },
    { key: 'bloodType', label: 'Blood', render: (r) => <span className="font-mono text-[#e60000] font-semibold">{r.bloodType}</span> },
    { key: 'appointmentCount', label: 'Visits', sortable: true },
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

  const FormField = ({ label, type = 'text', options, ...props }) => (
    <div>
      <label className="text-sm text-[#7e7e7e] mb-1 block font-medium">{label}</label>
      {options ? (
        <select className="select-voda" {...props}>
          {options.map(o => <option key={o} value={o}>{o}</option>)}
        </select>
      ) : (
        <input type={type} className="input-voda" {...props} />
      )}
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Patients</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Manage patient records</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} /> Add Patient</Button>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search patients..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title={editId ? 'Edit Patient' : 'Add Patient'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <FormField label="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
            <FormField label="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
            <FormField label="Date of Birth" type="date" value={form.dateOfBirth} onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })} required />
            <FormField label="Gender" options={genders} value={form.gender} onChange={(e) => setForm({ ...form, gender: e.target.value })} />
            <FormField label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <FormField label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <FormField label="Blood Type" options={bloodTypes} value={form.bloodType} onChange={(e) => setForm({ ...form, bloodType: e.target.value })} />
            <FormField label="Allergies" value={form.allergies} onChange={(e) => setForm({ ...form, allergies: e.target.value })} />
          </div>
          <FormField label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">{editId ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
