import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, CalendarCheck, Award, Clock } from 'lucide-react';
import { publicService } from '../../services/publicService';

const specImageMap = {
  Cardiology: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?w=600&q=80&fit=crop',
  Neurology: 'https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?w=600&q=80&fit=crop',
  Pediatrics: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=600&q=80&fit=crop',
  Dermatology: 'https://images.unsplash.com/photo-1614608682850-e0d6ed316d47?w=600&q=80&fit=crop',
  Orthopedics: 'https://images.unsplash.com/photo-1582750433449-648ed127bb54?w=600&q=80&fit=crop',
  Radiology: 'https://images.unsplash.com/photo-1622253692010-333f2da2031d?w=600&q=80&fit=crop',
  'Internal Medicine': 'https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?w=600&q=80&fit=crop',
  Ophthalmology: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=600&q=80&fit=crop',
  ENT: 'https://images.unsplash.com/photo-1537368910025-700350fe46c7?w=600&q=80&fit=crop',
  'Emergency Medicine': 'https://images.unsplash.com/photo-1587745416684-47953f16fdd1?w=600&q=80&fit=crop',
  Emergency: 'https://images.unsplash.com/photo-1587745416684-47953f16fdd1?w=600&q=80&fit=crop',
};
const allImages = Object.values(specImageMap).filter((v, i, a) => a.indexOf(v) === i);

const specializations = [
  'All Specialties', 'Cardiology', 'Neurology', 'Pediatrics',
  'Orthopedics', 'Dermatology', 'Radiology', 'Internal Medicine',
  'Ophthalmology', 'ENT', 'Emergency Medicine',
];

const fallbackIndex = {};
let fbCounter = 0;
specializations.filter(s => s !== 'All Specialties').forEach(s => {
  if (!specImageMap[s]) {
    fallbackIndex[s] = allImages[fbCounter % allImages.length];
    fbCounter++;
  }
});

function DoctorCard({ doctor, index }) {
  const imgSrc = specImageMap[doctor.specialization] || fallbackIndex[doctor.specialization] || allImages[index % allImages.length];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4 }}
      className="bg-white rounded-[6px] border border-gray-100 shadow-lg shadow-black/5 overflow-hidden group"
    >
      <div className="aspect-[4/3] bg-[#25282b] relative overflow-hidden">
        <img src={imgSrc} alt={`Dr. ${doctor.firstName} ${doctor.lastName}`}
          className="w-full h-full object-cover opacity-75 group-hover:opacity-90 transition-opacity"
          loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#25282b]/70 to-transparent" />
        <div className="absolute bottom-3 left-4">
          <p className="text-primary-400 text-sm font-medium uppercase tracking-wider">{doctor.specialization}</p>
        </div>
        <div className="absolute top-3 right-3 px-3 py-1 bg-green-500/20 border border-green-500/30 rounded-[60px] backdrop-blur-sm">
          <span className="text-green-400 text-xs font-bold uppercase">{doctor.isAvailable ? 'Available' : 'Unavailable'}</span>
        </div>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-bold text-[#25282b]">Dr. {doctor.firstName} {doctor.lastName}</h3>
        <p className="text-sm text-primary-500 font-medium mt-1">{doctor.departmentName}</p>
        <div className="flex items-center gap-4 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><Award size={14} /> {doctor.experience}</span>
          <span className="flex items-center gap-1"><Clock size={14} /> {doctor.schedule}</span>
        </div>
        <div className="flex items-center gap-2 mt-4 pt-4 border-t border-gray-100">
          <a href={`tel:${doctor.phone}`} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[#f2f2f2] text-[#25282b] text-sm font-medium rounded-[60px] hover:bg-gray-200 transition-colors">
            <Phone size={14} /> Call
          </a>
          <a href={`mailto:${doctor.email}`} className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 bg-[#f2f2f2] text-[#25282b] text-sm font-medium rounded-[60px] hover:bg-gray-200 transition-colors">
            <Mail size={14} /> Email
          </a>
        </div>
      </div>
    </motion.div>
  );
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeSpec, setActiveSpec] = useState('All Specialties');

  useEffect(() => {
    setLoading(true);
    const params = activeSpec !== 'All Specialties' ? { specialization: activeSpec } : {};
    publicService.getDoctors(params)
      .then(({ data }) => setDoctors(data.data))
      .catch(() => setDoctors([]))
      .finally(() => setLoading(false));
  }, [activeSpec]);

  const grouped = {};
  doctors.forEach((d) => {
    if (!grouped[d.specialization]) grouped[d.specialization] = [];
    grouped[d.specialization].push(d);
  });

  return (
    <div className="pt-16">
      <section className="py-16 lg:py-24 bg-[#25282b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-5xl lg:text-6xl font-bold text-white uppercase tracking-tight mb-4">Our Medical Team</h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Meet our team of highly skilled medical professionals dedicated to your health.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-12 lg:py-16 bg-[#f2f2f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap gap-2 mb-10 justify-center">
            {specializations.map((spec) => (
              <button
                key={spec}
                onClick={() => setActiveSpec(spec)}
                className={`px-6 py-2 rounded-[60px] text-sm font-medium transition-all duration-200 ${
                  activeSpec === spec
                    ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/25'
                    : 'bg-white text-gray-600 hover:bg-gray-100 shadow-sm'
                }`}
              >
                {spec}
              </button>
            ))}
          </div>

          {loading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="bg-white rounded-[6px] border border-gray-100 overflow-hidden animate-pulse">
                  <div className="aspect-[4/3] bg-gray-200" />
                  <div className="p-5 space-y-3"><div className="h-5 bg-gray-200 rounded w-3/4" /><div className="h-4 bg-gray-200 rounded w-1/2" /><div className="h-3 bg-gray-200 rounded w-full" /></div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-12">
              {Object.entries(grouped).map(([spec, docs]) => (
                <div key={spec}>
                  <h2 className="text-2xl font-bold text-[#25282b] mb-6 flex items-center gap-3 uppercase tracking-tight">
                    <span className="w-1 h-6 bg-primary-500 rounded-full" />
                    {spec}
                    <span className="text-sm font-normal text-gray-400">({docs.length} doctors)</span>
                  </h2>
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {docs.map((doctor, i) => <DoctorCard key={doctor.id} doctor={doctor} index={i} />)}
                  </div>
                </div>
              ))}
              {doctors.length === 0 && <p className="text-center text-gray-500 py-12">No doctors found for this specialty.</p>}
            </div>
          )}
        </div>
      </section>

      <section className="py-16 bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}>
            <h2 className="text-4xl font-bold text-white uppercase tracking-tight mb-4">Need a Consultation?</h2>
            <p className="text-white/80 mb-8 max-w-xl mx-auto">Book an appointment with any of our specialists.</p>
            <a href="/appointment"
              className="inline-flex items-center gap-2 rounded-[60px] bg-white text-primary-500 px-8 py-3.5 font-medium hover:bg-white/90 transition-all duration-200 shadow-xl">
              <CalendarCheck size={20} /> BOOK APPOINTMENT
            </a>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
