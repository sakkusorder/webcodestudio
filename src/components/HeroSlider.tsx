import React, { useState, useEffect, useRef } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight, Sparkles, Code2, Cpu, Laptop, ShieldCheck } from 'lucide-react';

interface HeroSliderProps {
  onExploreServices: () => void;
  onCustomOrder: () => void;
  onExploreTemplates: () => void;
}

export function HeroSlider({ onExploreServices, onCustomOrder, onExploreTemplates }: HeroSliderProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const touchEndX = useRef<number | null>(null);

  const slides = [
    {
      id: 1,
      badge: 'OFFICIAL WEB STUDIO',
      title: 'Web Code Studio',
      tagline: 'We Design • We Code • We Grow',
      bengaliHeading: 'আপনার স্বপ্নের ওয়েবসাইট এখন আরও সহজ, আরও পেশাদারভাবে!',
      buttonText: 'সেবা সমূহ দেখুন',
      action: onExploreServices,
      theme: 'from-[#030e2e] via-[#061B59] to-[#041d6b]',
      glowColor: 'rgba(0, 200, 255, 0.35)',
      illustration: 'laptop-code'
    },
    {
      id: 2,
      badge: 'CUSTOM DEVELOPMENT',
      title: 'Custom Website Solutions',
      tagline: 'Scalable • Secure • High Performance',
      bengaliHeading: 'আপনার ব্যবসার অনন্য প্রয়োজন অনুযায়ী কাস্টমাইজড ওয়েবসাইট!',
      buttonText: 'কাস্টম অর্ডার করুন',
      action: onCustomOrder,
      theme: 'from-[#021338] via-[#061f6d] to-[#0a389c]',
      glowColor: 'rgba(7, 85, 245, 0.4)',
      illustration: 'custom-dev'
    },
    {
      id: 3,
      badge: 'E-COMMERCE & DROPSHIPPING',
      title: 'High-Converting Stores',
      tagline: 'Fast Checkout • Automated Gateway',
      bengaliHeading: 'বিকাশ, নগদ, কার্ডসহ হাই-কনভার্টিং আধুনিক অনলাইন শপ!',
      buttonText: 'মার্কেটপ্লেস দেখুন',
      action: onExploreTemplates,
      theme: 'from-[#02182b] via-[#043366] to-[#00509d]',
      glowColor: 'rgba(0, 220, 255, 0.35)',
      illustration: 'ecommerce'
    },
    {
      id: 4,
      badge: 'ENTERPRISE & PORTAL',
      title: 'Superfast & SEO Ready',
      tagline: 'Clean Code • 99.9% Uptime • Full Control',
      bengaliHeading: 'নিউজ পোর্টাল, হাসপাতাল ও ক্লিনিকের বিশেষায়িত ওয়েব সল্যুশন!',
      buttonText: 'যোগাযোগ করুন',
      action: onExploreServices,
      theme: 'from-[#040e30] via-[#082269] to-[#0d3b94]',
      glowColor: 'rgba(0, 200, 255, 0.4)',
      illustration: 'portal'
    }
  ];

  // Auto-play timer (5 seconds)
  useEffect(() => {
    if (isPaused) return;
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [isPaused, slides.length]);

  const handleNext = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const handlePrev = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  // Touch Swipe Handlers for mobile
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.targetTouches[0].clientX;
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    touchEndX.current = e.targetTouches[0].clientX;
  };

  const handleTouchEnd = () => {
    if (!touchStartX.current || !touchEndX.current) return;
    const distance = touchStartX.current - touchEndX.current;
    const minSwipeDistance = 45;

    if (distance > minSwipeDistance) {
      handleNext();
    } else if (distance < -minSwipeDistance) {
      handlePrev();
    }
    touchStartX.current = null;
    touchEndX.current = null;
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 mt-3 sm:mt-4">
      {/* Slider Container with Clearly Visible Blue Border & Rounded Corners matching reference */}
      <div
        className="relative w-full rounded-2xl sm:rounded-3xl border-2 sm:border-[2.5px] border-[#0755F5] overflow-hidden shadow-xl shadow-blue-900/20 select-none group"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {/* Slides Track */}
        <div className="relative min-h-[240px] sm:min-h-[280px] md:min-h-[340px] w-full flex items-center">
          {slides.map((slide, index) => {
            const isActive = index === currentSlide;

            return (
              <div
                key={slide.id}
                className={`absolute inset-0 w-full h-full bg-gradient-to-br ${slide.theme} transition-all duration-700 ease-out flex items-center ${
                  isActive ? 'opacity-100 z-10 scale-100' : 'opacity-0 z-0 scale-95 pointer-events-none'
                }`}
              >
                {/* Futuristic Cyber Background Grid & Glowing Orbs */}
                <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#00C8FF_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none" />
                <div 
                  className="absolute -top-20 -right-20 w-80 h-80 rounded-full blur-3xl pointer-events-none transition-all duration-1000"
                  style={{ background: slide.glowColor }}
                />
                <div 
                  className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full blur-3xl pointer-events-none opacity-40"
                  style={{ background: '#0755F5' }}
                />

                {/* Curved Cyber Light Wave in the background matching reference */}
                <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#00C8FF]/15 via-transparent to-transparent pointer-events-none" />
                <svg className="absolute bottom-0 inset-x-0 w-full h-16 opacity-40 text-[#00C8FF] pointer-events-none" viewBox="0 0 1000 100" preserveAspectRatio="none">
                  <path d="M0,60 C300,10 700,90 1000,30 L1000,100 L0,100 Z" fill="currentColor" opacity="0.2" />
                  <path d="M0,80 C400,20 600,80 1000,50 L1000,100 L0,100 Z" fill="currentColor" opacity="0.3" />
                </svg>

                {/* Slide Inner Grid - Responsive side-by-side on mobile matching screenshot */}
                <div className="relative z-10 w-full h-full px-3.5 sm:px-6 md:px-10 py-4 sm:py-6 md:py-8 flex flex-row items-center justify-between gap-2 sm:gap-4 md:gap-8">
                  
                  {/* Left Column: Heading, Tagline, Bengali Text, CTA Button */}
                  <div className="flex-1 min-w-0 max-w-[58%] sm:max-w-[56%] md:max-w-xl text-left flex flex-col justify-center space-y-1 sm:space-y-2 md:space-y-3 z-10">
                    
                    {/* Main slide heading */}
                    <h1 className="text-base sm:text-2xl md:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight drop-shadow-md">
                      {slide.title}
                    </h1>

                    {/* Tagline */}
                    <div className="flex items-center gap-1.5 sm:gap-2">
                      <div className="h-[1.5px] w-3 sm:w-6 bg-[#00C8FF] shrink-0" />
                      <p className="text-[8px] sm:text-xs md:text-sm font-semibold tracking-wider text-slate-200 truncate">
                        {slide.tagline}
                      </p>
                      <div className="h-[1.5px] w-3 sm:w-6 bg-[#00C8FF] shrink-0" />
                    </div>

                    {/* Bengali heading */}
                    <p className="text-[10px] sm:text-xs md:text-base font-bold text-[#E2F5FF] leading-snug drop-shadow-sm line-clamp-2 sm:line-clamp-none">
                      {slide.bengaliHeading}
                    </p>

                    {/* CTA Button matching the reference screenshot */}
                    <div className="pt-1 sm:pt-2">
                      <button
                        onClick={slide.action}
                        className="inline-flex items-center gap-1 sm:gap-2 bg-[#0755F5] hover:bg-[#0048df] active:scale-95 text-white font-bold text-[10px] sm:text-xs md:text-sm px-3 sm:px-5 md:px-6 py-1.5 sm:py-2.5 md:py-3 rounded-full border border-white/40 shadow-lg shadow-blue-500/40 hover:shadow-cyan-400/30 transition-all cursor-pointer group/btn"
                      >
                        <span>{slide.buttonText}</span>
                        <ArrowRight className="w-3 h-3 sm:w-4 sm:h-4 transition-transform group-hover/btn:translate-x-1" />
                      </button>
                    </div>

                  </div>

                  {/* Right Column: Visual Mockup (Laptop with code & WC Logo matching reference) */}
                  <div className="w-[42%] sm:w-[44%] md:w-auto flex-1 flex items-center justify-center relative min-h-[140px] sm:min-h-[180px] md:min-h-[220px] shrink-0">
                    
                    {slide.illustration === 'laptop-code' && (
                      <div className="relative w-full max-w-[150px] sm:max-w-[240px] md:max-w-[360px] flex items-center justify-center">
                        {/* Glow halo behind laptop */}
                        <div className="absolute inset-0 bg-gradient-to-r from-[#0755F5]/40 to-[#00C8FF]/40 rounded-full blur-xl sm:blur-2xl transform scale-90" />

                        {/* Angled Laptop Mockup with code & WC logo */}
                        <div className="relative w-full rounded-lg sm:rounded-xl bg-slate-900 border border-slate-700/80 shadow-2xl p-1.5 sm:p-2.5 pb-2.5 sm:pb-4 transform -rotate-1 sm:-rotate-2 hover:rotate-0 transition-transform duration-500">
                          {/* Laptop Screen Header */}
                          <div className="flex items-center justify-between pb-1 border-b border-slate-800 px-0.5 sm:px-1">
                            <div className="flex items-center gap-1 sm:gap-1.5">
                              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-rose-500" />
                              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-amber-500" />
                              <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-emerald-500" />
                            </div>
                            <span className="text-[7px] sm:text-[9px] text-slate-400 font-mono truncate max-w-[80px]">web-code-studio</span>
                          </div>

                          {/* Laptop Screen Body */}
                          <div className="grid grid-cols-2 gap-1 sm:gap-2 mt-1 sm:mt-2 bg-[#040C1E] p-1 sm:p-2 rounded sm:rounded-lg border border-slate-800 relative overflow-hidden">
                            {/* Left: Code syntax */}
                            <div className="font-mono text-[7px] sm:text-[9px] md:text-[10px] space-y-0.5 sm:space-y-1 text-slate-300 leading-tight">
                              <p className="text-purple-400">const <span className="text-cyan-300">app</span> = () =&gt; &#123;</p>
                              <p className="pl-1 sm:pl-2 text-emerald-400">&lt;<span className="text-blue-400">Studio</span></p>
                              <p className="pl-2 sm:pl-4 text-amber-300 hidden min-[360px]:block">code="pro"</p>
                              <p className="pl-2 sm:pl-4 text-emerald-300">grow=&#123;true&#125; /&gt;</p>
                              <p className="text-purple-400">&#125;;</p>
                            </div>

                            {/* Right: WC Logo floating card inside screen */}
                            <div className="bg-white/95 rounded sm:rounded-lg p-1 sm:p-2 flex flex-col items-center justify-center text-center shadow-md border border-blue-200">
                              <img src="/logo.png" alt="WC Logo" className="h-6 sm:h-9 md:h-10 w-auto object-contain mb-0.5" />
                              <span className="text-[7px] sm:text-[8px] md:text-[9px] font-black text-[#061B59] leading-tight">
                                WEB CODE <span className="text-[#0755F5]">STUDIO</span>
                              </span>
                            </div>
                          </div>

                          {/* Laptop Keyboard Base */}
                          <div className="w-[106%] -ml-[3%] h-1.5 sm:h-2.5 bg-gradient-to-r from-slate-700 via-slate-600 to-slate-700 rounded-b sm:rounded-b-lg mt-1 sm:mt-2 shadow-md relative">
                            <div className="w-8 sm:w-12 h-0.5 bg-slate-400 rounded-full mx-auto" />
                          </div>
                        </div>
                      </div>
                    )}

                    {slide.illustration === 'custom-dev' && (
                      <div className="relative w-full max-w-[150px] sm:max-w-[240px] md:max-w-[340px] flex items-center justify-center">
                        <div className="w-full bg-[#041235]/90 border border-blue-500/40 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xl backdrop-blur-md">
                          <div className="flex items-center gap-1.5 sm:gap-2 mb-1.5 sm:mb-3">
                            <div className="w-6 h-6 sm:w-8 sm:h-8 rounded-lg bg-blue-500/20 text-[#00C8FF] flex items-center justify-center shrink-0">
                              <Code2 className="w-3.5 h-3.5 sm:w-5 sm:h-5" />
                            </div>
                            <div className="min-w-0">
                              <h4 className="text-[10px] sm:text-xs font-bold text-white truncate">Full Stack Web</h4>
                              <p className="text-[8px] sm:text-[10px] text-slate-400">Tailored Architecture</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-1 sm:gap-2 text-[8px] sm:text-[10px] font-semibold text-slate-200">
                            <div className="p-1 sm:p-2 rounded bg-blue-900/40 border border-blue-500/20 flex items-center gap-1">
                              <Sparkles className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-cyan-400" />
                              <span className="truncate">React / Next</span>
                            </div>
                            <div className="p-1 sm:p-2 rounded bg-blue-900/40 border border-blue-500/20 flex items-center gap-1">
                              <ShieldCheck className="w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 text-emerald-400" />
                              <span className="truncate">SSL Security</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {slide.illustration === 'ecommerce' && (
                      <div className="relative w-full max-w-[150px] sm:max-w-[240px] md:max-w-[340px] flex items-center justify-center">
                        <div className="w-full bg-[#031d3d]/90 border border-cyan-500/40 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xl backdrop-blur-md">
                          <div className="flex items-center justify-between mb-1.5 sm:mb-3 border-b border-cyan-500/20 pb-1 sm:pb-2">
                            <span className="text-[9px] sm:text-xs font-bold text-white">Live Store</span>
                            <span className="text-[7px] sm:text-[10px] font-bold text-emerald-400 bg-emerald-500/20 px-1 sm:px-2 py-0.5 rounded-full">+48%</span>
                          </div>
                          <div className="space-y-1 sm:space-y-2 text-[8px] sm:text-[11px] text-slate-200">
                            <div className="flex items-center justify-between bg-blue-950/60 p-1 sm:p-2 rounded">
                              <span className="truncate">Auto Gateway</span>
                              <span className="text-[#00C8FF] font-bold">Active ✓</span>
                            </div>
                            <div className="flex items-center justify-between bg-blue-950/60 p-1 sm:p-2 rounded">
                              <span className="truncate">Courier Sync</span>
                              <span className="text-[#00C8FF] font-bold">Sync ✓</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {slide.illustration === 'portal' && (
                      <div className="relative w-full max-w-[150px] sm:max-w-[240px] md:max-w-[340px] flex items-center justify-center">
                        <div className="w-full bg-[#051842]/90 border border-blue-500/40 rounded-xl sm:rounded-2xl p-2 sm:p-4 shadow-2xl backdrop-blur-md">
                          <div className="flex items-center gap-1.5 mb-1 sm:mb-2">
                            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                            <span className="text-[9px] sm:text-xs font-bold text-white">100/100 PageSpeed</span>
                          </div>
                          <div className="grid grid-cols-3 gap-1 text-center text-[8px] sm:text-[10px]">
                            <div className="bg-blue-900/40 p-1 rounded border border-blue-400/20">
                              <div className="text-white font-bold">0.8s</div>
                              <div className="text-slate-400 text-[6px] sm:text-[8px]">Speed</div>
                            </div>
                            <div className="bg-blue-900/40 p-1 rounded border border-blue-400/20">
                              <div className="text-emerald-400 font-bold">99.9%</div>
                              <div className="text-slate-400 text-[6px] sm:text-[8px]">Uptime</div>
                            </div>
                            <div className="bg-blue-900/40 p-1 rounded border border-blue-400/20">
                              <div className="text-cyan-400 font-bold">#1</div>
                              <div className="text-slate-400 text-[6px] sm:text-[8px]">SEO</div>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                  </div>

                </div>
              </div>
            );
          })}
        </div>

        {/* Previous and Next Navigation Arrows (matching the reference screenshot circular dark glass with white border) */}
        <button
          onClick={handlePrev}
          className="absolute left-2.5 sm:left-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/80 shadow-md backdrop-blur-sm flex items-center justify-center transition-all active:scale-90 cursor-pointer"
          aria-label="Previous Slide"
        >
          <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </button>

        <button
          onClick={handleNext}
          className="absolute right-2.5 sm:right-4 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-black/60 hover:bg-black/80 text-white border border-white/80 shadow-md backdrop-blur-sm flex items-center justify-center transition-all active:scale-90 cursor-pointer"
          aria-label="Next Slide"
        >
          <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-white" />
        </button>

        {/* Four Pagination Dots at bottom center matching reference screenshot */}
        <div className="absolute bottom-3 left-0 right-0 z-20 flex justify-center items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              onClick={() => setCurrentSlide(idx)}
              className={`rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentSlide
                  ? 'w-6 sm:w-7 h-2 bg-[#00C8FF] shadow-md shadow-cyan-400/60'
                  : 'w-2 h-2 bg-white/60 hover:bg-white'
              }`}
              aria-label={`Go to slide ${idx + 1}`}
            />
          ))}
        </div>

      </div>
    </div>
  );
}
