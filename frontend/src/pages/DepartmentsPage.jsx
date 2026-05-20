import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Plus, Heart, Brain, Baby, Bone, Scan } from 'lucide-react';
import toast from 'react-hot-toast';
import { departmentService } from '../services/departmentService';
import Button from '../components/ui/Button';
import Modal from '../components/ui/Modal';

const iconMap = { Heart, Brain, Baby, Bone, Scan };

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '', description: '', location: '', icon: 'Heart' });

  const fetchData = async () => {
    try {
      const { data } = await departmentService.getAll();
      setDepartments(data);
    } catch (err) {
      toast.error('Failed to load departments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await departmentService.create(form);
      toast.success('Department created');
      setModalOpen(false);
      setForm({ name: '', description: '', location: '', icon: 'Heart' });
      fetchData();
    } catch (err) {
      toast.error('Failed to create department');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-[32px] font-[700] text-[#25282b] leading-[40px]">Departments</h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Hospital departments and specialties</p>
        </div>
        <Button onClick={() => setModalOpen(true)}><Plus size={18} /> Add Department</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {departments.map((dept, i) => {
          const Icon = iconMap[dept.icon] || Heart;
          return (
            <motion.div
              key={dept.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ y: -2 }}
              className="bg-white rounded-[6px] border border-gray-100 p-6 transition-shadow hover:shadow-sm"
            >
              <div className="flex items-start gap-4">
                <div className="p-3 rounded-[6px] bg-[#fff0f0]">
                  <Icon size={28} className="text-[#e60000]" />
                </div>
                <div className="flex-1">
                  <h3 className="text-lg font-bold text-[#25282b]">{dept.name}</h3>
                  <p className="text-sm text-[#7e7e7e] mt-1">{dept.description}</p>
                  <div className="flex items-center gap-3 mt-3 text-xs text-[#7e7e7e]">
                    <span>{dept.location}</span>
                    <span className="w-1 h-1 rounded-full bg-[#bebebe]" />
                    <span className="text-[#e60000] font-medium">{dept.doctorCount} doctor{dept.doctorCount !== 1 ? 's' : ''}</span>
                  </div>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add Department">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Name</label>
            <input className="input-voda" value={form.name} onChange={(e) => setForm({...form, name: e.target.value})} required />
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Description</label>
            <textarea className="input-voda" rows={3} value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Location</label>
            <input className="input-voda" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} />
          </div>
          <div>
            <label className="text-sm text-[#7e7e7e] block mb-1 font-medium">Icon</label>
            <select className="select-voda" value={form.icon} onChange={(e) => setForm({...form, icon: e.target.value})}>
              <option value="Heart">Heart</option>
              <option value="Brain">Brain</option>
              <option value="Baby">Baby</option>
              <option value="Bone">Bone</option>
              <option value="Scan">Scan</option>
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="ghost" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit">Create</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
