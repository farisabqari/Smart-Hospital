import { useState } from 'react';
import { Search } from 'lucide-react';
import useAuthStore from '../store/useAuthStore';
import Avatar from './ui/Avatar';
import NotificationDropdown from './NotificationDropdown';
import GlobalSearch from './GlobalSearch';

export default function Header() {
  const { user } = useAuthStore();
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 sticky top-0 z-30">
        <div className="flex items-center gap-4">
          <button onClick={() => setSearchOpen(true)} className="relative w-72 group">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#bebebe] group-hover:text-[#7e7e7e] transition-colors" />
            <div className="w-full rounded-[6px] border border-[#bebebe] pl-9 pr-4 py-2 text-sm text-left text-[#bebebe] bg-white group-hover:border-[#e60000]/30 transition-all cursor-text">
              Search patients, doctors...
            </div>
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] px-1.5 py-0.5 rounded bg-[#f2f2f2] text-[#bebebe]">Ctrl+K</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <NotificationDropdown />

          <div className="flex items-center gap-2 p-1.5 rounded-[6px] hover:bg-[#f2f2f2] transition-colors">
            <Avatar name={user?.fullName} size="sm" />
            <div className="hidden md:block text-left">
              <p className="text-sm font-medium text-[#25282b]">{user?.fullName}</p>
              <p className="text-xs text-[#7e7e7e]">{user?.role}</p>
            </div>
          </div>
        </div>
      </header>

      <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}
