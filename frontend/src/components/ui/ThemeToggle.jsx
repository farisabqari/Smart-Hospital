import { Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import useThemeStore from '../../store/useThemeStore';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggle } = useThemeStore();

  return (
    <motion.button
      whileTap={{ scale: 0.9 }}
      onClick={toggle}
      className={`p-2 rounded-[6px] hover:bg-[#f2f2f2] transition-colors ${className}`}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
    >
      {isDark ? <Sun size={18} className="text-yellow-600" /> : <Moon size={18} className="text-[#25282b]" />}
    </motion.button>
  );
}
