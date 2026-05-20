import { useState, useEffect, useCallback } from 'react';
import { Plus, FileText, Calendar, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { medicalRecordService } from '../services/medicalRecordService';
import { patientService } from '../services/patientService';
import useAuthStore from '../store/useAuthStore';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { CardSkeleton } from '../components/ui/Skeleton';

export default function MedicalNotesPage() {
  const [records, setRecords] = useState([]);
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const { user } = useAuthStore();
  const pageSize = 10;

  const [form, setForm] = useState({
    patientId: '', diagnosis: '', prescription: '', notes: '', recordDate: new Date().toISOString().split('T')[0],
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await medicalRecordService.getAll({ page, pageSize, search });
      setRecords(res.items);
      setTotalCount(res.totalCount);
    } catch { toast.error('Failed to load records'); }
    setLoading(false);
  }, [page, search]);

  useEffect(() => { fetchData(); }, [fetchData]);
  useEffect(() => {
    patientService.getAll({ page: 1, pageSize: 200 }).then(({ data }) => setPatients(data.items)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await medicalRecordService.create({ ...form, patientId: Number(form.patientId) });
      toast.success('Medical record created');
      setModalOpen(false);
      setForm({ patientId: '', diagnosis: '', prescription: '', notes: '', recordDate: new Date().toISOString().split('T')[0] });
      fetchData();
    } catch { toast.error('Failed to create record'); }
  };

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'patientName', label: 'Patient', sortable: true },
    { key: 'diagnosis', label: 'Diagnosis', render: (r) => r.diagnosis?.length > 30 ? r.diagnosis.slice(0, 30) + '...' : r.diagnosis || '—' },
    { key: 'recordDate', label: 'Date', sortable: true, render: (r) => new Date(r.recordDate).toLocaleDateString() },
    { key: 'doctorName', label: 'Doctor' },
  ];

  if (loading && records.length === 0) return <CardSkeleton />;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Medical Notes</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Create and manage patient medical records</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> New Record</Button>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search records..." className="mb-4" />
        <DataTable columns={columns} data={records} loading={loading}
          onRowClick={(row) => setSelectedRecord(row)} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Create Medical Record" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Patient</label>
            <select className="select-voda w-full" value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} required>
              <option value="">Select patient</option>
              {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Record Date</label>
              <input type="date" className="input-voda w-full" value={form.recordDate} onChange={(e) => setForm({...form, recordDate: e.target.value})} required />
            </div>
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Diagnosis</label>
            <textarea className="input-voda w-full" rows={3} value={form.diagnosis} onChange={(e) => setForm({...form, diagnosis: e.target.value})} required />
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Prescription</label>
            <textarea className="input-voda w-full" rows={3} value={form.prescription} onChange={(e) => setForm({...form, prescription: e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Additional Notes</label>
            <textarea className="input-voda w-full" rows={2} value={form.notes} onChange={(e) => setForm({...form, notes: e.target.value})} />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Save Record</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!selectedRecord} onClose={() => setSelectedRecord(null)} title="Record Details" size="lg">
        {selectedRecord && (
          <div className="space-y-4">
            <div className="flex items-center gap-4 p-4 bg-[#f2f2f2] rounded-[6px]">
              <div className="flex items-center gap-2">
                <User size={16} className="text-[#e60000]" />
                <span className="text-sm font-medium text-[#25282b]">{selectedRecord.patientName}</span>
              </div>
              <div className="flex items-center gap-2">
                <FileText size={16} className="text-[#e60000]" />
                <span className="text-sm text-[#7e7e7e]">{selectedRecord.doctorName}</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-[#e60000]" />
                <span className="text-sm text-[#7e7e7e]">{new Date(selectedRecord.recordDate).toLocaleDateString()}</span>
              </div>
            </div>
            <div>
              <h4 className="text-sm font-bold text-[#25282b] mb-1">Diagnosis</h4>
              <p className="text-sm text-[#7e7e7e] bg-white rounded-[6px] border border-gray-100 p-3">{selectedRecord.diagnosis}</p>
            </div>
            {selectedRecord.prescription && (
              <div>
                <h4 className="text-sm font-bold text-[#25282b] mb-1">Prescription</h4>
                <p className="text-sm text-[#7e7e7e] bg-white rounded-[6px] border border-gray-100 p-3">{selectedRecord.prescription}</p>
              </div>
            )}
            {selectedRecord.notes && (
              <div>
                <h4 className="text-sm font-bold text-[#25282b] mb-1">Notes</h4>
                <p className="text-sm text-[#7e7e7e] bg-white rounded-[6px] border border-gray-100 p-3">{selectedRecord.notes}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
