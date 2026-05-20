import { motion } from 'framer-motion';
import { Heart, Brain, Baby, Bone, Scan, Ambulance, Stethoscope, Microscope, Pill, Activity, Eye, Ear, ArrowRight, CalendarCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6 },
};

const services = [
  { icon: Heart, title: 'Cardiology', desc: 'Comprehensive heart care including diagnostics, treatment, and surgery for all cardiac conditions.', img: 'https://images.unsplash.com/photo-1628595351029-b2f175b2e4f8?w=800&q=80&fit=crop', highlights: ['ECG & Echo', 'Angioplasty', 'Heart Surgery', 'Cardiac Rehab'] },
  { icon: Brain, title: 'Neurology', desc: 'Expert diagnosis and treatment of brain, spinal cord, and nervous system disorders.', img: 'https://images.unsplash.com/photo-1559757175-0ebf892cf634?w=800&q=80&fit=crop', highlights: ['Brain Surgery', 'Stroke Care', 'EEG', 'Pain Management'] },
  { icon: Baby, title: 'Pediatrics', desc: 'Complete medical care for infants, children, and adolescents in a child-friendly environment.', img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=800&q=80&fit=crop', highlights: ['Well-child visits', 'Vaccinations', 'Growth Monitoring', 'Pediatric ICU'] },
  { icon: Bone, title: 'Orthopedics', desc: 'Treatment of musculoskeletal conditions including joint replacements and sports injuries.', img: 'https://images.unsplash.com/photo-1591711340365-c4a6addd0c51?w=800&q=80&fit=crop', highlights: ['Joint Replacement', 'Sports Medicine', 'Spine Surgery', 'Fracture Care'] },
  { icon: Scan, title: 'Radiology & Imaging', desc: 'Advanced diagnostic imaging services using state-of-the-art equipment.', img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80&fit=crop', highlights: ['MRI & CT Scan', 'X-Ray', 'Ultrasound', 'Mammography'] },
  { icon: Ambulance, title: 'Emergency Care', desc: '24/7 emergency medical services with rapid response teams and fully equipped trauma center.', img: 'https://images.unsplash.com/photo-1587745416684-47953f16fdd1?w=800&q=80&fit=crop', highlights: ['Trauma Care', 'Critical Care', 'Ambulance Service', 'ER'] },
  { icon: Stethoscope, title: 'General Medicine', desc: 'Comprehensive primary care services for routine check-ups and management of chronic conditions.', img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80&fit=crop', highlights: ['Health Checkups', 'Chronic Disease', 'Preventive Care', 'Consultations'] },
  { icon: Microscope, title: 'Laboratory Services', desc: 'Full-service diagnostic laboratory with rapid turnaround times and accurate results.', img: 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=800&q=80&fit=crop', highlights: ['Blood Tests', 'Pathology', 'Microbiology', 'Genetic Testing'] },
  { icon: Eye, title: 'Ophthalmology', desc: 'Complete eye care from routine exams to advanced surgical procedures.', img: 'https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?w=800&q=80&fit=crop', highlights: ['Cataract Surgery', 'Glaucoma Care', 'Vision Tests', 'Retina Care'] },
  { icon: Ear, title: 'ENT Services', desc: 'Diagnosis and treatment of ear, nose, and throat conditions for all age groups.', img: 'https://images.unsplash.com/photo-1666214280557-f1b5022eb634?w=800&q=80&fit=crop', highlights: ['Hearing Tests', 'Sinus Surgery', 'Tonsillectomy', 'Allergy Care'] },
  { icon: Pill, title: 'Pharmacy', desc: 'In-house pharmacy providing prescribed medications with expert pharmaceutical counseling.', img: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=800&q=80&fit=crop', highlights: ['Prescriptions', 'Clinical Pharmacy', 'Medication Review', 'Health Products'] },
  { icon: Activity, title: 'Rehabilitation', desc: 'Comprehensive rehabilitation services to help patients recover and regain independence.', img: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&q=80&fit=crop', highlights: ['Physical Therapy', 'Occupational Therapy', 'Speech Therapy', 'Recovery Programs'] },
];

export default function ServicesPage() {
  return (
    <div className="pt-16">
      <section className="py-16 lg:py-24 bg-[#25282b] relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1920&q=80&fit=crop" alt="Medical services"
          className="absolute inset-0 w-full h-full object-cover opacity-15"
          loading="lazy" />
        <div className="absolute inset-0 bg-[#25282b]/70" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-5xl lg:text-6xl font-bold text-white uppercase tracking-tight mb-4">Our Medical Services</h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Comprehensive healthcare services delivered by expert medical professionals using advanced technology.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#f2f2f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((service, i) => (
              <motion.div
                key={service.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 12) * 0.05 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-[6px] overflow-hidden shadow-lg shadow-black/5 group"
              >
                <div className="h-32 bg-[#25282b] relative overflow-hidden">
                  <img src={service.img} alt={service.title}
                    className="w-full h-full object-cover opacity-30 group-hover:opacity-45 transition-opacity"
                    loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#25282b]/80 to-transparent" />
                  <div className="absolute bottom-3 left-4 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-[6px] bg-primary-500/20 backdrop-blur-sm flex items-center justify-center">
                      <service.icon size={18} className="text-primary-400" />
                    </div>
                    <h3 className="text-lg font-bold text-white">{service.title}</h3>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-gray-500 text-sm leading-relaxed mb-3">{service.desc}</p>
                  <div className="flex flex-wrap gap-2">
                    {service.highlights.map((h) => (
                      <span key={h} className="px-3 py-1 bg-primary-50 text-primary-600 text-xs font-medium rounded-[60px]">
                        {h}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div {...fadeUp}>
            <h2 className="text-4xl lg:text-5xl font-bold text-white uppercase tracking-tight mb-4">Need a Specific Service?</h2>
            <p className="text-white/80 max-w-2xl mx-auto mb-8">
              Contact us for more information about our medical services or to schedule a consultation.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/appointment" className="inline-flex items-center gap-2 rounded-[60px] bg-white text-primary-500 px-8 py-3.5 font-medium hover:bg-white/90 transition-all shadow-xl">
                <CalendarCheck size={20} /> BOOK APPOINTMENT
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-2 rounded-[60px] border-2 border-white text-white px-8 py-3.5 font-medium hover:bg-white/10 transition-all">
                CONTACT US <ArrowRight size={18} />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
