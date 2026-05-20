import { Search, X } from 'lucide-react';

export default function SearchBar({ value, onChange, placeholder = 'Search...', className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#bebebe]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-[6px] border border-[#bebebe] pl-9 pr-9 py-2.5 text-sm text-[#25282b] placeholder-[#bebebe] outline-none focus:border-[#e60000] focus:ring-1 focus:ring-[#e60000]/20 transition-all"
      />
      {value && (
        <button onClick={() => onChange('')} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#bebebe] hover:text-[#25282b]">
          <X size={16} />
        </button>
      )}
    </div>
  );
}
