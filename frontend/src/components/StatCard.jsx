import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ title, value, icon: Icon, trend, trendUp = true }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-[6px] border border-gray-100 p-5 transition-shadow hover:shadow-sm"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="p-2.5 rounded-[6px] bg-[#fff0f0]">
          {Icon && <Icon size={20} className="text-[#e60000]" />}
        </div>
        {trend !== undefined && (
          <div className={`flex items-center gap-1 text-xs font-medium ${trendUp ? 'text-green-600' : 'text-red-600'}`}>
            {trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
            <span>{trend}%</span>
          </div>
        )}
      </div>
      <p className="text-[32px] font-[700] text-[#25282b] leading-[40px] mb-1">{value}</p>
      <p className="text-sm text-[#7e7e7e]">{title}</p>
    </motion.div>
  );
}
