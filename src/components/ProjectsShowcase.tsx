import React, { useState, useRef } from 'react';
import { ChevronLeft, ChevronRight, Info } from 'lucide-react';
import { ShowcaseProject } from '../data/projectsStore';

interface ProjectsShowcaseProps {
  projects: ShowcaseProject[];
  onSelectProject: (project: ShowcaseProject) => void;
}

export function ProjectsShowcase({ projects, onSelectProject }: ProjectsShowcaseProps) {
  const activeProjects = projects.filter(p => p.status !== 'Inactive');
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [activePage, setActivePage] = useState(0);

  // Number of dots based on project count (at least 1, typically 3 for visual parity or proportional)
  const totalPages = Math.max(1, Math.ceil(activeProjects.length / 5));

  const scrollByDirection = (dir: 'prev' | 'next') => {
    const el = scrollRef.current;
    if (!el) return;
    const step = Math.max(220, el.clientWidth * 0.75);
    const nextLeft = dir === 'next' ? el.scrollLeft + step : el.scrollLeft - step;
    el.scrollTo({ left: nextLeft, behavior: 'smooth' });
  };

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || totalPages <= 1) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    if (maxScroll <= 0) {
      setActivePage(0);
      return;
    }
    const ratio = el.scrollLeft / maxScroll;
    setActivePage(Math.min(totalPages - 1, Math.round(ratio * (totalPages - 1))));
  };

  const jumpToPage = (pageIdx: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    const target = totalPages <= 1 ? 0 : (pageIdx / (totalPages - 1)) * maxScroll;
    el.scrollTo({ left: target, behavior: 'smooth' });
    setActivePage(pageIdx);
  };

  const dotCount = Math.max(3, totalPages);

  return (
    <section id="projects-section" className="w-full max-w-6xl mx-auto px-3 sm:px-6 pt-6 sm:pt-10 pb-4 scroll-mt-20">
      {/* Section Header matching reference screenshot */}
      <div className="text-center space-y-2 mb-6 sm:mb-8">
        <span className="inline-block bg-gradient-to-r from-[#0755F5] to-[#00A6FF] text-white text-[11px] sm:text-xs font-bold px-4 py-1 rounded-full shadow-sm">
          Our Projects
        </span>

        <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#061B59] tracking-tight">
          আমাদের তৈরি করা <span className="text-[#0755F5]">প্রজেক্টসমূহ</span>
        </h2>

        <div className="flex items-center justify-center gap-3 pt-0.5">
          <div className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#0755F5]/60" />
          <span className="text-xs sm:text-sm font-bold text-[#061B59]/80">Our Recent Works</span>
          <div className="h-[1.5px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#0755F5]/60" />
        </div>
      </div>

      {/* Circular Logos Carousel */}
      {activeProjects.length === 0 ? (
        <div className="text-center py-10 px-4 bg-white rounded-3xl border border-blue-100 shadow-xs">
          <p className="text-sm font-bold text-[#061B59]">এখনো কোনো প্রজেক্ট আপলোড করা হয়নি।</p>
          <p className="text-xs text-slate-500 mt-1">অ্যাডমিন প্যানেল থেকে নতুন প্রজেক্টের লোগো ও ওয়েবসাইট লিংক আপলোড করুন।</p>
        </div>
      ) : (
        <div className="relative flex items-center">
          {/* Left Arrow Button */}
          <button
            type="button"
            onClick={() => scrollByDirection('prev')}
            className="shrink-0 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-blue-50 border border-blue-100 shadow-md flex items-center justify-center text-[#061B59] hover:text-[#0755F5] active:scale-90 transition-all cursor-pointer"
            aria-label="Previous projects"
          >
            <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>

          {/* Scrollable Row of Circular Logo Buttons */}
          <div
            ref={scrollRef}
            onScroll={handleScroll}
            className="flex-1 flex items-center justify-start sm:justify-center gap-3 sm:gap-5 overflow-x-auto px-2.5 sm:px-4 py-4 scroll-smooth snap-x snap-mandatory [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          >
            {activeProjects.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => onSelectProject(project)}
                title={`${project.name} — ওয়েবসাইট ও অর্ডার অপশন দেখুন`}
                aria-label={`${project.name} ওপেন বা অর্ডার করুন`}
                className="snap-center shrink-0 w-[68px] h-[68px] min-[390px]:w-[74px] min-[390px]:h-[74px] sm:w-24 sm:h-24 md:w-28 md:h-28 rounded-full bg-white border border-blue-100/90 shadow-[0_6px_22px_rgba(7,85,245,0.12)] hover:shadow-[0_10px_28px_rgba(7,85,245,0.25)] hover:border-[#0755F5] hover:-translate-y-1 active:scale-95 p-2 sm:p-3 flex items-center justify-center transition-all cursor-pointer overflow-hidden group"
              >
                <img
                  src={project.logoUrl}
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
              </button>
            ))}
          </div>

          {/* Right Arrow Button */}
          <button
            type="button"
            onClick={() => scrollByDirection('next')}
            className="shrink-0 z-10 w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white hover:bg-blue-50 border border-blue-100 shadow-md flex items-center justify-center text-[#061B59] hover:text-[#0755F5] active:scale-90 transition-all cursor-pointer"
            aria-label="Next projects"
          >
            <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>
      )}

      {/* Pagination Dots */}
      <div className="flex justify-center items-center gap-2 mt-1">
        {Array.from({ length: dotCount }).map((_, idx) => {
          const isCurrent = idx === (activePage % dotCount);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => jumpToPage(Math.min(idx, totalPages - 1))}
              className={`rounded-full transition-all cursor-pointer ${
                isCurrent ? 'w-2.5 h-2.5 bg-[#0755F5]' : 'w-2 h-2 bg-blue-200 hover:bg-blue-300'
              }`}
              aria-label={`Page ${idx + 1}`}
            />
          );
        })}
      </div>

      {/* Info Hint Bar matching reference screenshot */}
      <div className="mt-5 max-w-2xl mx-auto">
        <div className="bg-[#EEF4FF] border border-blue-100 rounded-full px-4 py-2.5 flex items-center justify-center gap-2 text-center shadow-2xs">
          <span className="w-4 h-4 sm:w-5 sm:h-5 rounded-full bg-[#0755F5] text-white flex items-center justify-center shrink-0">
            <Info className="w-3 h-3" />
          </span>
          <p className="text-[11px] sm:text-xs font-semibold text-[#061B59]/80">
            প্রজেক্টের লোগোতে ক্লিক করলে ওয়েবসাইট ওপেন ও অর্ডার করার অপশন খুলবে।
          </p>
        </div>
      </div>
    </section>
  );
}
