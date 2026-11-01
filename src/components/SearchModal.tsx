import React, { useState } from 'react';
import { Search, X, ArrowRight, Sparkles, Store, Building, Newspaper } from 'lucide-react';
import { SERVICES_LIST, ServiceItem } from '../data/servicesData';
import { getStoredTemplates } from '../data/templates';
import { useNavigate } from 'react-router-dom';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectService: (service: ServiceItem) => void;
}

export function SearchModal({ isOpen, onClose, onSelectService }: SearchModalProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const navigate = useNavigate();
  const templates = getStoredTemplates();

  if (!isOpen) return null;

  const filteredServices = SERVICES_LIST.filter(s => 
    s.nameBn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.nameEn.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.shortDesc.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredTemplates = templates.filter(t => 
    t.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    t.category.toLowerCase().includes(searchTerm.toLowerCase())
  ).slice(0, 4);

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center p-3 sm:p-4 pt-16 sm:pt-20">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#061B59]/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Dialog */}
      <div className="relative bg-white rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border-2 border-[#0755F5] z-10 overflow-hidden max-h-[85vh] flex flex-col">
        
        {/* Top search input */}
        <div className="relative flex items-center border-b border-slate-200 pb-3">
          <Search className="w-5 h-5 text-[#0755F5] absolute left-1" />
          <input
            type="text"
            autoFocus
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="ওয়েবসাইট বা সেবা খুঁজুন (যেমন: ড্রপশিপিং, হাসপাতাল, ই-কমার্স)..."
            className="w-full pl-9 pr-9 py-2 text-sm sm:text-base font-medium text-slate-800 placeholder-slate-400 focus:outline-none"
          />
          {searchTerm ? (
            <button 
              onClick={() => setSearchTerm('')} 
              className="p-1 text-slate-400 hover:text-slate-600 absolute right-1"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button 
              onClick={onClose} 
              className="p-1 text-slate-400 hover:text-slate-600 absolute right-1"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Results Container */}
        <div className="flex-1 overflow-y-auto mt-4 space-y-4 pr-1">
          
          {/* Services Result */}
          <div>
            <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mb-2 flex items-center justify-between">
              <span>আমাদের সেবা সমূহ ({filteredServices.length})</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredServices.map(service => (
                <div
                  key={service.id}
                  onClick={() => {
                    onSelectService(service);
                    onClose();
                  }}
                  className="p-2.5 rounded-xl border border-slate-100 hover:border-[#0755F5] hover:bg-blue-50/50 transition-all cursor-pointer flex items-center justify-between group"
                >
                  <div className="min-w-0 pr-2">
                    <h4 className="text-xs sm:text-sm font-bold text-[#061B59] group-hover:text-[#0755F5] truncate">
                      {service.nameBn}
                    </h4>
                    <p className="text-[10px] text-slate-500 truncate">{service.nameEn}</p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0755F5] shrink-0" />
                </div>
              ))}
            </div>
          </div>

          {/* Templates Result */}
          {filteredTemplates.length > 0 && (
            <div className="pt-2 border-t border-slate-100">
              <div className="text-[11px] font-bold uppercase text-slate-400 tracking-wider mb-2">
                রেডিমেড ওয়েবসাইট ডেমো ({filteredTemplates.length})
              </div>
              <div className="space-y-2">
                {filteredTemplates.map(template => (
                  <div
                    key={template.id}
                    onClick={() => {
                      onClose();
                      navigate(`/templates/${template.id}`);
                    }}
                    className="p-2 rounded-xl border border-slate-100 hover:border-blue-400 hover:bg-slate-50 flex items-center gap-3 cursor-pointer group"
                  >
                    <img
                      src={template.desktopImage || template.coverImage || template.image}
                      alt={template.title}
                      className="w-12 h-10 object-cover rounded-lg shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-slate-800 truncate group-hover:text-[#0755F5]">
                        {template.title}
                      </h4>
                      <p className="text-[10px] text-slate-500">{template.category} • ৳{template.startingPrice.toLocaleString()}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#0755F5] shrink-0" />
                  </div>
                ))}
              </div>
            </div>
          )}

          {filteredServices.length === 0 && filteredTemplates.length === 0 && (
            <div className="text-center py-8 text-slate-400">
              <p className="text-sm">কোনো ফলাফল পাওয়া যায়নি</p>
              <button 
                onClick={() => {
                  onClose();
                  navigate('/custom-project');
                }}
                className="mt-2 text-xs font-bold text-[#0755F5] hover:underline"
              >
                কাস্টম প্রজেক্ট অর্ডার দিন →
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
