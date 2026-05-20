import { useState, useEffect, useCallback, useRef } from 'react';
import { Plus, Printer } from 'lucide-react';
import toast from 'react-hot-toast';
import { prescriptionService } from '../services/prescriptionService';
import { patientService } from '../services/patientService';
import { doctorService } from '../services/doctorService';
import { appointmentService } from '../services/appointmentService';
import DataTable from '../components/DataTable';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';

const initialForm = {
  patientId: '',
  appointmentId: '',
  medicineName: '',
  dosage: '',
  frequency: '',
  duration: '',
  instructions: '',
  prescriptionDate: new Date().toISOString().split('T')[0],
};

export default function PrescriptionsPage() {
  const [data, setData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [appointments, setAppointments] = useState([]);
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
  const printRef = useRef(null);
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await prescriptionService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load prescriptions');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
    doctorService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setDoctors(data.items)).catch(() => {});
    appointmentService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setAppointments(data.items)).catch(() => {});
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
      await prescriptionService.create({
        ...form,
        patientId: Number(form.patientId),
        appointmentId: form.appointmentId ? Number(form.appointmentId) : null,
        prescriptionDate: new Date(form.prescriptionDate),
      });
      toast.success('Prescription created');
      setModalOpen(false);
      setForm(initialForm);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to create prescription');
    }
  };

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    const record = selectedRecord;
    const patientName = record.patientName || `${record.patient?.firstName || ''} ${record.patient?.lastName || ''}`;
    const doctorName = record.doctorName || `${record.doctor?.firstName || ''} ${record.doctor?.lastName || ''}`;

    printWindow.document.write(`
      <html>
      <head>
        <title>Prescription</title>
        <style>
          @page { margin: 20mm; }
          body { font-family: 'Inter', Arial, sans-serif; color: #25282b; line-height: 1.6; }
          .header { text-align: center; border-bottom: 2px solid #e60000; padding-bottom: 16px; margin-bottom: 24px; }
          .header h1 { color: #e60000; font-size: 28px; margin: 0; text-transform: uppercase; letter-spacing: 2px; }
          .header p { color: #7e7e7e; margin: 4px 0 0; font-size: 13px; }
          .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px 32px; margin-bottom: 24px; padding-bottom: 16px; border-bottom: 1px solid #e5e5e5; }
          .info-grid .label { color: #7e7e7e; font-size: 11px; text-transform: uppercase; letter-spacing: 1px; font-weight: 600; }
          .info-grid .value { color: #25282b; font-size: 15px; margin-top: 2px; }
          .rx-box { border: 2px solid #25282b; border-radius: 6px; padding: 20px; margin-bottom: 24px; }
          .rx-box h2 { margin: 0 0 16px; font-size: 18px; text-transform: uppercase; color: #25282b; }
          .rx-detail { margin-bottom: 8px; }
          .rx-detail .lbl { font-size: 11px; text-transform: uppercase; color: #7e7e7e; letter-spacing: 1px; font-weight: 600; }
          .rx-detail .val { font-size: 16px; color: #25282b; font-weight: 500; }
          .footer { text-align: center; color: #bebebe; font-size: 11px; margin-top: 32px; padding-top: 16px; border-top: 1px solid #e5e5e5; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>SmartHospital</h1>
          <p>Prescription</p>
        </div>
        <div class="info-grid">
          <div>
            <div class="label">Patient</div>
            <div class="value">${patientName}</div>
          </div>
          <div>
            <div class="label">Prescription Date</div>
            <div class="value">${record.prescriptionDate ? new Date(record.prescriptionDate).toLocaleDateString() : '-'}</div>
          </div>
          <div>
            <div class="label">Doctor</div>
            <div class="value">Dr. ${doctorName}</div>
          </div>
          <div>
            <div class="label">Duration</div>
            <div class="value">${record.duration || '-'}</div>
          </div>
        </div>
        <div class="rx-box">
          <h2>Rx</h2>
          <div class="rx-detail">
            <div class="lbl">Medicine</div>
            <div class="val">${record.medicineName || '-'}</div>
          </div>
          <div class="rx-detail">
            <div class="lbl">Dosage</div>
            <div class="val">${record.dosage || '-'}</div>
          </div>
          <div class="rx-detail">
            <div class="lbl">Frequency</div>
            <div class="val">${record.frequency || '-'}</div>
          </div>
          ${record.instructions ? `<div class="rx-detail"><div class="lbl">Instructions</div><div class="val">${record.instructions}</div></div>` : ''}
        </div>
        <div class="footer">
          This is a computer-generated prescription. Signature not required.
        </div>
        <script>window.print(); window.close();</script>
      </body>
      </html>
    `);
    printWindow.document.close();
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
    {
      key: 'doctorName', label: 'Doctor', sortable: true,
      render: (r) => `Dr. ${r.doctorName || `${r.doctor?.firstName || ''} ${r.doctor?.lastName || ''}`}`,
    },
    { key: 'medicineName', label: 'Medicine', sortable: true },
    { key: 'dosage', label: 'Dosage', render: (r) => r.dosage || '-' },
    { key: 'frequency', label: 'Frequency', render: (r) => r.frequency || '-' },
    {
      key: 'prescriptionDate', label: 'Date', sortable: true,
      render: (r) => r.prescriptionDate ? new Date(r.prescriptionDate).toLocaleDateString() : '-',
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
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Prescriptions</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Manage patient prescriptions</p>
        </div>
        <Button onClick={openCreate}><Plus size={18} /> New Prescription</Button>
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search prescriptions..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} onRowClick={openDetail} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="New Prescription" size="lg">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-[#7e7e7e] mb-1 block font-medium">Patient</label>
              <select className="select-voda" value={form.patientId} onChange={(e) => setForm({...form, patientId: e.target.value})} required>
                <option value="">Select patient</option>
                {patients.map(p => <option key={p.id} value={p.id}>{p.firstName} {p.lastName}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] mb-1 block font-medium">Appointment (optional)</label>
              <select className="select-voda" value={form.appointmentId} onChange={(e) => setForm({...form, appointmentId: e.target.value})}>
                <option value="">Select appointment</option>
                {appointments.map(a => (
                  <option key={a.id} value={a.id}>
                    #{a.id} - {a.patientName || `Patient #${a.patientId}`} ({a.appointmentDate ? new Date(a.appointmentDate).toLocaleDateString() : ''})
                  </option>
                ))}
              </select>
            </div>
            <FormField label="Medicine Name" value={form.medicineName} onChange={(e) => setForm({...form, medicineName: e.target.value})} required placeholder="e.g. Amoxicillin" />
            <FormField label="Dosage" value={form.dosage} onChange={(e) => setForm({...form, dosage: e.target.value})} required placeholder="e.g. 500mg" />
            <FormField label="Frequency" value={form.frequency} onChange={(e) => setForm({...form, frequency: e.target.value})} required placeholder="e.g. 3 times daily" />
            <FormField label="Duration" value={form.duration} onChange={(e) => setForm({...form, duration: e.target.value})} placeholder="e.g. 7 days" />
            <FormField label="Instructions" value={form.instructions} onChange={(e) => setForm({...form, instructions: e.target.value})} placeholder="e.g. Take after meals" />
            <FormField label="Prescription Date" type="date" value={form.prescriptionDate} onChange={(e) => setForm({...form, prescriptionDate: e.target.value})} required />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create Prescription</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={detailModalOpen} onClose={() => setDetailModalOpen(false)} title="Prescription Details" size="lg">
        {selectedRecord && (
          <div className="space-y-6">
            <div ref={printRef} className="space-y-6">
              <div className="grid grid-cols-2 gap-6">
                <DetailRow label="Patient" value={selectedRecord.patientName || `${selectedRecord.patient?.firstName || ''} ${selectedRecord.patient?.lastName || ''}`} />
                <DetailRow label="Prescription Date" value={selectedRecord.prescriptionDate ? new Date(selectedRecord.prescriptionDate).toLocaleDateString() : '-'} />
                <DetailRow label="Doctor" value={`Dr. ${selectedRecord.doctorName || `${selectedRecord.doctor?.firstName || ''} ${selectedRecord.doctor?.lastName || ''}`}`} />
                <DetailRow label="Appointment" value={selectedRecord.appointmentId ? `#${selectedRecord.appointmentId}` : '-'} />
              </div>
              <div className="border border-[#25282b] rounded-[6px] p-5 space-y-4">
                <h3 className="text-lg font-bold text-[#25282b] uppercase tracking-tight">Rx</h3>
                <div className="grid grid-cols-2 gap-4">
                  <DetailRow label="Medicine" value={selectedRecord.medicineName} />
                  <DetailRow label="Dosage" value={selectedRecord.dosage} />
                  <DetailRow label="Frequency" value={selectedRecord.frequency} />
                  <DetailRow label="Duration" value={selectedRecord.duration} />
                  <div className="col-span-2">
                    <DetailRow label="Instructions" value={selectedRecord.instructions} />
                  </div>
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={handlePrint}><Printer size={16} /> Print</Button>
              <Button variant="ghost" onClick={() => setDetailModalOpen(false)}>Close</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
