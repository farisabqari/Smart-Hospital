import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Eye, EyeOff, LogIn, ArrowLeft, Hospital } from 'lucide-react';
import toast from 'react-hot-toast';
import useAuthStore from '../store/useAuthStore';

export default function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [loading, setLoading] = useState(false);
  const login = useAuthStore((s) => s.login);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username || !password) { toast.error('Please fill all fields'); return; }
    setLoading(true);
    try {
      await login(username, password);
      toast.success('Welcome back!');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden bg-[#25282b]">
        <img
          src="https://images.unsplash.com/photo-1631217868264-e5b90bb7e133?w=1200&q=80&fit=crop"
          alt="Hospital room"
          className="absolute inset-0 w-full h-full object-cover opacity-60"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#25282b] via-[#25282b]/60 to-transparent" />
        <div className="relative z-10 flex flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-[6px] bg-[#e60000] flex items-center justify-center">
              <Hospital size={22} className="text-white" />
            </div>
            <span className="text-white text-xl font-bold">Smart<span className="text-[#e60000]">Hospital</span></span>
          </div>
          <div>
            <h1 className="text-[40px] font-[300] text-white leading-[44px] max-w-md">
              Staff Access Portal
            </h1>
            <p className="text-[#bebebe] text-sm mt-3 max-w-sm">
              Secure login for hospital administrators, doctors, and reception staff.
            </p>
          </div>
          <p className="text-[#7e7e7e] text-xs">&copy; 2026 SmartHospital. All rights reserved.</p>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-8 bg-white">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-sm"
        >
          <Link to="/" className="inline-flex items-center gap-1.5 text-[#7e7e7e] hover:text-[#25282b] text-sm mb-8 transition-colors">
            <ArrowLeft size={16} /> Back to Home
          </Link>

          <h2 className="text-[32px] font-[700] text-[#25282b] leading-[40px] mb-1">Staff Sign In</h2>
          <p className="text-[#7e7e7e] text-sm mb-8">Enter your credentials to access the dashboard</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-sm font-medium text-[#25282b] block mb-1.5">Username</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="input-voda"
              />
            </div>
            <div>
              <label className="text-sm font-medium text-[#25282b] block mb-1.5">Password</label>
              <div className="relative">
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="input-voda pr-10"
                />
                <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[#7e7e7e] hover:text-[#25282b]">
                  {showPwd ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-[60px] bg-[#e60000] text-white px-8 py-3 text-[18px] font-medium hover:bg-[#cc0000] transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {loading ? 'Signing in...' : 'Sign In'}
              <LogIn size={18} />
            </button>
          </form>

          <div className="mt-8 p-4 rounded-[6px] bg-[#f2f2f2] border border-gray-100">
            <p className="text-xs text-[#7e7e7e] font-semibold uppercase tracking-wider mb-2">Demo Credentials</p>
            <div className="space-y-1.5 text-xs text-[#7e7e7e]">
              <p><span className="text-[#e60000] font-medium">Admin:</span> admin / Admin@123</p>
              <p><span className="text-[#e60000] font-medium">Doctor:</span> sarah.chen / Doctor@123</p>
              <p><span className="text-[#e60000] font-medium">Reception:</span> reception / Rec@123</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
