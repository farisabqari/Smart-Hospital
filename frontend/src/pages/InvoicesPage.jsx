import { useState, useEffect, useCallback } from 'react';
import { Plus, Receipt, DollarSign, Printer, CheckCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import { invoiceService } from '../services/invoiceService';
import { patientService } from '../services/patientService';
import DataTable from '../components/DataTable';
import StatCard from '../components/StatCard';
import SearchBar from '../components/ui/SearchBar';
import Pagination from '../components/ui/Pagination';
import Modal from '../components/ui/Modal';
import Button from '../components/ui/Button';
import StatusBadge from '../components/ui/StatusBadge';
import Card from '../components/ui/Card';

export default function InvoicesPage() {
  const [data, setData] = useState([]);
  const [patients, setPatients] = useState([]);
  const [stats, setStats] = useState({ totalRevenue: 0, pendingPayments: 0 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState('Id');
  const [descending, setDescending] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [form, setForm] = useState({
    patientId: '', appointmentId: '', consultationFee: '', treatmentFee: '',
    medicineFee: '', additionalCharges: '', paymentMethod: 'Cash'
  });
  const pageSize = 10;

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const { data: res } = await invoiceService.getAll({ page, pageSize, search, sortBy, descending });
      setData(res.items);
      setTotalCount(res.totalCount);
    } catch (err) {
      toast.error('Failed to load invoices');
    } finally {
      setLoading(false);
    }
  }, [page, search, sortBy, descending]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    invoiceService.getStats().then(({ data }) => setStats(data)).catch(() => {});
    patientService.getAll({ page: 1, pageSize: 100 }).then(({ data }) => setPatients(data.items)).catch(() => {});
  }, []);

  const handleSort = (key) => {
    if (sortBy === key) setDescending(!descending);
    else { setSortBy(key); setDescending(true); }
  };

  const totalAmount = [form.consultationFee, form.treatmentFee, form.medicineFee, form.additionalCharges]
    .reduce((sum, v) => sum + (Number(v) || 0), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await invoiceService.create({
        patientId: Number(form.patientId),
        appointmentId: form.appointmentId ? Number(form.appointmentId) : null,
        consultationFee: Number(form.consultationFee) || 0,
        treatmentFee: Number(form.treatmentFee) || 0,
        medicineFee: Number(form.medicineFee) || 0,
        additionalCharges: Number(form.additionalCharges) || 0,
        totalAmount,
        paymentMethod: form.paymentMethod,
      });
      toast.success('Invoice generated');
      setModalOpen(false);
      setForm({ patientId: '', appointmentId: '', consultationFee: '', treatmentFee: '', medicineFee: '', additionalCharges: '', paymentMethod: 'Cash' });
      fetchData();
      invoiceService.getStats().then(({ data: s }) => setStats(s)).catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.error || 'Failed to generate invoice');
    }
  };

  const handleMarkPaid = async (id) => {
    try {
      await invoiceService.updateStatus(id, { status: 'Paid' });
      toast.success('Invoice marked as paid');
      setDetailModalOpen(false);
      fetchData();
      invoiceService.getStats().then(({ data: s }) => setStats(s)).catch(() => {});
    } catch (err) {
      toast.error('Failed to update invoice');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const columns = [
    { key: 'invoiceNumber', label: 'Invoice #', sortable: true },
    { key: 'patientName', label: 'Patient', sortable: true },
    { key: 'totalAmount', label: 'Total', sortable: true, render: (r) => `$${Number(r.totalAmount).toFixed(2)}` },
    { key: 'status', label: 'Status', sortable: true, render: (r) => <StatusBadge status={r.status} /> },
    { key: 'date', label: 'Date', sortable: true, render: (r) => new Date(r.date || r.createdAt).toLocaleDateString() },
    { key: 'paymentMethod', label: 'Payment', render: (r) => r.paymentMethod || '-' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Invoices</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Manage billing and invoices</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> Generate Invoice</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <StatCard title="Total Revenue" value={`$${Number(stats.totalRevenue).toLocaleString()}`} icon={DollarSign} />
        <StatCard title="Pending Payments" value={`$${Number(stats.pendingPayments).toLocaleString()}`} icon={Receipt} />
      </div>

      <Card>
        <SearchBar value={search} onChange={setSearch} placeholder="Search invoices..." className="mb-4" />
        <DataTable columns={columns} data={data} loading={loading} sortBy={sortBy} descending={descending} onSort={handleSort} onRowClick={(row) => { setSelectedInvoice(row); setDetailModalOpen(true); }} />
        <Pagination page={page} totalPages={Math.ceil(totalCount / pageSize)} totalCount={totalCount} onPageChange={setPage} />
      </Card>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Generate Invoice" size="lg">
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
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Appointment ID (optional)</label>
              <input type="number" className="input-voda" value={form.appointmentId} onChange={(e) => setForm({...form, appointmentId: e.target.value})} placeholder="Appointment #" />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Consultation Fee</label>
              <input type="number" step="0.01" className="input-voda" value={form.consultationFee} onChange={(e) => setForm({...form, consultationFee: e.target.value})} placeholder="0.00" />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Treatment Fee</label>
              <input type="number" step="0.01" className="input-voda" value={form.treatmentFee} onChange={(e) => setForm({...form, treatmentFee: e.target.value})} placeholder="0.00" />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Medicine Fee</label>
              <input type="number" step="0.01" className="input-voda" value={form.medicineFee} onChange={(e) => setForm({...form, medicineFee: e.target.value})} placeholder="0.00" />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Additional Charges</label>
              <input type="number" step="0.01" className="input-voda" value={form.additionalCharges} onChange={(e) => setForm({...form, additionalCharges: e.target.value})} placeholder="0.00" />
            </div>
            <div>
              <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Payment Method</label>
              <select className="select-voda" value={form.paymentMethod} onChange={(e) => setForm({...form, paymentMethod: e.target.value})}>
                <option value="Cash">Cash</option>
                <option value="Card">Card</option>
                <option value="Insurance">Insurance</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
            <div className="flex items-end">
              <div className="w-full p-4 rounded-[6px] bg-[#f2f2f2]">
                <p className="text-sm text-[#7e7e7e]">Total</p>
                <p className="text-2xl font-bold text-[#25282b]">${totalAmount.toFixed(2)}</p>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Generate Invoice</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={detailModalOpen} onClose={() => setDetailModalOpen(false)} title={`Invoice #${selectedInvoice?.invoiceNumber || selectedInvoice?.id}`} size="lg">
        {selectedInvoice && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-[#7e7e7e]">Patient</p>
                <p className="text-lg font-bold text-[#25282b]">{selectedInvoice.patientName}</p>
              </div>
              <StatusBadge status={selectedInvoice.status} />
            </div>
            <div className="border-t border-gray-100 pt-4 space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-[#7e7e7e]">Consultation Fee</span>
                <span className="text-[#25282b]">${Number(selectedInvoice.consultationFee || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#7e7e7e]">Treatment Fee</span>
                <span className="text-[#25282b]">${Number(selectedInvoice.treatmentFee || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#7e7e7e]">Medicine Fee</span>
                <span className="text-[#25282b]">${Number(selectedInvoice.medicineFee || 0).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#7e7e7e]">Additional Charges</span>
                <span className="text-[#25282b]">${Number(selectedInvoice.additionalCharges || 0).toFixed(2)}</span>
              </div>
              <div className="border-t border-gray-100 pt-3 flex justify-between text-lg font-bold">
                <span className="text-[#25282b]">Total</span>
                <span className="text-[#e60000]">${Number(selectedInvoice.totalAmount).toFixed(2)}</span>
              </div>
            </div>
            <div className="flex items-center gap-3 text-sm text-[#7e7e7e]">
              <span>Date: {new Date(selectedInvoice.date || selectedInvoice.createdAt).toLocaleDateString()}</span>
              <span className="w-1 h-1 rounded-full bg-[#bebebe]" />
              <span>Payment: {selectedInvoice.paymentMethod || '-'}</span>
            </div>
            <div className="flex justify-end gap-3 pt-2 border-t border-gray-100">
              <Button variant="outline" onClick={handlePrint}><Printer size={16} /> Print</Button>
              {selectedInvoice.status !== 'Paid' && (
                <Button onClick={() => handleMarkPaid(selectedInvoice.id)}><CheckCircle size={16} /> Mark as Paid</Button>
              )}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
