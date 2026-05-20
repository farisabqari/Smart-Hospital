import { motion } from 'framer-motion';
import { Hospital } from 'lucide-react';

export default function LoadingScreen() {
  return (
    <div className="h-screen w-screen flex flex-col items-center justify-center bg-white">
      <motion.div
        animate={{ scale: [1, 1.1, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="w-16 h-16 rounded-[6px] bg-[#e60000] flex items-center justify-center mb-4"
      >
        <Hospital size={32} className="text-white" />
      </motion.div>
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="text-[#7e7e7e] text-sm"
      >
        Loading SmartHospital...
      </motion.p>
    </div>
  );
}
