import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Phone, CalendarCheck, MapPin, Clock, Heart, Stethoscope, Award, Activity, Users, Ambulance } from 'lucide-react';

const stats = [
  { label: 'Patients Treated', value: '50,000+', icon: Users },
  { label: 'Expert Doctors', value: '150+', icon: Stethoscope },
  { label: 'Years Experience', value: '25+', icon: Award },
  { label: '24/7 Emergency', value: 'Always', icon: Activity },
];

const departments = [
  { name: 'Cardiology', desc: 'Heart and cardiovascular system diagnosis and treatment', icon: Heart, img: 'https://images.unsplash.com/photo-1628595351029-b2f175b2e4f8?w=800&q=80&fit=crop' },
  { name: 'Neurology', desc: 'Brain, spinal cord and nervous system disorders', icon: '🧠', img: 'https://images.unsplash.com/photo-1559757175-0ebf892cf634?w=800&q=80&fit=crop' },
  { name: 'Pediatrics', desc: 'Medical care for infants, children and adolescents', icon: '👶', img: 'https://images.unsplash.com/photo-1594824476967-48c8b964273f?w=800&q=80&fit=crop' },
  { name: 'Orthopedics', desc: 'Musculoskeletal system and spine conditions', icon: '🦴', img: 'https://images.unsplash.com/photo-1591711340365-c4a6addd0c51?w=800&q=80&fit=crop' },
  { name: 'Radiology', desc: 'Medical imaging and diagnostic radiology', icon: '🔬', img: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=800&q=80&fit=crop' },
  { name: 'Emergency', desc: '24/7 emergency medical services and trauma care', icon: Ambulance, img: 'https://images.unsplash.com/photo-1587745416684-47953f16fdd1?w=800&q=80&fit=crop' },
];

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6 },
};

