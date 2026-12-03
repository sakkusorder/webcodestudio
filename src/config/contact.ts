export const CONTACT_CONFIG = {
  whatsappNumber: '8801352820422',
  whatsappDisplay: '+880 1352-820422',
  phoneHref: 'tel:+8801352820422',
  facebookUrl: 'https://www.facebook.com/share/1A6jbXVyFN',
  youtubeUrl: 'https://youtube.com',
  telegramUrl: 'https://t.me',
};

export function getWhatsAppUrl(message?: string): string {
  const base = `https://wa.me/${CONTACT_CONFIG.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}
