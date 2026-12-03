import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Menu, X, Home, Layers, MessageSquare, ShieldCheck } from 'lucide-react';
import { SiteSettings, buildWhatsAppLink } from '../data/projectsStore';

interface HeaderProps {
  settings: SiteSettings;
  onOpenSearch: () => void;
  onOpenDirectTalk: () => void;
  onScrollToProjects: () => void;
}

export function Header({ settings, onOpenSearch, onOpenDirectTalk, onScrollToProjects }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  return (
    <>
      <header className="sticky top-2 z-40 px-3 sm:px-4 max-w-6xl mx-auto w-full">
        <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-blue-200/90 shadow-md shadow-blue-900/10 px-3 py-2 sm:px-5 sm:py-2.5 flex items-center justify-between gap-2">
          {/* Left: WC Logo + WEB CODE STUDIO + Tagline */}
          <Link
            to="/"
            onClick={handleHomeClick}
            className="flex items-center gap-2 sm:gap-2.5 min-w-0 shrink-0 group"
            aria-label="Web Code Studio Home"
          >
            <img
              src="/logo.png"
              alt="Web Code Studio Logo"
              className="h-9 sm:h-11 w-auto object-contain shrink-0 transition-transform group-hover:scale-105"
            />
            <div className="flex flex-col justify-center leading-tight">
              <span className="text-[14px] sm:text-lg font-black tracking-tight leading-none whitespace-nowrap">
                <span className="text-[#061B59]">WEB CODE </span>
                <span className="bg-gradient-to-r from-[#0755F5] to-[#00B4FF] bg-clip-text text-transparent">
                  STUDIO
                </span>
              </span>
              <span className="text-[8px] sm:text-[10px] font-bold tracking-[0.06em] text-[#061B59]/75 mt-1 leading-none whitespace-nowrap">
                WE DESIGN • WE CODE • WE GROW
              </span>
            </div>
          </Link>

          {/* Right: Divider + Search + Hamburger */}
          <div className="flex items-center gap-1 sm:gap-2 shrink-0">
            <div className="h-7 w-[1px] bg-slate-200 mr-1" />

            <button
              type="button"
              onClick={onOpenSearch}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#061B59] hover:text-[#0755F5] hover:bg-blue-50 active:scale-90 rounded-xl transition-all cursor-pointer"
              title="প্রজেক্ট খুঁজুন"
              aria-label="প্রজেক্ট খুঁজুন"
            >
              <Search className="w-5 h-5 stroke-[2.2]" />
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center text-[#061B59] hover:text-[#0755F5] hover:bg-blue-50 active:scale-90 rounded-xl transition-all cursor-pointer"
              title="মেন্যু"
              aria-label="মেন্যু"
            >
              <Menu className="w-6 h-6 stroke-[2.2]" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile & Desktop Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          <div
            className="fixed inset-0 bg-[#061B59]/60 backdrop-blur-xs"
            onClick={() => setMenuOpen(false)}
          />
          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-xs sm:max-w-sm bg-white shadow-2xl flex flex-col justify-between">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
                <div className="flex items-center gap-2.5">
                  <img src="/logo.png" alt="Web Code Studio" className="h-9 w-auto object-contain" />
                  <div>
                    <div className="text-sm font-black text-[#061B59]">WEB CODE STUDIO</div>
                    <div className="text-[9px] font-semibold text-slate-500 tracking-wider">WE DESIGN • WE CODE • WE GROW</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setMenuOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 cursor-pointer"
                  aria-label="Close Menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-4 space-y-2">
                <button
                  type="button"
                  onClick={handleHomeClick}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-bold text-[#061B59] hover:bg-blue-50 hover:text-[#0755F5] transition-colors cursor-pointer"
                >
                  <Home className="w-5 h-5 text-[#0755F5]" />
                  <span>হোম</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onScrollToProjects();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-bold text-[#061B59] hover:bg-blue-50 hover:text-[#0755F5] transition-colors cursor-pointer"
                >
                  <Layers className="w-5 h-5 text-[#00A3FF]" />
                  <span>আমাদের তৈরি করা প্রজেক্টসমূহ</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onOpenDirectTalk();
                  }}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-bold text-[#061B59] hover:bg-blue-50 hover:text-[#0755F5] transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-5 h-5 text-emerald-600" />
                  <span>সরাসরি কথা বলুন</span>
                </button>

                <Link
                  to="/wcs-admin-verify"
                  onClick={() => setMenuOpen(false)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left font-bold text-[#061B59] hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                >
                  <ShieldCheck className="w-5 h-5 text-indigo-600" />
                  <span>অ্যাডমিন প্যানেল</span>
                </Link>
              </div>

              <div className="p-4 border-t border-slate-100 bg-slate-50 space-y-2.5">
                <a
                  href={buildWhatsAppLink(settings.whatsappNumber, 'আসসালামু আলাইকুম Web Code Studio, আমি একটি ওয়েবসাইট সম্পর্কে কথা বলতে চাই।')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.82 2.791.82 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm9.969 5.828c0 5.489-4.464 9.954-9.969 9.954-1.745 0-3.376-.456-4.795-1.248l-5.236 1.371 1.397-5.105c-.895-1.468-1.408-3.187-1.408-5.025 0-5.489 4.464-9.954 9.969-9.954 5.505 0 10.042 4.465 10.042 10.007z"/>
                  </svg>
                  <span>WhatsApp-এ যোগাযোগ করুন</span>
                </a>

                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#1567d3] text-white font-bold py-2.5 px-4 rounded-xl shadow-sm transition-all text-sm"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                  <span>ফেসবুক পেজ ভিজিট করুন</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
