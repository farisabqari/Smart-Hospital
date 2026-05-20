import { motion } from 'framer-motion';
import { Hospital } from 'lucide-react';

export default function AuthLayout({ children }) {
  return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md mx-4"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-[6px] bg-[#e60000] mb-4">
            <Hospital size={32} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-[#25282b]">Smart<span className="text-[#e60000]">Hospital</span></h1>
          <p className="text-[#7e7e7e] text-sm mt-1">Healthcare Management System</p>
        </div>

        {children}
      </motion.div>
    </div>
  );
}
