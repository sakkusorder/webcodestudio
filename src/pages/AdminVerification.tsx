import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronRight, ShieldCheck, KeyRound, ArrowLeft, Eye, EyeOff, LockKeyhole } from 'lucide-react';
import {
  bootstrapAdminPassword,
  fetchAdminStatus,
  isAdminAuthenticated,
  verifyAdminPassword,
} from '../data/projectsStore';

export function AdminVerification() {
  const [checkingStatus, setCheckingStatus] = useState(true);
  const [statusError, setStatusError] = useState('');
  const [configured, setConfigured] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const loadAdminStatus = React.useCallback(() => {
    let mounted = true;
    setCheckingStatus(true);
    setStatusError('');
    fetchAdminStatus()
      .then((status) => {
        if (!mounted) return;
        setConfigured(status.configured);
      })
      .catch(() => {
        if (!mounted) return;
        setStatusError('সার্ভারের সাথে সংযোগ স্থাপন করা যায়নি। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।');
      })
      .finally(() => {
        if (mounted) setCheckingStatus(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (isAdminAuthenticated()) {
      navigate('/admin', { replace: true });
      return;
    }
    return loadAdminStatus();
  }, [navigate, loadAdminStatus]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await verifyAdminPassword(password);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      if (err?.needsSetup) {
        setConfigured(false);
        setPassword('');
      }
      setError(err?.message || 'পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।');
    } finally {
      setLoading(false);
    }
  };

  const handleBootstrapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmed = password.trim();
    if (trimmed.length < 6) {
      setError('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।');
      return;
    }
    if (trimmed !== confirmPassword.trim()) {
      setError('দুইটি পাসওয়ার্ড মেলেনি। অনুগ্রহ করে একই পাসওয়ার্ড লিখুন।');
      return;
    }

    setLoading(true);
    try {
      await bootstrapAdminPassword(trimmed);
      navigate('/admin', { replace: true });
    } catch (err: any) {
      setError(err?.message || 'পাসওয়ার্ড সেট করা যায়নি।');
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
            <h1 className="text-2xl font-black text-[#061B59]">
              {configured ? 'অ্যাডমিন লগইন' : 'অ্যাডমিন পাসওয়ার্ড সেট করুন'}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              {configured
                ? 'প্রজেক্ট লোগো, ওয়েবসাইট লিংক এবং অর্ডার ম্যানেজ করতে পাসওয়ার্ড দিন'
                : 'প্রথমবার অ্যাডমিন প্যানেলে প্রবেশের জন্য আপনার পছন্দের একটি পাসওয়ার্ড সেট করুন'}
            </p>
          </div>

          {checkingStatus ? (
            <div className="py-8 text-center text-xs font-bold text-slate-500">
              লোড হচ্ছে...
            </div>
          ) : statusError ? (
            <div className="space-y-3 py-4 text-center">
              <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold border border-rose-200">
                {statusError}
              </div>
              <button
                type="button"
                onClick={() => loadAdminStatus()}
                className="inline-flex items-center justify-center bg-[#0755F5] hover:bg-[#0644cc] text-white font-bold text-xs px-4 py-2.5 rounded-xl cursor-pointer"
              >
                আবার চেষ্টা করুন
              </button>
            </div>
          ) : configured ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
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
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="আপনার পাসওয়ার্ড লিখুন"
                    className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-[#0755F5] text-sm font-medium text-[#061B59]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-[#0755F5] cursor-pointer"
                    aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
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
          ) : (
            <form onSubmit={handleBootstrapSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 text-rose-600 rounded-xl text-xs font-bold text-center border border-rose-200">
                  {error}
                </div>
              )}

              <div className="p-3 bg-blue-50/80 border border-blue-100 rounded-xl text-[11px] text-[#061B59] leading-relaxed">
                এই পাসওয়ার্ডটি দিয়েই পরবর্তীতে অ্যাডমিন প্যানেলে লগইন করতে পারবেন। পাসওয়ার্ডটি মনে রাখুন অথবা সেটিংস থেকে পরিবর্তন করুন।
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061B59] mb-1.5">
                  নতুন অ্যাডমিন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)
                </label>
                <div className="relative">
                  <LockKeyhole className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoFocus
                    autoComplete="new-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="নতুন পাসওয়ার্ড লিখুন"
                    className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-[#0755F5] text-sm font-medium text-[#061B59]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-[#0755F5] cursor-pointer"
                    aria-label={showPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061B59] mb-1.5">
                  পাসওয়ার্ড পুনরায় লিখুন
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="একই পাসওয়ার্ড আবার লিখুন"
                    className="w-full pl-10 pr-11 py-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-[#0755F5] text-sm font-medium text-[#061B59]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-2 text-slate-400 hover:text-[#0755F5] cursor-pointer"
                    aria-label={showConfirmPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0755F5] to-[#0099FF] hover:brightness-105 disabled:opacity-60 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all text-sm cursor-pointer"
              >
                <span>{loading ? 'সেট করা হচ্ছে...' : 'পাসওয়ার্ড সেট করে প্রবেশ করুন'}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
