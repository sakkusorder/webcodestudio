import React from 'react';
import { X, CheckCircle2, Clock, ShieldCheck, ShoppingCart, MessageSquare, ArrowRight } from 'lucide-react';
import { ServiceItem } from '../data/servicesData';
import { useNavigate } from 'react-router-dom';

interface ServiceModalProps {
  service: ServiceItem | null;
  onClose: () => void;
  onOpenContact: () => void;
}

export function ServiceModal({ service, onClose, onOpenContact }: ServiceModalProps) {
  const navigate = useNavigate();
  if (!service) return null;

  const handleOrder = () => {
    onClose();
    if (service.id === 'custom-website') {
      navigate('/custom-project');
    } else {
      navigate(`/templates?category=${encodeURIComponent(service.templateCategory || service.nameBn)}`);
    }
  };

  const whatsappUrl = `https://wa.me/8801700000000?text=${encodeURIComponent(
    `আসসালামু আলাইকুম Web Code Studio, আমি "${service.nameBn}" (${service.nameEn}) সার্ভিসটি সম্পর্কে বিস্তারিত জানতে চাই এবং অর্ডার করতে চাই।`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#061B59]/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border-2 border-[#0755F5] z-10 my-8 overflow-hidden">
        
        {/* Header Decorator Gradient */}
        <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-[#0755F5] via-[#0088FF] to-[#00C8FF]" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Title Area */}
        <div className="pr-8 pt-1">
          <span className="text-[10px] font-bold text-[#0755F5] bg-blue-50 px-2.5 py-1 rounded-full uppercase tracking-wider">
            {service.nameEn}
          </span>
          <h2 className="text-xl sm:text-2xl font-black text-[#061B59] mt-2">
            {service.nameBn}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-1 leading-relaxed">
            {service.shortDesc}
          </p>
        </div>

        {/* Pricing & Delivery Pill Banner */}
        <div className="mt-4 p-3 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-2xl border border-blue-200/80 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold text-slate-500 uppercase">শুরুর মূল্য</div>
            <div className="text-lg sm:text-xl font-black text-[#0755F5]">
              ৳{service.startingPrice.toLocaleString()}
            </div>
          </div>
          <div className="text-right flex items-center gap-1.5 text-xs font-bold text-slate-700 bg-white px-3 py-1.5 rounded-xl shadow-xs">
            <Clock className="w-4 h-4 text-[#00C8FF]" />
            <span>ডেলিভারি: {service.deliveryDays}</span>
          </div>
        </div>

        {/* Features List */}
        <div className="mt-5">
          <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">
            মূল বৈশিষ্ট্য ও সুবিধাসমূহ
          </h4>
          <div className="space-y-2">
            {service.features.map((feat, i) => (
              <div key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700">
                <CheckCircle2 className="w-4 h-4 text-[#0755F5] shrink-0 mt-0.5" />
                <span>{feat}</span>
              </div>
            ))}
          </div>
        </div>

        {/* What's Included */}
        <div className="mt-4 pt-3 border-t border-slate-100">
          <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider mb-2">
            প্যাকেজে যা অন্তর্ভুক্ত থাকবে
          </h4>
          <div className="grid grid-cols-2 gap-2 text-[11px] sm:text-xs text-slate-600">
            {service.deliverables.map((item, i) => (
              <div key={i} className="flex items-center gap-1.5 bg-slate-50 p-2 rounded-xl">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{item}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
          <button
            onClick={handleOrder}
            className="flex-1 flex items-center justify-center gap-2 bg-[#0755F5] hover:bg-[#0644cc] text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-blue-500/20 text-xs sm:text-sm transition-all cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>অর্ডার করুন</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-xs sm:text-sm"
          >
            <MessageSquare className="w-4 h-4" />
            <span>হোয়াটসঅ্যাপে কথা বলুন</span>
          </a>
        </div>

      </div>
    </div>
  );
}
