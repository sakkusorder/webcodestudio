import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { ShowcaseProject, sanitizeImageUrl } from '../data/projectsStore';

interface ProjectsShowcaseProps {
  projects: ShowcaseProject[];
  onSelectProject: (project: ShowcaseProject) => void;
}

export function ProjectsShowcase({ projects, onSelectProject }: ProjectsShowcaseProps) {
  const activeProjects = (Array.isArray(projects) ? projects : []).filter(
    (p) => p && p.status !== 'Inactive'
  );
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activePage, setActivePage] = useState(0);
  const [pageCount, setPageCount] = useState(1);
  const [canScroll, setCanScroll] = useState(false);

  const measureOverflow = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const scrollable = maxScroll > 8;
    setCanScroll(scrollable);
    if (!scrollable) {
      setPageCount(1);
      setActivePage(0);
      return;
    }
    const pages = Math.max(2, Math.ceil(el.scrollWidth / Math.max(1, el.clientWidth)));
    setPageCount(pages);
    const ratio = el.scrollLeft / maxScroll;
    setActivePage(Math.min(pages - 1, Math.round(ratio * (pages - 1))));
  }, []);

  useEffect(() => {
    measureOverflow();
    const el = scrollRef.current;
    if (!el) return;
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measureOverflow) : null;
    observer?.observe(el);
    window.addEventListener('resize', measureOverflow);
    return () => {
      observer?.disconnect();
      window.removeEventListener('resize', measureOverflow);
    };
  }, [activeProjects.length, measureOverflow]);

  const scrollByDirection = (dir: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(200, el.clientWidth * 0.72);
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) return;

    if (dir === 'next') {
      const nextLeft = el.scrollLeft + step >= maxScroll - 8 ? 0 : el.scrollLeft + step;
      el.scrollTo({ left: nextLeft, behavior: 'smooth' });
    } else {
      const prevLeft = el.scrollLeft - step <= 8 ? maxScroll : el.scrollLeft - step;
      el.scrollTo({ left: prevLeft, behavior: 'smooth' });
    }
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || pageCount <= 1) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setActivePage(0);
      return;
    }
    const ratio = el.scrollLeft / maxScroll;
    setActivePage(Math.min(pageCount - 1, Math.round(ratio * (pageCount - 1))));
  };

  const jumpToPage = (pageIdx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = pageCount <= 1 ? 0 : (pageIdx / (pageCount - 1)) * maxScroll;
    el.scrollTo({ left: target, behavior: 'smooth' });
    setActivePage(pageIdx);
  };

  return (
    <section id="projects-section" className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-2 sm:pt-4 pb-2 scroll-mt-20">
      {/* Refined Editorial Section Header */}
      <div className="text-center space-y-1 mb-3.5 sm:mb-5">
        <div className="text-[11px] sm:text-xs font-extrabold tracking-[0.18em] uppercase text-[#0755F5]">
          Selected Client Portfolio
        </div>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#061B59] tracking-tight [text-wrap:balance]">
          আমাদের গড়া{' '}
          <span className="bg-gradient-to-r from-[#0755F5] to-[#00A3FF] bg-clip-text text-transparent">
            আধুনিক ওয়েব পোর্টফোলিও
          </span>
        </h2>

        <div className="flex items-center justify-center gap-3 pt-0.5">
          <div className="h-[1.5px] w-10 sm:w-20 bg-gradient-to-r from-transparent to-[#0755F5]/60" />
          <span className="text-xs sm:text-sm font-bold text-[#061B59]/75">Live Client Platforms</span>
          <div className="h-[1.5px] w-10 sm:w-20 bg-gradient-to-l from-transparent to-[#0755F5]/60" />
        </div>
      </div>

      {/* Snug Showcase Stage Container */}
      {activeProjects.length === 0 ? (
        <div className="max-w-3xl mx-auto text-center py-7 px-4 bg-[#F5F9FF] rounded-3xl border border-blue-200/70 shadow-xs">
          <p className="text-sm font-bold text-[#061B59]">এখনো কোনো ব্র্যান্ড প্রদর্শনের জন্য যুক্ত করা হয়নি।</p>
          <p className="text-xs text-slate-500 mt-1">শীঘ্রই আমাদের নতুন প্রজেক্টসমূহ এখানে যুক্ত করা হবে।</p>
        </div>
      ) : (
        <div
          className="relative max-w-4xl mx-auto rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#F4F9FF] via-white to-[#EEF5FF] border border-[#0755F5]/20 shadow-[0_10px_30px_rgba(7,85,245,0.09)] px-2 sm:px-4 pt-3 pb-3.5 sm:pt-4 sm:pb-4 overflow-hidden"
        >
          {/* Subtle Ambient Radial Glow */}
          <div className="absolute inset-x-1/4 top-1/2 -translate-y-1/2 h-24 bg-[#00C8FF]/10 blur-2xl rounded-full pointer-events-none" />

          <div className="relative z-10 flex items-center gap-1 sm:gap-2">
            {/* Left Arrow Button */}
            {canScroll && (
              <button
                type="button"
                onClick={() => scrollByDirection('prev')}
                className="shrink-0 z-10 min-w-[38px] min-h-[38px] sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#0755F5] text-[#061B59] hover:text-white border border-blue-200/80 hover:border-[#0755F5] shadow-sm shadow-blue-900/10 flex items-center justify-center active:scale-90 transition-all cursor-pointer"
                aria-label="পূর্ববর্তী প্রজেক্ট"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}

            {/* Scrollable Row of Circular Logo Medallions */}
            <div
              ref={scrollRef}
              onScroll={handleScroll}
              className={`flex-1 flex items-center ${
                canScroll ? 'justify-start' : 'justify-center sm:justify-evenly'
              } gap-2.5 min-[390px]:gap-3.5 sm:gap-4 overflow-x-auto px-1.5 sm:px-3 py-1.5 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden`}
            >
              {activeProjects.map((project) => (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => onSelectProject(project)}
                  title={`${project.name} — লাইভ ওয়েবসাইট ও অর্ডার অপশন দেখুন`}
                  aria-label={`${project.name} ভিজিট বা অর্ডার করুন`}
                  className="snap-center shrink-0 w-[68px] h-[68px] min-[390px]:w-[74px] min-[390px]:h-[74px] sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full p-[2.5px] bg-gradient-to-br from-[#0755F5]/25 via-[#00C8FF]/20 to-blue-100 hover:from-[#0755F5] hover:to-[#00C8FF] shadow-[0_6px_18px_rgba(7,85,245,0.12)] hover:shadow-[0_12px_26px_rgba(7,85,245,0.24)] hover:-translate-y-1 active:scale-95 transition-all duration-200 cursor-pointer group"
                >
                  <span className="w-full h-full rounded-full bg-white p-2 sm:p-2.5 flex items-center justify-center overflow-hidden">
                    <img
                      src={sanitizeImageUrl(project.logoUrl)}
                      alt={project.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain rounded-full transition-transform duration-200 group-hover:scale-105"
                      onError={(e) => {
                        const target = e.currentTarget;
                        target.style.display = 'none';
                        const fallback = target.nextElementSibling as HTMLElement | null;
                        if (fallback) fallback.style.display = 'flex';
                      }}
                    />
                    <span
                      style={{ display: 'none' }}
                      className="w-full h-full rounded-full bg-blue-50 text-[#0755F5] font-black text-xs sm:text-sm items-center justify-center text-center px-1"
                    >
                      {project.name.slice(0, 8)}
                    </span>
                  </span>
                </button>
              ))}
            </div>

            {/* Right Arrow Button */}
            {canScroll && (
              <button
                type="button"
                onClick={() => scrollByDirection('next')}
                className="shrink-0 z-10 min-w-[38px] min-h-[38px] sm:w-10 sm:h-10 rounded-full bg-white hover:bg-[#0755F5] text-[#061B59] hover:text-white border border-blue-200/80 hover:border-[#0755F5] shadow-sm shadow-blue-900/10 flex items-center justify-center active:scale-90 transition-all cursor-pointer"
                aria-label="পরবর্তী প্রজেক্ট"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            )}
          </div>

          {/* Elongated Active Pagination Indicator Dots */}
          {canScroll && pageCount > 1 && (
            <div className="relative z-10 flex justify-center items-center gap-2 mt-1.5">
              {Array.from({ length: pageCount }).map((_, idx) => {
                const isCurrent = idx === activePage;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToPage(idx)}
                    className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                      isCurrent
                        ? 'w-6 bg-gradient-to-r from-[#0755F5] to-[#00C8FF]'
                        : 'w-2 bg-blue-200 hover:bg-blue-400'
                    }`}
                    aria-label={`Page ${idx + 1}`}
                  />
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Refined Instruction Bar */}
      <div className="mt-3 max-w-2xl mx-auto">
        <div className="bg-[#F2F7FF] border border-blue-100 rounded-2xl px-3.5 py-2 flex items-center justify-center gap-2 text-center">
          <span className="w-5 h-5 rounded-full bg-[#0755F5] text-white flex items-center justify-center shrink-0">
            <Info className="w-3 h-3" />
          </span>
          <p className="text-[11px] sm:text-xs font-semibold text-[#061B59]/85 leading-snug">
            যেকোনো ব্র্যান্ড লোগোতে ট্যাপ করে লাইভ ওয়েবসাইট ভিজিট করুন অথবা অনুরূপ কাস্টম সল্যুশন অর্ডার করুন।
          </p>
        </div>
      </div>
    </section>
  );
}
