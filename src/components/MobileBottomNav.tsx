import React from 'react';
import { Home, LayoutGrid, Info, Mail } from 'lucide-react';

interface MobileBottomNavProps {
  activeTab: 'home' | 'services' | 'about' | 'contact';
  onSelectTab: (tab: 'home' | 'services' | 'about' | 'contact') => void;
}

export function MobileBottomNav({ activeTab, onSelectTab }: MobileBottomNavProps) {
  return (
    <nav 
      className="fixed bottom-[max(0.5rem,env(safe-area-inset-bottom))] left-2 right-2 sm:hidden z-50 pointer-events-auto max-w-[440px] mx-auto"
      aria-label="Mobile Navigation"
    >
      {/* Outer container with rounded corners and clear blue border matching reference screenshot */}
      <div className="bg-white/95 backdrop-blur-md rounded-2xl border-2 border-[#0755F5] shadow-lg shadow-blue-900/15 py-1 px-0.5 flex items-center justify-between">
        
        {/* 1. হোম (Home) */}
        <button
          onClick={() => onSelectTab('home')}
          className="flex-1 flex flex-col items-center justify-center py-0.5 transition-all group relative cursor-pointer"
        >
          <Home className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
            activeTab === 'home' ? 'text-[#0755F5]' : 'text-[#061B59]/70 group-hover:text-[#0755F5]'
          }`} />
          <span className={`text-[10px] sm:text-[11px] font-bold mt-0.5 transition-colors leading-none ${
            activeTab === 'home' ? 'text-[#0755F5]' : 'text-[#061B59]/80 group-hover:text-[#0755F5]'
          }`}>
            হোম
          </span>
          {/* Active Blue Bottom Underline Bar matching reference screenshot */}
          {activeTab === 'home' && (
            <div className="w-6 sm:w-8 h-[2px] sm:h-[2.5px] bg-[#0755F5] rounded-full mt-0.5" />
          )}
        </button>

        {/* Divider 1 */}
        <div className="h-6 w-[1px] bg-slate-200" />

        {/* 2. সেবা সমূহ (Services) */}
        <button
          onClick={() => onSelectTab('services')}
          className="flex-1 flex flex-col items-center justify-center py-0.5 transition-all group relative cursor-pointer"
        >
          <LayoutGrid className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
            activeTab === 'services' ? 'text-[#0755F5]' : 'text-[#061B59]/70 group-hover:text-[#0755F5]'
          }`} />
          <span className={`text-[10px] sm:text-[11px] font-bold mt-0.5 transition-colors leading-none ${
            activeTab === 'services' ? 'text-[#0755F5]' : 'text-[#061B59]/80 group-hover:text-[#0755F5]'
          }`}>
            সেবা সমূহ
          </span>
          {activeTab === 'services' && (
            <div className="w-6 sm:w-8 h-[2px] sm:h-[2.5px] bg-[#0755F5] rounded-full mt-0.5" />
          )}
        </button>

        {/* Divider 2 */}
        <div className="h-5 w-[1px] bg-slate-200" />

        {/* 3. পরিচিতি (About) */}
        <button
          onClick={() => onSelectTab('about')}
          className="flex-1 flex flex-col items-center justify-center py-0.5 transition-all group relative cursor-pointer"
        >
          <Info className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
            activeTab === 'about' ? 'text-[#0755F5]' : 'text-[#061B59]/70 group-hover:text-[#0755F5]'
          }`} />
          <span className={`text-[10px] sm:text-[11px] font-bold mt-0.5 transition-colors leading-none ${
            activeTab === 'about' ? 'text-[#0755F5]' : 'text-[#061B59]/80 group-hover:text-[#0755F5]'
          }`}>
            পরিচিতি
          </span>
          {activeTab === 'about' && (
            <div className="w-6 sm:w-8 h-[2px] sm:h-[2.5px] bg-[#0755F5] rounded-full mt-0.5" />
          )}
        </button>

        {/* Divider 3 */}
        <div className="h-5 w-[1px] bg-slate-200" />

        {/* 4. যোগাযোগ (Contact) */}
        <button
          onClick={() => onSelectTab('contact')}
          className="flex-1 flex flex-col items-center justify-center py-0.5 transition-all group relative cursor-pointer"
        >
          <Mail className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors ${
            activeTab === 'contact' ? 'text-[#0755F5]' : 'text-[#061B59]/70 group-hover:text-[#0755F5]'
          }`} />
          <span className={`text-[10px] sm:text-[11px] font-bold mt-0.5 transition-colors leading-none ${
            activeTab === 'contact' ? 'text-[#0755F5]' : 'text-[#061B59]/80 group-hover:text-[#0755F5]'
          }`}>
            যোগাযোগ
          </span>
          {activeTab === 'contact' && (
            <div className="w-6 sm:w-8 h-[2px] sm:h-[2.5px] bg-[#0755F5] rounded-full mt-0.5" />
          )}
        </button>

      </div>
    </nav>
  );
}
