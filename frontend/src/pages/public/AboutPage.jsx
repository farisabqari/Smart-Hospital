import { motion } from 'framer-motion';
import { Heart, Shield, Users, Award, Target, Eye, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6 },
};

const values = [
  { icon: Heart, title: 'Compassionate Care', desc: 'Every patient receives personalized attention and empathetic treatment.' },
  { icon: Shield, title: 'Safety First', desc: 'Stringent safety protocols and infection control measures in place.' },
  { icon: Users, title: 'Patient-Centered', desc: 'Your health journey is guided by your needs and preferences.' },
  { icon: Award, title: 'Excellence', desc: 'Continuous improvement and adherence to highest medical standards.' },
];

export default function AboutPage() {
  return (
    <div className="pt-16">
      <section className="py-16 lg:py-24 bg-[#25282b] relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1551076805-e1869033e2a6?w=1920&q=80&fit=crop" alt="Hospital building"
          className="absolute inset-0 w-full h-full object-cover opacity-20"
          loading="lazy" />
        <div className="absolute inset-0 bg-[#25282b]/60" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <h1 className="text-5xl lg:text-6xl font-bold text-white uppercase tracking-tight mb-4">About SmartHospital</h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Learn about our mission, vision, and commitment to providing exceptional healthcare services to our community.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div {...fadeUp}>
              <span className="text-primary-500 font-bold text-xs uppercase tracking-widest">Our Story</span>
              <h2 className="text-4xl lg:text-5xl font-bold text-[#25282b] mt-4 mb-6 uppercase tracking-tight">
                A Legacy of Healthcare Excellence
              </h2>
              <div className="space-y-4 text-gray-500 leading-relaxed">
                <p>
                  Founded in 2000, SmartHospital began as a small clinic with a vision to provide accessible, 
                  high-quality healthcare. Over two decades, we have grown into a premier medical institution 
                  serving over 50,000 patients annually.
                </p>
                <p>
                  Our 150+ specialist doctors, 500+ nursing staff, and state-of-the-art facilities make us 
                  one of the most trusted healthcare providers in the region.
                </p>
                <p>
                  Accredited by JCI and recognized nationally for healthcare excellence, we continue to 
                  innovate and expand our services to meet the evolving needs of our community.
                </p>
              </div>
            </motion.div>
            <motion.div {...fadeUp}>
              <div className="aspect-[4/3] rounded-[6px] overflow-hidden relative">
                <img src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=800&q=80&fit=crop" alt="Modern hospital facility"
                  className="w-full h-full object-cover"
                  loading="lazy" />
                <div className="absolute inset-0 bg-gradient-to-t from-[#25282b]/80 to-transparent" />
                <div className="absolute bottom-4 left-4 right-4">
                  <p className="text-white text-lg font-bold">25+ Years of Service</p>
                  <p className="text-gray-400 text-sm">Serving our community since 2000</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#f2f2f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-6">
            {[
              {
                icon: Eye, title: 'Our Vision',
                desc: 'To be the leading healthcare provider, recognized globally for clinical excellence, innovation, and compassionate patient care.',
              },
              {
                icon: Target, title: 'Our Mission',
                desc: 'To deliver accessible, affordable, and high-quality healthcare services through continuous improvement, technology adoption, and skilled professionals.',
              },
            ].map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="bg-white rounded-[6px] p-8 shadow-lg shadow-black/5"
              >
                <div className="w-14 h-14 rounded-[6px] bg-primary-50 flex items-center justify-center mb-5">
                  <item.icon size={28} className="text-primary-500" />
                </div>
                <h3 className="text-xl font-bold text-[#25282b] mb-3">{item.title}</h3>
                <p className="text-gray-500 leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div {...fadeUp} className="text-center mb-12">
            <span className="text-primary-500 font-bold text-xs uppercase tracking-widest">Our Values</span>
            <h2 className="text-4xl lg:text-5xl font-bold text-[#25282b] mt-4 mb-4 uppercase tracking-tight">
              What We Stand For
            </h2>
            <p className="text-gray-500 max-w-2xl mx-auto">
              Our core values guide every decision we make and every interaction we have with our patients.
            </p>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {values.map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center p-6 rounded-[6px] bg-white border border-gray-100 shadow-lg shadow-black/5"
              >
                <div className="w-14 h-14 rounded-[6px] bg-primary-50 flex items-center justify-center mx-auto mb-4">
                  <v.icon size={28} className="text-primary-500" />
                </div>
                <h3 className="text-lg font-bold text-[#25282b] mb-2">{v.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-primary-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div {...fadeUp}>
            <h2 className="text-4xl lg:text-5xl font-bold text-white uppercase tracking-tight mb-4">
              Ready to Experience SmartHospital?
            </h2>
            <p className="text-white/80 max-w-2xl mx-auto mb-8">
              Join thousands of satisfied patients who trust us with their health.
            </p>
            <Link
              to="/appointment"
              className="inline-flex items-center gap-2 rounded-[60px] bg-white text-primary-500 px-8 py-3.5 font-medium hover:bg-white/90 transition-all duration-200 shadow-xl"
            >
              BOOK APPOINTMENT <ArrowRight size={18} />
            </Link>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
