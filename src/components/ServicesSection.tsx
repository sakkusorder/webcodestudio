import React from 'react';
import { 
  ShoppingCart, Store, Newspaper, UtensilsCrossed, Building2, 
  Building, Stethoscope, Pill, Sparkles, ArrowRight, CheckCircle2 
} from 'lucide-react';
import { ServiceItem, SERVICES_LIST } from '../data/servicesData';

interface ServicesSectionProps {
  onSelectService: (service: ServiceItem) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  
  // Icon renderer matching the reference image icons
  const renderServiceIcon = (type: ServiceItem['iconType']) => {
    switch (type) {
      case 'custom':
        return <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'cart':
        return <ShoppingCart className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'store':
        return <Store className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'newspaper':
        return <Newspaper className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'restaurant':
        return <UtensilsCrossed className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'hotel':
        return <Building2 className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'hospital':
        return <Building className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'clinic':
        return <Stethoscope className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      case 'pharmacy':
        return <Pill className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
      default:
        return <Store className="w-6 h-6 sm:w-7 sm:h-7 text-[#0755F5]" />;
    }
  };

  return (
    <section id="services-section" className="w-full max-w-7xl mx-auto px-3 sm:px-4 mt-8 sm:mt-10 scroll-mt-20">
      
      {/* Section Header with Horizontal Side Bars matching reference screenshot */}
      <div className="text-center mb-6 sm:mb-8">
        <div className="inline-flex items-center justify-center gap-3 w-full">
          <div className="h-[2px] w-12 sm:w-20 bg-gradient-to-r from-transparent to-[#0755F5]" />
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-[#0755F5] tracking-tight">
            আমাদের সেবা সমূহ
          </h2>
          <div className="h-[2px] w-12 sm:w-20 bg-gradient-to-l from-transparent to-[#0755F5]" />
        </div>
        <p className="text-xs sm:text-sm md:text-base font-semibold text-[#061B59]/80 mt-1.5 max-w-lg mx-auto">
          আপনার প্রয়োজন অনুযায়ী আমরা দিচ্ছি সেরা সেবা
        </p>
      </div>

      {/* Services Grid (Two-column on mobile, three-column on tablet/desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-2 sm:gap-3.5 md:gap-5">
        {SERVICES_LIST.map((service, index) => {
          const isCustom = service.id === 'custom-website';

          return (
            <div
              key={service.id}
              onClick={() => onSelectService(service)}
              className={`relative bg-white rounded-xl sm:rounded-2xl md:rounded-3xl p-2.5 sm:p-3.5 md:p-4.5 border transition-all duration-300 flex items-center gap-2 sm:gap-3 md:gap-4 cursor-pointer group shadow-xs hover:shadow-xl hover:-translate-y-1 active:scale-[0.98] ${
                isCustom
                  ? 'border-[#0755F5] bg-gradient-to-br from-blue-50/70 to-white ring-1 sm:ring-2 ring-[#0755F5]/20'
                  : 'border-[#BCE3FF] hover:border-[#0755F5]'
              }`}
            >
              {/* Optional Custom Badge for the 1st card */}
              {isCustom && (
                <div className="absolute -top-2 right-2 sm:right-3 bg-gradient-to-r from-[#0755F5] to-[#00C8FF] text-white text-[8px] sm:text-[9px] font-black px-1.5 sm:px-2 py-0.2 rounded-full shadow-xs">
                  কাস্টম
                </div>
              )}

              {/* Circular light blue icon badge matching reference screenshot */}
              <div className="w-9 h-9 sm:w-11 sm:h-11 md:w-13 md:h-13 rounded-full bg-[#E0F2FE] group-hover:bg-[#BAE6FD] flex items-center justify-center shrink-0 shadow-2xs transition-colors duration-300">
                {renderServiceIcon(service.iconType)}
              </div>

              {/* Service Titles */}
              <div className="flex-1 min-w-0">
                <h3 className="font-bold text-[#061B59] text-[11px] sm:text-xs md:text-sm group-hover:text-[#0755F5] transition-colors leading-tight line-clamp-2">
                  {service.nameBn}
                </h3>
                <p className="text-[8px] sm:text-[10px] md:text-xs text-slate-500 font-medium truncate mt-0.5">
                  {service.nameEn}
                </p>
              </div>

              {/* Sub-hover Arrow indicator */}
              <div className="hidden sm:flex text-slate-300 group-hover:text-[#0755F5] group-hover:translate-x-0.5 transition-all">
                <ArrowRight className="w-4 h-4" />
              </div>
            </div>
          );
        })}
      </div>

    </section>
  );
}
