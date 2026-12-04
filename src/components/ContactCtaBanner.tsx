import React from 'react';
import { ArrowRight, Handshake } from 'lucide-react';
import { SiteSettings, buildWhatsAppLink } from '../data/projectsStore';

interface ContactCtaBannerProps {
  settings: SiteSettings;
}

export function ContactCtaBanner({ settings }: ContactCtaBannerProps) {
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    'আসসালামু আলাইকুম Web Code Studio, আমি একটি ওয়েবসাইট প্রজেক্ট শুরু করতে চাই।'
  );

  return (
    <section className="w-full max-w-6xl mx-auto px-3 sm:px-6 mt-3 sm:mt-5">
      <div className="relative rounded-2xl sm:rounded-3xl bg-gradient-to-r from-[#0755F5] via-[#0077FF] to-[#00C8FF] px-4 py-4 sm:px-7 sm:py-5 shadow-xl shadow-blue-500/20 overflow-hidden text-white">
        <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-white/15 blur-2xl pointer-events-none" />
        <div className="absolute -bottom-12 -left-10 w-44 h-44 rounded-full bg-[#061B59]/20 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4 sm:gap-6">
          {/* Left: Handshake Icon + Text */}
          <div className="flex items-center gap-3.5 sm:gap-5 w-full md:w-auto">
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
              <Handshake className="w-7 h-7 sm:w-9 sm:h-9 text-white" />
            </div>

            <div className="hidden sm:block h-12 w-[1px] bg-white/30 shrink-0" />

            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-xl md:text-2xl font-black text-white leading-snug [text-wrap:balance]">
                আপনার পরবর্তী ডিজিটাল প্রজেক্ট শুরু হোক আজই
              </h3>
              <p className="text-[11px] sm:text-sm text-white/90 font-medium mt-0.5">
                নিখুঁত ডিজাইন, স্বচ্ছ বাজেট ও নির্ভরযোগ্য ডেভেলপমেন্টের জন্য সরাসরি যুক্ত হোন।
              </p>
            </div>
          </div>

          {/* Right: WhatsApp CTA */}
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full md:w-auto inline-flex items-center justify-center gap-2.5 bg-white hover:bg-blue-50 active:scale-95 text-[#061B59] font-black text-xs sm:text-sm px-5 sm:px-6 py-3 sm:py-3.5 rounded-full shadow-lg transition-all shrink-0 group whitespace-nowrap min-h-[44px]"
          >
            <span className="w-6 h-6 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.82 2.791.82 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm9.969 5.828c0 5.489-4.464 9.954-9.969 9.954-1.745 0-3.376-.456-4.795-1.248l-5.236 1.371 1.397-5.105c-.895-1.468-1.408-3.187-1.408-5.025 0-5.489 4.464-9.954 9.969-9.954 5.505 0 10.042 4.465 10.042 10.007z"/>
              </svg>
            </span>
            <span>WhatsApp-এ আলোচনা শুরু করুন</span>
            <ArrowRight className="w-4 h-4 text-[#0755F5] transition-transform group-hover:translate-x-1" />
          </a>
        </div>
      </div>
    </section>
  );
}
