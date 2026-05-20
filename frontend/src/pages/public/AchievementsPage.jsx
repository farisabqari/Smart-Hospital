import { motion } from 'framer-motion';
import { Award, Trophy, Star, Shield, Heart, Users, TrendingUp, Globe, CheckCircle } from 'lucide-react';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6 },
};

const achievements = [
  { icon: Trophy, title: 'Best Healthcare Service 2025', desc: 'Recognized as the leading healthcare provider with excellence in patient care and service quality.', year: '2025', category: 'Excellence' },
  { icon: Shield, title: 'JCI Accredited Hospital', desc: 'Accredited by Joint Commission International, meeting the highest international standards for healthcare quality.', year: '2024', category: 'Accreditation' },
  { icon: Heart, title: '50,000+ Patients Treated', desc: 'Successfully treated over fifty thousand patients with a satisfaction rate exceeding 98%.', year: '2025', category: 'Milestone' },
  { icon: Star, title: 'Top Rated Hospital', desc: 'Consistently rated among the top hospitals in the region for patient satisfaction and clinical outcomes.', year: '2024', category: 'Recognition' },
  { icon: Globe, title: 'Modern Medical Equipment', desc: 'Investment in cutting-edge medical technology including AI-powered diagnostics and robotic surgery.', year: '2025', category: 'Infrastructure' },
  { icon: Users, title: 'Expert Medical Team', desc: 'Built a team of 150+ specialist doctors and 500+ nursing staff.', year: '2024', category: 'Team' },
  { icon: CheckCircle, title: '24/7 Emergency Service', desc: 'Round-the-clock emergency services with rapid response teams and dedicated trauma center.', year: '2023', category: 'Service' },
  { icon: TrendingUp, title: '95% Recovery Rate', desc: 'Maintaining an excellent patient recovery rate through advanced treatment protocols.', year: '2025', category: 'Outcomes' },
  { icon: Award, title: 'National Healthcare Award', desc: 'Honored with the National Healthcare Excellence Award for outstanding contributions to community health.', year: '2024', category: 'Award' },
];

export default function AchievementsPage() {
  return (
    <div className="pt-16">
      <section className="py-16 lg:py-24 bg-[#25282b] relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1579684385127-1ef15d508118?w=1920&q=80&fit=crop" alt="Achievements"
          className="absolute inset-0 w-full h-full object-cover opacity-10"
          loading="lazy" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-5xl lg:text-6xl font-bold text-white uppercase tracking-tight mb-4">Our Achievements</h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              Milestones and recognitions that reflect our commitment to healthcare excellence.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#f2f2f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {achievements.map((item, i) => (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (i % 9) * 0.08 }}
                whileHover={{ y: -4 }}
                className="bg-white rounded-[6px] p-6 shadow-lg shadow-black/5 group"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-[6px] bg-primary-50 flex items-center justify-center shrink-0 group-hover:bg-primary-100 transition-colors">
                    <item.icon size={24} className="text-primary-500" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold text-primary-600 bg-primary-50 px-2 py-0.5 rounded-[60px]">{item.year}</span>
                      <span className="text-xs text-gray-400">{item.category}</span>
                    </div>
                    <h3 className="text-base font-bold text-[#25282b] mb-2">{item.title}</h3>
                    <p className="text-gray-500 text-sm leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#25282b]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { value: '50K+', label: 'Patients' },
              { value: '150+', label: 'Doctors' },
              { value: '500+', label: 'Staff' },
              { value: '98%', label: 'Satisfaction' },
              { value: '25+', label: 'Years' },
            ].map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl font-bold text-primary-400">{s.value}</p>
                <p className="text-gray-500 text-sm mt-1 uppercase tracking-wider">{s.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
