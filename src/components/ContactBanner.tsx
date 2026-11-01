import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';

interface ContactBannerProps {
  onOpenContact: () => void;
}

export function ContactBanner({ onOpenContact }: ContactBannerProps) {
  return (
    <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 mt-8 sm:mt-12">
      {/* Banner Container with Blue Gradient matching reference screenshot */}
      <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0055F5] via-[#0088FF] to-[#00C8FF] p-4 sm:p-6 md:p-8 overflow-hidden shadow-xl shadow-blue-500/20 border border-white/30 text-white">
        
        {/* Subtle Background Glow Circles */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-48 h-48 bg-blue-900/30 rounded-full blur-xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
          
          {/* Left: Rocket Illustration & Text Cluster */}
          <div className="flex items-center gap-3.5 sm:gap-5 w-full md:w-auto">
            
            {/* Small Rocket Illustration Blasting Off with Smoke/Clouds */}
            <div className="relative w-14 h-14 sm:w-18 sm:h-18 shrink-0 flex items-center justify-center">
              {/* Rocket Cloud Base */}
              <div className="absolute bottom-0 inset-x-0 h-5 bg-white/30 rounded-full blur-xs" />
              
              {/* Rocket SVG */}
              <svg 
                className="w-12 h-12 sm:w-16 sm:h-16 transform -rotate-12 drop-shadow-md animate-pulse" 
                viewBox="0 0 64 64" 
                fill="none" 
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Smoke Trail */}
                <circle cx="20" cy="52" r="5" fill="white" fillOpacity="0.8" />
                <circle cx="26" cy="54" r="6" fill="white" fillOpacity="0.9" />
                <circle cx="16" cy="48" r="4" fill="white" fillOpacity="0.7" />
                
                {/* Fire Exhaust */}
                <path d="M26 44 L20 54 L32 48 Z" fill="#FFA500" />
                <path d="M27 45 L23 52 L30 48 Z" fill="#FFFF00" />
                
                {/* Rocket Body */}
                <path d="M24 38 C26 26 38 14 50 10 C46 22 34 34 24 38 Z" fill="white" />
                
                {/* Rocket Nose / Tip */}
                <path d="M46 14 C48 12 50 10 50 10 C50 10 48 12 46 14 Z" fill="#00C8FF" />
                
                {/* Rocket Wings */}
                <path d="M24 38 L16 38 L22 30 Z" fill="#0755F5" />
                <path d="M34 26 L38 18 L38 26 Z" fill="#0755F5" />
                
                {/* Rocket Window */}
                <circle cx="36" cy="22" r="4" fill="#0755F5" stroke="#00C8FF" strokeWidth="1.5" />
              </svg>
            </div>

            {/* Text Cluster */}
            <div className="flex-1">
              <h3 className="text-base sm:text-xl md:text-2xl font-black text-white leading-tight drop-shadow-sm">
                চলুন একসাথে কিছু অসাধারণ তৈরি করি!
              </h3>
              <p className="text-xs sm:text-sm font-medium text-white/95 mt-1 leading-normal">
                আপনার প্রয়োজনকে বাস্তবে রূপ দিতে আজই যোগাযোগ করুন।
              </p>
            </div>

          </div>

          {/* Right: Contact Button */}
          <div className="w-full md:w-auto shrink-0 flex justify-end">
            <button
              onClick={onOpenContact}
              className="w-full md:w-auto inline-flex items-center justify-center gap-2 bg-white hover:bg-slate-50 text-[#0755F5] font-black text-xs sm:text-sm px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-full shadow-lg shadow-blue-900/20 active:scale-95 transition-all cursor-pointer group"
            >
              <span>যোগাযোগ করুন</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </div>

        </div>
      </div>
    </section>
  );
}
