import { useState, useEffect, useCallback } from 'react';
import { Plus, Eye } from 'lucide-react';
import toast from 'react-hot-toast';
import { emrService } from '../services/emrService';
import { patientService } from '../services/patientService';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

const initialForm = {
  patientId: '',
  bloodType: '',
  allergies: '',
  chronicDiseases: '',
  diagnosis: '',
  treatment: '',
  doctorNotes: '',
  labResults: '',
  recordDate: new Date().toISOString().split('T')[0],
};

export default function EMRPage() {
  const [data, setData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [form, setForm] = useState(initialForm);
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await emrService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load EMR records');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
  }, []);

  const handleSort = (key) => {
    if (sortBy === key) setDescending(!descending);
    else { setSortBy(key); setDescending(true); }
  };

  const openCreate = () => {
    setForm(initialForm);
    setModalOpen(true);
  };

  const openDetail = (row) => {
    setSelectedRecord(row);
    setDetailModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await emrService.create({
        ...form,
        patientId: Number(form.patientId),
        recordDate: new Date(form.recordDate),
      });
      toast.success('EMR record created');
      setModalOpen(false);
      setForm(initialForm);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create record');
    }
  };

  const DetailRow = ({ label, value }) => (
    <div className="space-y-0.5">
      <p className="text-xs text-[#7e7e7e] uppercase tracking-wider font-semibold">{label}</p>
      <p className="text-sm text-[#25282b]">{value || '-'}</p>
    </div>
  );

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    {
      key: 'patientName', label: 'Patient', sortable: true,
      render: (r) => r.patientName || `${r.patient?.firstName || ''} ${r.patient?.lastName || ''}`,
    },
    { key: 'bloodType', label: 'Blood Type', sortable: true, render: (r) => <span className="font-mono text-[#e60000] font-semibold">{r.bloodType || '-'}</span> },
    { key: 'allergies', label: 'Allergies', render: (r) => r.allergies || '-' },
    { key: 'diagnosis', label: 'Diagnosis', render: (r) => r.diagnosis || '-' },
    {
      key: 'recordDate', label: 'Record Date', sortable: true,
      render: (r) => r.recordDate ? new Date(r.recordDate).toLocaleDateString() : '-',
    },
    {
      key: 'doctorName', label: 'Doctor', sortable: true,
      render: (r) => r.doctorName || `${r.doctor?.firstName || ''} ${r.doctor?.lastName || ''}` || '-',
    },
  ];

  const FormField = ({ label, type = 'text', options, ...props }) => (
    <div>
      <label className="text-sm text-[#7e7e7e] mb-1 block font-medium">{label}</label>
      {options ? (
        <select className="select-voda" {...props}>
          <option value="">Select {label}</option>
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
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">EMR Records</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Electronic medical records management</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} /> Create Record</Button>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search EMR records..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} onRowClick={openDetail} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create EMR Record" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#7e7e7e] mb-1 block font-medium">Patient</label>
              <select className="select-voda" value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} required>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
            </div>
            <FormField label="Blood Type" options={bloodTypes} value={form.bloodType} onChange={(e) => setForm({...form, bloodType: e.target.value})} />
            <FormField label="Allergies" value={form.allergies} onChange={(e) => setForm({...form, allergies: e.target.value})} />
            <FormField label="Chronic Diseases" value={form.chronicDiseases} onChange={(e) => setForm({...form, chronicDiseases: e.target.value})} />
            <FormField label="Diagnosis" value={form.diagnosis} onChange={(e) => setForm({...form, diagnosis: e.target.value})} />
            <FormField label="Treatment" value={form.treatment} onChange={(e) => setForm({...form, treatment: e.target.value})} />
            <FormField label="Doctor Notes" value={form.doctorNotes} onChange={(e) => setForm({...form, doctorNotes: e.target.value})} />
            <FormField label="Lab Results" value={form.labResults} onChange={(e) => setForm({...form, labResults: e.target.value})} />
            <FormField label="Record Date" type="date" value={form.recordDate} onChange={(e) => setForm({...form, recordDate: e.target.value})} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Record</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={detailModalOpen} onClose={() => setDetailModalOpen(false)} title="EMR Record Details" size="lg">
        {selectedRecord && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <DetailRow label="Patient" value={selectedRecord.patientName || `${selectedRecord.patient?.firstName || ''} ${selectedRecord.patient?.lastName || ''}`} />
              <DetailRow label="Blood Type" value={selectedRecord.bloodType} />
              <DetailRow label="Allergies" value={selectedRecord.allergies} />
              <DetailRow label="Chronic Diseases" value={selectedRecord.chronicDiseases} />
              <DetailRow label="Diagnosis" value={selectedRecord.diagnosis} />
              <DetailRow label="Treatment" value={selectedRecord.treatment} />
              <DetailRow label="Doctor Notes" value={selectedRecord.doctorNotes} />
              <DetailRow label="Lab Results" value={selectedRecord.labResults} />
              <DetailRow label="Record Date" value={selectedRecord.recordDate ? new Date(selectedRecord.recordDate).toLocaleDateString() : '-'} />
              <DetailRow label="Doctor" value={selectedRecord.doctorName || `${selectedRecord.doctor?.firstName || ''} ${selectedRecord.doctor?.lastName || ''}` || '-'} />
            </div>
            {selectedRecord.documentPaths && (
              <DetailRow label="Documents" value={selectedRecord.documentPaths} />
            )}
            <div className="flex justify-end pt-2">
              <Button variant="ghost" onClick={() => setDetailModalOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
