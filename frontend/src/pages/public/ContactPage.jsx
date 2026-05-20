import { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Mail, MapPin, Clock, Send, CheckCircle } from 'lucide-react';
import { publicService } from '../../services/publicService';

const fadeUp = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.6 },
};

const contactInfo = [
  { icon: MapPin, label: 'Visit Us', value: '123 Healthcare Ave, Medical District\nNew York, NY 10001' },
  { icon: Phone, label: 'Call Us', value: '+1 (555) 123-4567\n+1 (555) 987-6543' },
  { icon: Mail, label: 'Email Us', value: 'contact@smarthospital.com\nsupport@smarthospital.com' },
  { icon: Clock, label: 'Working Hours', value: 'Mon-Fri: 8AM-8PM\nSat: 9AM-5PM\nSun: 10AM-2PM' },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSending(true);
    try {
      await publicService.sendContact(form);
      setSent(true);
      setForm({ name: '', email: '', subject: '', message: '' });
      setTimeout(() => setSent(false), 5000);
    } catch {} finally { setSending(false); }
  };

  return (
    <div className="pt-16">
      <section className="py-16 lg:py-24 bg-[#25282b] relative overflow-hidden">
        <img src="https://images.unsplash.com/photo-1551076805-e1869033e2a6?w=1920&q=80&fit=crop" alt="Contact us"
          className="absolute inset-0 w-full h-full object-cover opacity-15"
          loading="lazy" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 className="text-5xl lg:text-6xl font-bold text-white uppercase tracking-tight mb-4">Contact Us</h1>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto">
              We're here to help. Reach out to us for appointments, inquiries, or any assistance you need.
            </p>
          </motion.div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-[#f2f2f2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-5 gap-12">
            <motion.div {...fadeUp} className="lg:col-span-2 space-y-6">
              <h2 className="text-3xl font-bold text-[#25282b] uppercase tracking-tight">Get in Touch</h2>
              <p className="text-gray-500">Have a question or need assistance? Fill out the form and we'll get back to you shortly.</p>
              {contactInfo.map((item) => (
                <div key={item.label} className="flex gap-4">
                  <div className="w-10 h-10 rounded-[6px] bg-primary-50 flex items-center justify-center shrink-0">
                    <item.icon size={20} className="text-primary-500" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-[#25282b] uppercase tracking-wider">{item.label}</p>
                    <p className="text-sm text-gray-500 whitespace-pre-line">{item.value}</p>
                  </div>
                </div>
              ))}
            </motion.div>

            <motion.div {...fadeUp} className="lg:col-span-3">
              {sent ? (
                <div className="bg-green-50 border border-green-200 rounded-[6px] p-8 text-center">
                  <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-green-800 mb-2 uppercase">Message Sent!</h3>
                  <p className="text-green-600">Thank you for contacting us. We'll respond within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="bg-white rounded-[6px] p-8 shadow-lg shadow-black/5 space-y-5">
                  <div className="grid sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-bold text-[#25282b] uppercase tracking-wider mb-1.5">Full Name *</label>
                      <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                        placeholder="Your name" required />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-[#25282b] uppercase tracking-wider mb-1.5">Email *</label>
                      <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                        placeholder="your@email.com" required />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#25282b] uppercase tracking-wider mb-1.5">Subject</label>
                    <input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-[60px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors"
                      placeholder="How can we help?" />
                  </div>
                  <div>
                    <label className="block text-sm font-bold text-[#25282b] uppercase tracking-wider mb-1.5">Message *</label>
                    <textarea rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                      className="w-full px-4 py-3 rounded-[6px] border border-gray-200 text-[#25282b] placeholder-gray-400 focus:border-primary-500 focus:ring-1 focus:ring-primary-500 outline-none transition-colors resize-none"
                      placeholder="Tell us more..." required />
                  </div>
                  <button type="submit" disabled={sending}
                    className="inline-flex items-center gap-2 rounded-[60px] bg-primary-500 text-white px-8 py-3 font-medium hover:bg-primary-600 transition-all disabled:opacity-50 shadow-lg shadow-primary-500/25">
                    {sending ? 'Sending...' : 'SEND MESSAGE'} <Send size={16} />
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        </div>
      </section>
    </div>
  );
}
