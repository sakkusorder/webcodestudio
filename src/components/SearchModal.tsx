import React, { useState } from 'react';
import { Search, X, ArrowRight, MessageCircleMore } from 'lucide-react';
import { ShowcaseProject, sanitizeImageUrl } from '../data/projectsStore';

interface SearchModalProps {
  isOpen: boolean;
  projects: ShowcaseProject[];
  onClose: () => void;
  onSelectProject: (project: ShowcaseProject) => void;
  onOpenDirectTalk: () => void;
}

export function SearchModal({
  isOpen,
  projects,
  onClose,
  onSelectProject,
  onOpenDirectTalk
}: SearchModalProps) {
  const [query, setQuery] = useState('');

  if (!isOpen) return null;

  const activeProjects = projects.filter(p => p.status !== 'Inactive');
  const filtered = activeProjects.filter(p =>
    p.name.toLowerCase().includes(query.toLowerCase()) ||
    (p.category || '').toLowerCase().includes(query.toLowerCase()) ||
    (p.description || '').toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-16 sm:pt-20">
      <div
        className="fixed inset-0 bg-[#061B59]/65 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl max-w-lg w-full p-4 sm:p-6 shadow-2xl border border-blue-200 z-10 overflow-hidden max-h-[82vh] flex flex-col">
        <div className="relative flex items-center border-b border-slate-200 pb-3">
          <Search className="w-5 h-5 text-[#0755F5] absolute left-1" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ব্র্যান্ড বা প্রজেক্টের ধরন লিখে খুঁজুন..."
            className="w-full pl-9 pr-9 py-1.5 text-sm sm:text-base font-medium text-[#061B59] placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={query ? () => setQuery('') : onClose}
            className="p-1.5 text-slate-400 hover:text-slate-700 absolute right-0 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto mt-4 space-y-2 pr-1">
          <div className="text-[11px] font-bold text-slate-400 mb-2">
            নির্বাচিত পোর্টফোলিও ({filtered.length})
          </div>

          {filtered.length > 0 ? (
            filtered.map((project) => (
              <button
                key={project.id}
                type="button"
                onClick={() => {
                  onClose();
                  onSelectProject(project);
                }}
                className="w-full p-2.5 rounded-2xl border border-slate-100 hover:border-[#0755F5] hover:bg-blue-50/50 transition-all flex items-center gap-3 text-left cursor-pointer group"
              >
                <div className="w-11 h-11 rounded-full bg-white border border-blue-100 shadow-xs p-1.5 flex items-center justify-center shrink-0 overflow-hidden">
                  <img
                    src={sanitizeImageUrl(project.logoUrl)}
                    alt={project.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-contain rounded-full"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-bold text-[#061B59] group-hover:text-[#0755F5] truncate">
                    {project.name}
                  </div>
                  <div className="text-[11px] text-slate-500 truncate">
                    {project.category || project.websiteUrl || 'ডিজিটাল প্ল্যাটফর্ম'}
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0755F5] shrink-0" />
              </button>
            ))
          ) : (
            <div className="text-center py-8 space-y-3">
              <p className="text-sm text-slate-500">সার্চের সাথে মিলিয়ে কোনো প্রজেক্ট পাওয়া যায়নি</p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenDirectTalk();
                }}
                className="inline-flex items-center gap-2 bg-[#0755F5] text-white text-xs font-bold px-4 py-2.5 rounded-full cursor-pointer"
              >
                <MessageCircleMore className="w-4 h-4" />
                <span>সরাসরি পরামর্শ নিন</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
