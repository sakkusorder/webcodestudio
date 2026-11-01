import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { HeroSlider } from '../components/HeroSlider';
import { ServicesSection } from '../components/ServicesSection';
import { ContactBanner } from '../components/ContactBanner';
import { Footer } from '../components/Footer';
import { MobileBottomNav } from '../components/MobileBottomNav';
import { ServiceModal } from '../components/ServiceModal';
import { SearchModal } from '../components/SearchModal';
import { ContactModal } from '../components/ContactModal';
import { AboutModal } from '../components/AboutModal';
import { ServiceItem } from '../data/servicesData';
import { getStoredTemplates, Template } from '../data/templates';
import { 
  ArrowRight, ExternalLink, ShoppingCart, Sparkles, ShieldCheck, Zap, CreditCard, Headphones 
} from 'lucide-react';

export function Home() {
  const navigate = useNavigate();

  // Modal and Tab State
  const [activeTab, setActiveTab] = useState<'home' | 'services' | 'about' | 'contact'>('home');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  // Ready templates state
  const [templates, setTemplates] = useState<Template[]>(getStoredTemplates());

  useEffect(() => {
    // Listen for template storage updates
    const handleStorage = () => {
      setTemplates(getStoredTemplates());
    };
    window.addEventListener('storage', handleStorage);
    window.addEventListener('wcs_templates_updated', handleStorage);
    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('wcs_templates_updated', handleStorage);
    };
  }, []);

  // Scroll to services
  const scrollToServices = () => {
    setActiveTab('services');
    const el = document.getElementById('services-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  // Handle bottom navigation tabs
  const handleSelectTab = (tab: 'home' | 'services' | 'about' | 'contact') => {
    setActiveTab(tab);
    if (tab === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (tab === 'services') {
      scrollToServices();
    } else if (tab === 'about') {
      setAboutOpen(true);
    } else if (tab === 'contact') {
      setContactOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F5FF] text-[#061B59] font-sans overflow-x-hidden relative flex flex-col justify-between selection:bg-[#0755F5] selection:text-white">
      
      {/* Main Content Flow */}
      <div className="w-full flex-1">
        
        {/* 1. Header with original WC Logo, Home button, Search, Hamburger menu */}
        <Header 
          onOpenSearch={() => setSearchOpen(true)}
          onOpenContact={() => setContactOpen(true)}
          onOpenAbout={() => setAboutOpen(true)}
          onScrollToServices={scrollToServices}
        />

        {/* 2. Hero Slider with blue border, arrows, 4 dots, laptop visual */}
        <HeroSlider 
          onExploreServices={scrollToServices}
          onCustomOrder={() => navigate('/custom-project')}
          onExploreTemplates={() => navigate('/templates')}
        />

        {/* 3. Services Section: 2-column mobile grid, 9 services with Custom Website first */}
        <ServicesSection 
          onSelectService={(service) => setSelectedService(service)}
        />

        {/* 4. Contact Banner with Rocket Illustration & Blue Gradient */}
        <ContactBanner 
          onOpenContact={() => setContactOpen(true)}
        />

        {/* 5. Trust & Quality Badges */}
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-4 mt-8 sm:mt-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 sm:gap-4">
            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#BCE3FF] shadow-xs flex items-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-[#0755F5] flex items-center justify-center shrink-0">
                <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#061B59]">২০% ডাউন পেমেন্ট</h4>
                <p className="text-[10px] sm:text-[11px] text-slate-500">বাকি টাকা ডেলিভারির পর</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#BCE3FF] shadow-xs flex items-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-cyan-50 text-[#00C8FF] flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#061B59]">দ্রুত ডেলিভারি</h4>
                <p className="text-[10px] sm:text-[11px] text-slate-500">৫ থেকে ৭ কর্মদিবসে লাইভ</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#BCE3FF] shadow-xs flex items-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-blue-50 text-[#0755F5] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#061B59]">ফুল সোর্স কোড</h4>
                <p className="text-[10px] sm:text-[11px] text-slate-500">আজীবন সম্পূর্ণ মালিকানা</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-3 sm:p-4 border border-[#BCE3FF] shadow-xs flex items-center gap-2.5">
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-cyan-50 text-[#00C8FF] flex items-center justify-center shrink-0">
                <Headphones className="w-4 h-4 sm:w-5 sm:h-5" />
              </div>
              <div>
                <h4 className="text-xs sm:text-sm font-bold text-[#061B59]">৩ মাসের ফ্রি সাপোর্ট</h4>
                <p className="text-[10px] sm:text-[11px] text-slate-500">টেকনিক্যাল মেইনটেনেন্স</p>
              </div>
            </div>
          </div>
        </div>

        {/* 6. Ready-Made Website Demos Showcase */}
        <section className="w-full max-w-7xl mx-auto px-3 sm:px-4 mt-10 sm:mt-14">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-black uppercase text-[#0755F5] tracking-wider">
                <Sparkles className="w-4 h-4" />
                <span>জনপ্রিয় রেডিমেড ওয়েবসাইট</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-[#061B59] mt-0.5">
                লাইভ ডেমো দেখে সরাসরি অর্ডার করুন
              </h2>
            </div>

            <button
              onClick={() => navigate('/templates')}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#0755F5] hover:text-[#0644cc] px-3.5 py-1.5 rounded-full bg-blue-50 hover:bg-blue-100 transition-colors cursor-pointer"
            >
              <span>সকল ডেমো দেখুন</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Demos Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {templates.slice(0, 6).map((template) => {
              const downPayment = template.downPaymentAmount || Math.round((template.startingPrice * (template.minAdvancePercentage || 20)) / 100);
              return (
                <div 
                  key={template.id} 
                  className="bg-white rounded-3xl overflow-hidden border border-[#BCE3FF] hover:border-[#0755F5] shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col group"
                >
                  {/* Image Container with Badges */}
                  <div className="aspect-[16/10] overflow-hidden relative bg-slate-100">
                    <img 
                      src={template.desktopImage || template.coverImage || template.image} 
                      alt={template.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-3 left-3 bg-[#061B59]/85 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-lg">
                      {template.category}
                    </div>
                    <div className="absolute top-3 right-3 bg-gradient-to-r from-[#0755F5] to-[#00C8FF] text-white text-[10px] font-extrabold px-2 py-0.5 rounded-md shadow-xs">
                      ২০% ডাউন পেমেন্ট
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-3">
                    <div>
                      <h3 className="font-bold text-[#061B59] text-sm sm:text-base mb-1 line-clamp-1 group-hover:text-[#0755F5] transition-colors">
                        {template.title}
                      </h3>
                      <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mb-3">
                        {template.description}
                      </p>

                      {/* Price breakdown */}
                      <div className="p-2.5 bg-blue-50/60 rounded-xl border border-blue-100 flex items-center justify-between">
                        <div>
                          <div className="text-[9px] text-slate-400 font-bold uppercase">মূল্য</div>
                          <div className="text-base font-black text-[#061B59]">৳{template.startingPrice?.toLocaleString()}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-[9px] text-[#0755F5] font-bold uppercase">অর্ডার ডিপোজিট</div>
                          <div className="text-xs font-black text-[#0755F5]">৳{downPayment.toLocaleString()}</div>
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-2 pt-1">
                      <button 
                        onClick={() => navigate(`/templates/${template.id}`)}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>লাইভ ডেমো</span>
                      </button>
                      <button 
                        onClick={() => navigate(`/checkout/template/${template.id}`)}
                        className="flex items-center justify-center gap-1.5 py-2.5 bg-[#0755F5] hover:bg-[#0644cc] text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-blue-500/20 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        <span>অর্ডার করুন</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>

      {/* 8. Footer (Deep navy blue with original WC logo, socials, and script tagline) */}
      <Footer />

      {/* 9. Fixed Mobile Bottom Navigation Bar (4 items with clear blue border & active state) */}
      <MobileBottomNav 
        activeTab={activeTab} 
        onSelectTab={handleSelectTab} 
      />

      {/* Interactive Modals */}
      <ServiceModal 
        service={selectedService} 
        onClose={() => setSelectedService(null)} 
        onOpenContact={() => {
          setSelectedService(null);
          setContactOpen(true);
        }}
      />

      <SearchModal 
        isOpen={searchOpen} 
        onClose={() => setSearchOpen(false)} 
        onSelectService={(service) => setSelectedService(service)}
      />

      <ContactModal 
        isOpen={contactOpen} 
        onClose={() => setContactOpen(false)} 
      />

      <AboutModal 
        isOpen={aboutOpen} 
        onClose={() => setAboutOpen(false)} 
        onOpenContact={() => {
          setAboutOpen(false);
          setContactOpen(true);
        }}
      />

    </div>
  );
}
