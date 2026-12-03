import React from 'react';
import { ArrowRight, MessageCircleMore, Globe, Code2, Rocket } from 'lucide-react';

interface HeroSectionProps {
  onOpenDirectTalk: () => void;
}

export function HeroSection({ onOpenDirectTalk }: HeroSectionProps) {
  return (
    <section className="relative w-full overflow-hidden pt-4 pb-8 sm:pt-8 sm:pb-12">
      {/* Flowing Light Sky-Blue Wave Background matching reference image */}
      <div className="absolute inset-0 bg-gradient-to-br from-[#F6FAFF] via-[#E9F3FF] to-[#D9EBFF] pointer-events-none" />
      <div className="absolute -top-24 -right-20 w-80 h-80 sm:w-[460px] sm:h-[460px] rounded-full bg-[#00C8FF]/15 blur-3xl pointer-events-none" />
      <div className="absolute top-12 -left-24 w-72 h-72 rounded-full bg-[#0755F5]/10 blur-3xl pointer-events-none" />
      <svg
        className="absolute bottom-0 inset-x-0 w-full h-28 sm:h-40 text-white pointer-events-none"
        viewBox="0 0 1440 160"
        preserveAspectRatio="none"
      >
        <path
          d="M0,100 C320,160 660,10 1080,85 C1260,120 1380,95 1440,70 L1440,160 L0,160 Z"
          fill="currentColor"
          fillOpacity="0.85"
        />
        <path
          d="M0,125 C380,45 860,155 1440,95 L1440,160 L0,160 Z"
          fill="currentColor"
        />
      </svg>

      {/* Subtle Dotted Matrix Accents */}
      <div
        className="hidden sm:block absolute top-14 right-[42%] w-20 h-16 opacity-30 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#0755F5 1.8px, transparent 1.8px)',
          backgroundSize: '10px 10px'
        }}
      />
      <div
        className="absolute bottom-14 right-6 w-20 h-10 opacity-35 pointer-events-none"
        style={{
          backgroundImage: 'radial-gradient(#0755F5 1.8px, transparent 1.8px)',
          backgroundSize: '10px 10px'
        }}
      />

      {/* Main Hero Content Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 flex flex-row items-center justify-between gap-2 sm:gap-8">
        
        {/* Left Column: Badge, Bengali Heading, Subtext & Direct Talk CTA */}
        <div className="flex-1 min-w-0 max-w-[58%] sm:max-w-xl space-y-2.5 sm:space-y-4">
          <div className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#0755F5] to-[#1D82FF] text-white text-[10px] sm:text-xs font-bold px-3 sm:px-4 py-1 sm:py-1.5 rounded-full shadow-md shadow-blue-500/25">
            <Rocket className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">Custom Website Development</span>
          </div>

          <h1 className="text-[20px] min-[375px]:text-[22px] sm:text-4xl lg:text-5xl font-black text-[#061B59] leading-[1.2] tracking-tight">
            আপনার স্বপ্নের
            <br />
            ওয়েবসাইট তৈরি করুন
            <br />
            <span className="text-[#0755F5]">আমাদের সাথে</span>
          </h1>

          <p className="text-[11px] sm:text-sm md:text-base font-medium text-[#061B59]/80 leading-relaxed max-w-md">
            আপনার ব্যবসার জন্য কেমন ওয়েবসাইট প্রয়োজন?
            <br className="hidden sm:inline" /> আমাদের সাথে সরাসরি কথা বলুন।
          </p>

          <div className="pt-1 sm:pt-2">
            <button
              type="button"
              onClick={onOpenDirectTalk}
              className="inline-flex items-center gap-1.5 sm:gap-2.5 bg-gradient-to-r from-[#0755F5] via-[#0077FF] to-[#00AEFF] hover:brightness-105 active:scale-95 text-white font-bold text-[11px] sm:text-sm md:text-base px-4 sm:px-6 py-2.5 sm:py-3.5 rounded-full shadow-lg shadow-blue-500/35 transition-all cursor-pointer group whitespace-nowrap"
            >
              <MessageCircleMore className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
              <span>কথা বলুন আমাদের সাথে</span>
              <ArrowRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 transition-transform group-hover:translate-x-1 shrink-0" />
            </button>
          </div>
        </div>

        {/* Right Column: Laptop Showcase Visual + Floating Tech Badges */}
        <div className="w-[42%] sm:w-[44%] md:w-[46%] flex items-center justify-center relative py-4 shrink-0">
          <div className="relative w-full max-w-[175px] sm:max-w-[300px] md:max-w-[400px]">
            
            {/* Floating Code Badge Top-Left */}
            <div className="absolute -top-3 left-1 sm:-top-5 sm:left-6 z-20 w-8 h-8 sm:w-12 sm:h-12 rounded-xl bg-gradient-to-br from-[#0755F5] to-[#0099FF] text-white shadow-lg shadow-blue-500/30 flex items-center justify-center -rotate-6">
              <Code2 className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>

            {/* Floating W/CMS Badge Top-Right */}
            <div className="absolute -top-2 -right-1 sm:-top-4 sm:right-2 z-20 w-8 h-8 sm:w-12 sm:h-12 rounded-xl bg-white border border-blue-100 shadow-lg flex items-center justify-center rotate-6">
              <span className="font-serif font-black text-sm sm:text-xl text-[#0755F5] border-2 border-[#0755F5] rounded-full w-6 h-6 sm:w-8 sm:h-8 flex items-center justify-center leading-none">
                W
              </span>
            </div>

            {/* Floating Globe Badge Bottom-Right */}
            <div className="absolute -bottom-2 -right-1 sm:bottom-2 sm:right-0 z-20 w-8 h-8 sm:w-11 sm:h-11 rounded-xl bg-white border border-blue-100 shadow-lg flex items-center justify-center text-[#0755F5]">
              <Globe className="w-4 h-4 sm:w-6 sm:h-6" />
            </div>

            {/* Angled Laptop Body */}
            <div className="relative bg-slate-900 rounded-xl sm:rounded-2xl p-1.5 sm:p-2.5 shadow-2xl border border-slate-700 transform -rotate-3 hover:rotate-0 transition-transform duration-300">
              {/* Screen Top Bar */}
              <div className="flex items-center justify-between px-1.5 pb-1 border-b border-slate-800">
                <div className="flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                </div>
                <span className="text-[6px] sm:text-[9px] text-slate-400 font-mono">webcodestudio</span>
              </div>

              {/* Screen Inner Website Preview */}
              <div className="mt-1 sm:mt-1.5 rounded-lg overflow-hidden bg-gradient-to-br from-[#062473] via-[#0755F5] to-[#00B4FF] p-2 sm:p-4 text-white aspect-[16/10] flex flex-col justify-between relative">
                <div className="flex items-center justify-between">
                  <img src="/logo.png" alt="WC" className="h-3.5 sm:h-6 w-auto bg-white rounded px-1 py-0.5 object-contain" />
                  <div className="flex gap-1">
                    <span className="w-4 sm:w-8 h-1 rounded-full bg-white/40" />
                    <span className="w-4 sm:w-8 h-1 rounded-full bg-white/40" />
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5 items-center my-auto">
                  <div className="col-span-3 space-y-1">
                    <div className="text-[8px] sm:text-xs md:text-sm font-black leading-tight">
                      Grow Your Business With Us
                    </div>
                    <div className="h-1 w-10 sm:w-16 bg-cyan-300/80 rounded-full" />
                    <div className="inline-block bg-white text-[#0755F5] text-[6px] sm:text-[8px] font-black px-1.5 sm:px-2.5 py-0.5 rounded-full">
                      Launch Now
                    </div>
                  </div>
                  <div className="col-span-2 bg-white/95 rounded-md p-1 sm:p-1.5 shadow-md space-y-1">
                    <div className="h-1.5 bg-blue-500 rounded-full w-3/4" />
                    <div className="h-5 sm:h-8 bg-blue-100 rounded flex items-center justify-center">
                      <div className="w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-[#0755F5]/20" />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Laptop Silver Base */}
            <div className="w-[112%] -ml-[6%] h-2 sm:h-3 bg-gradient-to-r from-slate-300 via-slate-100 to-slate-400 rounded-b-xl shadow-md border-t border-white transform -rotate-2">
              <div className="w-10 sm:w-16 h-0.5 sm:h-1 bg-slate-400/70 rounded-full mx-auto mt-0.5" />
            </div>

          </div>
        </div>

      </div>
    </section>
  );
}
