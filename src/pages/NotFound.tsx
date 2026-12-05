import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, SearchX } from 'lucide-react';

export function NotFound() {
  return (
    <div className="min-h-screen bg-[#F0F5FF] text-[#061B59] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-white rounded-3xl border border-blue-100 shadow-xl shadow-blue-900/5 p-8 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 text-[#0755F5] flex items-center justify-center mx-auto">
          <SearchX className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <div className="text-xs font-extrabold uppercase tracking-widest text-[#0755F5]">404 · Page Not Found</div>
          <h1 className="text-2xl font-black text-[#061B59]">পৃষ্ঠাটি খুঁজে পাওয়া যায়নি</h1>
          <p className="text-sm text-slate-600">
            আপনি যে লিংকটি খুঁজছেন তা সরানো হয়েছে অথবা ভুল ঠিকানা লেখা হয়েছে।
          </p>
        </div>
        <Link
          to="/"
          className="inline-flex items-center justify-center gap-2 bg-gradient-to-r from-[#0755F5] to-[#0099FF] hover:brightness-105 text-white font-bold text-sm px-6 py-3 rounded-full shadow-lg shadow-blue-500/25 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>হোমপেজে ফিরে যান</span>
        </Link>
      </div>
    </div>
  );
}
