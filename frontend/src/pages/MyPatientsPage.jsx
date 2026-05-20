import { useState, useEffect, useCallback } from 'react';
import { FileText, Mail, Phone, Calendar as CalendarIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import { patientService } from '../services/patientService';
import useAuthStore from '../store/useAuthStore';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import StatusBadge from '../components/ui/StatusBadge';
import { CardSkeleton } from '../components/ui/Skeleton';

export default function MyPatientsPage() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const { user } = useAuthStore();
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await patientService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch {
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

  const columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'firstName', label: 'Name', sortable: true, render: (r) => `${r.firstName} ${r.lastName}` },
    { key: 'email', label: 'Email', sortable: true },
    { key: 'phone', label: 'Phone' },
    { key: 'dateOfBirth', label: 'DOB', sortable: true, render: (r) => r.dateOfBirth ? new Date(r.dateOfBirth).toLocaleDateString() : '—' },
    { key: 'gender', label: 'Gender' },
    { key: 'bloodGroup', label: 'Blood Group' },
  ];

  if (loading && data.length === 0) return (
    <div className="space-y-4">
      <CardSkeleton />
      <CardSkeleton />
    </div>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">My Patients</h1>
        <p className="text-[#7e7e7e] text-sm mt-1">View and manage your patients</p>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search patients..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort}
          onRowClick={(row) => setSelectedPatient(row)} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={!!selectedPatient} onClose={() => setSelectedPatient(null)} title="Patient Details" size="lg">
        {selectedPatient && (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-full bg-[#fff0f0] flex items-center justify-center text-[#e60000] text-2xl font-bold">
                {selectedPatient.firstName?.charAt(0)}{selectedPatient.lastName?.charAt(0)}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold text-[#25282b]">{selectedPatient.firstName} {selectedPatient.lastName}</h3>
                <div className="flex items-center gap-4 mt-1 text-sm text-[#7e7e7e]">
                  <span className="flex items-center gap-1"><Mail size={14} /> {selectedPatient.email}</span>
                  <span className="flex items-center gap-1"><Phone size={14} /> {selectedPatient.phone}</span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 p-4 bg-[#f2f2f2] rounded-[6px]">
              <div>
                <p className="text-xs text-[#7e7e7e]">Gender</p>
                <p className="text-sm font-medium text-[#25282b]">{selectedPatient.gender || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e]">Blood Group</p>
                <p className="text-sm font-medium text-[#25282b]">{selectedPatient.bloodGroup || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e]">DOB</p>
                <p className="text-sm font-medium text-[#25282b]">{selectedPatient.dateOfBirth ? new Date(selectedPatient.dateOfBirth).toLocaleDateString() : '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e]">Address</p>
                <p className="text-sm text-[#25282b]">{selectedPatient.address || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e]">Emergency Contact</p>
                <p className="text-sm text-[#25282b]">{selectedPatient.emergencyContact || '—'}</p>
              </div>
              <div>
                <p className="text-xs text-[#7e7e7e]">Registered</p>
                <p className="text-sm text-[#25282b]">{selectedPatient.createdAt ? new Date(selectedPatient.createdAt).toLocaleDateString() : '—'}</p>
              </div>
            </div>

            {selectedPatient.medicalHistory && (
              <div>
                <h4 className="text-sm font-bold text-[#25282b] mb-2 flex items-center gap-2">
                  <FileText size={16} className="text-[#e60000]" /> Medical History
                </h4>
                <p className="text-sm text-[#7e7e7e] bg-white rounded-[6px] border border-gray-100 p-3">{selectedPatient.medicalHistory}</p>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