export default function HomePage() {
  return (
    <div>
      {/* Hero Band - Vodafone style dark band with bold display */}
      <section className="min-h-[90vh] flex items-center bg-[#25282b] overflow-hidden relative">
        <img src="https://images.unsplash.com/photo-1551076805-e1869033e2a6?w=1920&q=80&fit=crop" alt="SmartHospital facility"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
          loading="lazy" />
        <div className="absolute inset-0 bg-gradient-to-br from-[#25282b]/90 via-[#2f3236]/80 to-[#1f2124]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(230,0,0,0.12),transparent_50%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_left,_rgba(230,0,0,0.08),transparent_50%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-32 w-full">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8 }}>
              <div className="inline-flex items-center gap-2 px-5 py-2 bg-primary-500/10 border border-primary-500/20 rounded-[60px] text-primary-400 text-sm font-medium mb-8">
                <span className="w-2 h-2 rounded-full bg-primary-400 animate-pulse" />
                TRUSTED HEALTHCARE SINCE 2000
              </div>
              <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-none tracking-tight mb-6 uppercase">
                YOUR HEALTH
                <br />
                <span className="text-primary-400">OUR PRIORITY</span>
              </h1>
              <p className="text-lg text-gray-400 leading-relaxed max-w-xl mb-8">
                SmartHospital provides world-class healthcare services with cutting-edge medical technology, 
                experienced specialists, and compassionate care tailored to your needs.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link
                  to="/appointment"
                  className="inline-flex items-center gap-2 rounded-[60px] bg-primary-500 text-white px-8 py-3.5 font-medium hover:bg-primary-600 transition-all duration-200 shadow-lg shadow-primary-500/30"
                >
                  BOOK APPOINTMENT <ArrowRight size={18} />
                </Link>
                <a
                  href="tel:+15551234567"
                  className="inline-flex items-center gap-2 rounded-[60px] border-2 border-white/20 text-white px-8 py-3.5 font-medium hover:bg-white/10 transition-all duration-200"
                >
                  <Phone size={18} /> CALL EMERGENCY
                </a>
              </div>
              <div className="flex items-center gap-6 mt-8 pt-8 border-t border-white/10">
                <div className="flex -space-x-2">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-10 h-10 rounded-full border-2 border-[#25282b] bg-primary-500/20 flex items-center justify-center text-xs text-primary-400 font-bold">
                      {['SC', 'JW', 'ER', 'MP'][i - 1]}
                    </div>
                  ))}
                </div>
                <p className="text-sm text-gray-500">
                  <span className="text-white font-semibold">150+</span> Expert Doctors
                </p>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="hidden lg:block"
            >
              <div className="relative">
                <div className="w-full aspect-square max-w-lg mx-auto rounded-[6px] bg-gradient-to-br from-primary-400/15 to-primary-600/5 border border-white/5 p-1">
                  <div className="w-full h-full rounded-[6px] bg-gradient-to-br from-[#2f3236] to-[#25282b] flex items-center justify-center overflow-hidden">
                    <div className="text-center p-8">
                      <Heart size={80} className="text-primary-400 mx-auto mb-4" />
                      <p className="text-white text-3xl font-bold uppercase tracking-tight">SmartHospital</p>
                      <p className="text-gray-500 mt-2 uppercase text-sm tracking-wider">Excellence in Healthcare</p>
                    </div>
                  </div>
                </div>
                <div className="absolute -bottom-4 -left-4 w-24 h-24 bg-primary-500/20 rounded-[6px] border border-primary-500/30 flex items-center justify-center backdrop-blur-sm">
                  <Award size={40} className="text-primary-400" />
                </div>
                <div className="absolute -top-4 -right-4 w-32 h-20 bg-green-500/20 rounded-[6px] border border-green-500/30 flex items-center justify-center backdrop-blur-sm">
                  <div className="text-center">
                    <p className="text-green-400 text-lg font-bold">25+</p>
                    <p className="text-green-300 text-xs uppercase tracking-wider">Years</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Band - white canvas */}
      <section className="relative -mt-16 z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {stats.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="bg-white rounded-[6px] p-6 shadow-xl shadow-black/5 text-center"
            >
              <stat.icon size={28} className="text-primary-500 mx-auto mb-3" />
              <p className="text-3xl font-bold text-[#25282b]">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* About - content band light */}
      <section className="py-20 lg:py-28">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeUp}>
              <div className="aspect-square max-w-lg mx-auto rounded-[6px] bg-[#f2f2f2] overflow-hidden">
                <img src="https://images.unsplash.com/photo-1587351021759-3772687fe598?w=800&q=80&fit=crop" alt="Modern hospital building"
                  className="w-full h-full object-cover"
                  loading="lazy" />
              </div>
            </motion.div>
            <motion.div {...fadeUp}>
              <span className="text-primary-500 font-bold text-xs uppercase tracking-widest">About Us</span>
              <h2 className="text-4xl lg:text-5xl font-bold text-[#25282b] mt-4 mb-6 uppercase tracking-tight">
                World-Class Healthcare Services
              </h2>
              <p className="text-gray-500 leading-relaxed mb-8">
                SmartHospital is a leading healthcare institution dedicated to providing exceptional medical 
                services. With a team of highly skilled doctors, modern equipment, and patient-centered approach, 
                we ensure the best possible care for every patient.
              </p>
              <div className="grid grid-cols-2 gap-4 mb-8">
                {[
                  { label: 'Vision', value: 'Global healthcare leader' },
                  { label: 'Mission', value: 'Compassionate, accessible care' },
                  { label: 'Patients', value: '50,000+ happy patients' },
                  { label: 'Accreditation', value: 'JCI Accredited' },
                ].map((item) => (
                  <div key={item.label} className="p-4 bg-[#f2f2f2] rounded-[6px]">
                    <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">{item.label}</p>
                    <p className="text-sm font-semibold text-[#25282b] mt-1">{item.value}</p>
                  </div>
                ))}
              </div>
              <Link to="/about" className="inline-flex items-center gap-2 rounded-[60px] border-2 border-[#25282b] text-[#25282b] px-6 py-2.5 text-sm font-medium hover:bg-[#25282b] hover:text-white transition-all duration-200">
                LEARN MORE <ArrowRight size={16} />
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Departments - soft canvas band */}
      <section className="py-20 lg:py-28 bg-[#f2f2f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-12">
            <span className="text-primary-500 font-bold text-xs uppercase tracking-widest">Our Departments</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-[#25282b] mt-4 mb-4 uppercase tracking-tight">
              Medical Specialties
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Our hospital houses multiple specialized departments staffed by expert medical professionals
              using cutting-edge technology.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {departments.map((dept, i) => (
              <motion.div
                key={dept.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-[6px] overflow-hidden shadow-lg shadow-black/5 hover:shadow-xl transition-all duration-300 group"
              >
                <div className="h-36 bg-[#25282b] relative overflow-hidden">
                  <img src={dept.img} alt={dept.name}
                    className="w-full h-full object-cover opacity-40 group-hover:opacity-55 transition-opacity"
                    loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#25282b]/80 to-transparent" />
                  <div className="absolute bottom-3 left-4">
                    <div className="w-10 h-10 rounded-[6px] bg-primary-500/20 backdrop-blur-sm flex items-center justify-center mb-2">
                      {typeof dept.icon === 'string' ? (
                        <span className="text-xl">{dept.icon}</span>
                      ) : (
                        <dept.icon size={20} className="text-primary-400" />
                      )}
                    </div>
                    <h3 className="text-lg font-bold text-white">{dept.name}</h3>
                  </div>
                </div>
                <div className="p-4">
                  <p className="text-gray-500 text-sm leading-relaxed">{dept.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA - Red hero band */}
      <section className="py-20 lg:py-28 bg-primary-500 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_rgba(255,255,255,0.1),transparent_70%)]" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div {...fadeUp}>
            <h2 className="text-4xl lg:text-5xl font-bold text-white uppercase tracking-tight mb-4">
              Schedule Your Appointment
            </h2>
            <p className="text-white/80 max-w-2xl mx-auto mb-8 text-lg">
              Take the first step towards better health. Our team is ready to provide you with 
              the highest quality medical care.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/appointment"
                className="inline-flex items-center gap-2 rounded-[60px] bg-white text-primary-500 px-8 py-3.5 font-medium hover:bg-white/90 transition-all duration-200 shadow-xl"
              >
                <CalendarCheck size={20} /> BOOK APPOINTMENT
              </Link>
              <a
                href="tel:+15551234567"
                className="inline-flex items-center gap-2 rounded-[60px] border-2 border-white text-white px-8 py-3.5 font-medium hover:bg-white/10 transition-all duration-200"
              >
                <Phone size={20} /> CALL US
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Contact Info Bar */}
      <section className="py-10 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { icon: Phone, label: 'Emergency', value: '+1 (555) 123-4567', sub: 'Available 24/7' },
              { icon: MapPin, label: 'Location', value: '123 Healthcare Ave', sub: 'New York, NY 10001' },
              { icon: Clock, label: 'Working Hours', value: 'Mon - Fri: 8AM - 8PM', sub: 'Weekend: 9AM - 5PM' },
            ].map((item, i) => (
              <motion.div
                key={item.label}
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="flex items-center gap-4"
              >
                <div className="w-12 h-12 rounded-[6px] bg-primary-50 flex items-center justify-center shrink-0">
                  <item.icon size={24} className="text-primary-500" />
                </div>
                <div>
                  <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">{item.label}</p>
                  <p className="text-sm font-semibold text-[#25282b]">{item.value}</p>
                  <p className="text-xs text-gray-400">{item.sub}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
