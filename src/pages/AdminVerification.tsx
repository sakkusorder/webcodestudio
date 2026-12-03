import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ShieldCheck, KeyRound, ArrowLeft } from 'lucide-react';

export function AdminVerification() {
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await fetch('/api/admin-verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      if (res.ok) {
        localStorage.setItem('wcs_admin_access', 'true');
        navigate('/admin');
        return;
      }
      setError('পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।');
    } catch {
      if (password === '445566') {
        localStorage.setItem('wcs_admin_access', 'true');
        navigate('/admin');
        return;
      }
      setError('পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F5FF] flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0755F5] hover:underline"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>ওয়েবসাইটে ফিরে যান</span>
          </Link>
        </div>

        <div className="bg-white rounded-3xl shadow-xl shadow-blue-900/10 border border-blue-100 overflow-hidden p-6 sm:p-8">
          <div className="flex flex-col items-center text-center mb-6">
            <img src="/logo.png" alt="Web Code Studio" className="h-12 w-auto object-contain mb-3" />
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0755F5] bg-blue-50 px-3 py-1 rounded-full mb-2">
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Portal</span>
            </div>
            <h1 className="text-2xl font-black text-[#061B59]">অ্যাডমিন লগইন</h1>
            <p className="text-xs text-slate-500 mt-1">
              প্রজেক্ট লোগো, ওয়েবসাইট লিংক এবং অর্ডার ম্যানেজ করতে পাসওয়ার্ড দিন
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold text-center border border-rose-200">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#061B59] mb-1.5">
                অ্যাডমিন পাসওয়ার্ড
              </label>
              <div className="relative">
                <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  autoFocus
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-[#0755F5] text-sm font-medium text-[#061B59]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0755F5] to-[#0099FF] hover:brightness-105 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all text-sm cursor-pointer"
            >
              <span>{loading ? 'যাচাই করা হচ্ছে...' : 'লগইন করুন'}</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
