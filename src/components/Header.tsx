import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Home, Search, Menu, X, Phone, MessageSquare, ExternalLink, Sparkles, Globe } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  onOpenSearch: () => void;
  onOpenContact?: () => void;
  onOpenAbout?: () => void;
  onScrollToServices?: () => void;
}

export function Header({ onOpenSearch, onOpenContact, onOpenAbout, onScrollToServices }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { language, setLanguage } = useLanguage();
  const navigate = useNavigate();

  const handleHomeClick = (e: React.MouseEvent) => {
    e.preventDefault();
    if (window.location.pathname === '/') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      navigate('/');
    }
  };

  const handleServicesClick = (e: React.MouseEvent) => {
    e.preventDefault();
    setMenuOpen(false);
    if (onScrollToServices) {
      onScrollToServices();
    } else {
      const el = document.getElementById('services-section');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        navigate('/#services-section');
      }
    }
  };

  return (
    <>
      <header className="sticky top-2 z-40 px-3 sm:px-4 max-w-7xl mx-auto w-full transition-all duration-300">
        {/* Header Outer Container matching reference screenshot */}
        <div className="bg-white/95 backdrop-blur-md rounded-2xl sm:rounded-3xl border-2 border-[#0755F5] shadow-md shadow-blue-500/10 px-2.5 py-1.5 sm:px-5 sm:py-2.5 flex items-center justify-between">
          
          {/* Left: Original WC Logo with English Brand Name in Logo Colors */}
          <Link 
            to="/" 
            onClick={handleHomeClick}
            className="flex items-center gap-1.5 sm:gap-2.5 group shrink-0"
            aria-label="Web Code Studio Home"
          >
            <img 
              src="/logo.png" 
              alt="Web Code Studio Logo" 
              className="h-8 sm:h-10 w-auto object-contain transition-transform group-hover:scale-105"
            />
            {/* Brand Text in English styled with exact Logo Colors */}
            <div className="flex flex-col justify-center border-l-2 border-blue-200/80 pl-2 sm:pl-2.5 ml-1 leading-tight">
              <span className="text-[13px] sm:text-base md:text-lg font-black tracking-tight leading-none whitespace-nowrap">
                <span className="text-[#061B59]">WEB </span>
                <span className="bg-gradient-to-r from-[#0755F5] to-[#00C8FF] bg-clip-text text-transparent">CODE </span>
                <span className="text-[#0755F5]">STUDIO</span>
              </span>
              <span className="text-[7.5px] sm:text-[9px] font-bold tracking-wider text-[#061B59]/75 mt-0.5 leading-none whitespace-nowrap">
                WE DESIGN • WE CODE • WE GROW
              </span>
            </div>
          </Link>

          {/* Right Action Cluster (Home button deleted as requested) */}
          <div className="flex items-center gap-1.5 sm:gap-2.5">
            
            {/* Search Icon */}
            <button
              onClick={onOpenSearch}
              className="p-1.5 sm:p-2 text-[#061B59] hover:text-[#0755F5] hover:bg-blue-50 active:scale-90 rounded-full transition-all cursor-pointer"
              title="সার্চ করুন"
              aria-label="সার্চ করুন"
            >
              <Search className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* Divider */}
            <div className="h-6 w-[1.5px] bg-slate-300/80 mx-0.5" />

            {/* Hamburger Menu */}
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              className="p-1.5 sm:p-2 text-[#061B59] hover:text-[#0755F5] hover:bg-blue-50 active:scale-90 rounded-full transition-all cursor-pointer"
              title="মেন্যু"
              aria-label="মেন্যু"
            >
              <Menu className="w-5 h-5 stroke-[2.5]" />
            </button>

          </div>
        </div>
      </header>

      {/* Slide-over Mobile Navigation Drawer */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 overflow-hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-[#061B59]/60 backdrop-blur-sm transition-opacity"
            onClick={() => setMenuOpen(false)}
          />

          <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
            <div className="w-screen max-w-sm bg-white shadow-2xl flex flex-col justify-between">
              
              {/* Drawer Top */}
              <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-blue-50 to-white">
                <div className="flex items-center gap-2">
                  <img src="/logo.png" alt="Web Code Studio" className="h-8 w-auto" />
                  <div>
                    <h3 className="text-sm font-bold text-[#061B59]">Web Code Studio</h3>
                    <p className="text-[10px] text-slate-500">WE DESIGN • WE CODE • WE GROW</p>
                  </div>
                </div>
                <button
                  onClick={() => setMenuOpen(false)}
                  className="p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Navigation Links */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-2">
                <button
                  onClick={(e) => { handleHomeClick(e); setMenuOpen(false); }}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left font-bold text-slate-800 hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                >
                  <Home className="w-5 h-5 text-[#0755F5]" />
                  <span>হোম পেজ</span>
                </button>

                <button
                  onClick={handleServicesClick}
                  className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left font-bold text-slate-800 hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                >
                  <Sparkles className="w-5 h-5 text-[#00C8FF]" />
                  <span>আমাদের সেবা সমূহ (৯টি সেবা)</span>
                </button>

                <Link
                  to="/custom-project"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl font-bold text-slate-800 hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                >
                  <Sparkles className="w-5 h-5 text-indigo-600" />
                  <span>কাস্টম ওয়েবসাইট অর্ডার</span>
                </Link>

                <Link
                  to="/templates"
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-3 rounded-xl font-bold text-slate-800 hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                >
                  <ExternalLink className="w-5 h-5 text-emerald-600" />
                  <span>রেডিমেড ওয়েবসাইট মার্কেটপ্লেস</span>
                </Link>

                {onOpenAbout && (
                  <button
                    onClick={() => { onOpenAbout(); setMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left font-bold text-slate-800 hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                  >
                    <Globe className="w-5 h-5 text-cyan-600" />
                    <span>পরিচিতি ও কোম্পানি তথ্য</span>
                  </button>
                )}

                {onOpenContact && (
                  <button
                    onClick={() => { onOpenContact(); setMenuOpen(false); }}
                    className="w-full flex items-center gap-3 px-3.5 py-3 rounded-xl text-left font-bold text-slate-800 hover:bg-blue-50 hover:text-[#0755F5] transition-colors"
                  >
                    <MessageSquare className="w-5 h-5 text-amber-600" />
                    <span>সরাসরি যোগাযোগ ও ইনকোয়ারি</span>
                  </button>
                )}
              </div>

              {/* Drawer Bottom Actions */}
              <div className="p-5 border-t border-slate-100 bg-slate-50 space-y-3">
                <a
                  href="https://wa.me/8801700000000?text=Hello%20Web%20Code%20Studio,%20I%20am%20interested%20in%20your%20services"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm"
                >
                  <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                    <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.82 2.791.82 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm9.969 5.828c0 5.489-4.464 9.954-9.969 9.954-1.745 0-3.376-.456-4.795-1.248l-5.236 1.371 1.397-5.105c-.895-1.468-1.408-3.187-1.408-5.025 0-5.489 4.464-9.954 9.969-9.954 5.505 0 10.042 4.465 10.042 10.007z"/>
                  </svg>
                  <span>হোয়াটসঅ্যাপে কথা বলুন</span>
                </a>

                <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                  <span>ভাষা: {language === 'bn' ? 'বাংলা' : 'English'}</span>
                  <button 
                    onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
                    className="font-bold text-[#0755F5] hover:underline"
                  >
                    Change to {language === 'bn' ? 'English' : 'বাংলা'}
                  </button>
                </div>
              </div>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
