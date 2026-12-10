import React from 'react';
import { Link } from 'react-router-dom';
import { SiteSettings, buildWhatsAppLink, normalizeWebsiteUrl } from '../data/projectsStore';

interface FooterProps {
  settings: SiteSettings;
}

export function Footer({ settings }: FooterProps) {
  const facebookHref = normalizeWebsiteUrl(settings.facebookUrl);
  const youtubeHref = normalizeWebsiteUrl(settings.youtubeUrl);
  const telegramHref = normalizeWebsiteUrl(settings.telegramUrl);

  return (
    <footer className="w-full bg-[#061B59] text-white pt-6 pb-6 border-t border-blue-900/80">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Main Row matching reference screenshot */}
        <div className="flex flex-col md:flex-row items-center justify-between gap-5 pb-5 border-b border-blue-800/70">
          
          {/* Left: Original WC Logo + Brand Name + Tagline */}
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Web Code Studio Logo"
              className="h-10 sm:h-11 w-auto object-contain shrink-0 bg-white/95 rounded-xl p-1"
            />
            <div>
              <div className="text-sm sm:text-base font-black tracking-tight text-white leading-none">
                WEB CODE <span className="text-[#00C8FF]">STUDIO</span>
              </div>
              <div className="text-[8.5px] sm:text-[10px] font-semibold text-blue-200 tracking-wider mt-1 leading-none">
                WE DESIGN • WE CODE • WE GROW
              </div>
            </div>
          </div>

          <div className="hidden md:block h-8 w-[1px] bg-blue-700/70" />

          {/* Center: Social Circular Icons */}
          <div className="flex items-center gap-3 sm:gap-3.5">
            {facebookHref && (
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#1877F2] hover:bg-[#1567d3] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                title="Facebook"
                aria-label="Facebook"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
            )}

            {youtubeHref && (
              <a
                href={youtubeHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#0088FF] hover:bg-[#0074db] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                title="YouTube"
                aria-label="YouTube"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/>
                </svg>
              </a>
            )}

            {telegramHref && (
              <a
                href={telegramHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#0088CC] hover:bg-[#0074b0] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
                title="Telegram"
                aria-label="Telegram"
              >
                <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0C5.373 0 0 5.373 0 12s5.373 12 12 12 12-5.373 12-12S18.627 0 12 0zm5.894 8.221l-1.97 9.28c-.145.658-.537.818-1.084.508l-3-2.21-1.446 1.394c-.16.16-.295.295-.605.295l.213-3.053 5.56-5.023c.242-.213-.054-.333-.373-.121l-6.871 4.326-2.962-.924c-.643-.204-.657-.643.136-.953l11.57-4.461c.537-.195 1.006.133.832.942z"/>
                </svg>
              </a>
            )}

            <a
              href={buildWhatsAppLink(settings.whatsappNumber, 'Hello Web Code Studio')}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-[#25D366] hover:bg-[#20ba59] text-white flex items-center justify-center shadow-md hover:scale-110 transition-transform"
              title="WhatsApp"
              aria-label="WhatsApp"
            >
              <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.82 2.791.82 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm9.969 5.828c0 5.489-4.464 9.954-9.969 9.954-1.745 0-3.376-.456-4.795-1.248l-5.236 1.371 1.397-5.105c-.895-1.468-1.408-3.187-1.408-5.025 0-5.489 4.464-9.954 9.969-9.954 5.505 0 10.042 4.465 10.042 10.007z"/>
              </svg>
            </a>
          </div>

          <div className="hidden md:block h-8 w-[1px] bg-blue-700/70" />

          {/* Right: Script Tagline */}
          <div className="font-script text-xl sm:text-2xl text-[#E2F5FF] italic font-medium tracking-wide">
            Dream Big... Code Better...
          </div>
        </div>

        {/* Bottom Copyright Row */}
        <div className="pt-5 flex flex-col sm:flex-row items-center justify-between text-xs text-blue-200/75 gap-2">
          <p>© {new Date().getFullYear()} WEB CODE STUDIO. All rights reserved.</p>
          <div className="flex items-center gap-3">
            <Link to="/privacy" className="hover:text-white transition-colors underline-offset-4 hover:underline">
              Privacy Policy
            </Link>
            <span>•</span>
            <Link to="/terms" className="hover:text-white transition-colors underline-offset-4 hover:underline">
              Terms of Service
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
