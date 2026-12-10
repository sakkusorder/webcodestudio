import React, { useState } from 'react';
import { X, Phone, Send, CheckCircle2, MessageCircleMore } from 'lucide-react';
import { SiteSettings, buildWhatsAppLink, normalizeWebsiteUrl, submitOrder } from '../data/projectsStore';

interface DirectTalkModalProps {
  isOpen: boolean;
  settings: SiteSettings;
  onClose: () => void;
}

export function DirectTalkModal({ isOpen, settings, onClose }: DirectTalkModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submittedOrderId, setSubmittedOrderId] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  if (!isOpen) return null;

  const whatsappDigits = String(settings.whatsappNumber || '').replace(/[^\d]/g, '');
  const facebookHref = normalizeWebsiteUrl(settings.facebookUrl);
  const whatsappUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `আসসালামু আলাইকুম Web Code Studio, আমি একটি নতুন ওয়েবসাইট তৈরি করার বিষয়ে সরাসরি কথা বলতে চাই।`
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const phoneDigits = cleanPhone.replace(/[^\d]/g, '');

    if (cleanName.length < 2) {
      setErrorMsg('আপনার সম্পূর্ণ নাম লিখুন।');
      return;
    }
    if (phoneDigits.length < 8 || phoneDigits.length > 15) {
      setErrorMsg('সঠিক মোবাইল বা WhatsApp নম্বর দিন (৮–১৫ ডিজিট)।');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    try {
      const order = await submitOrder({
        customerName: cleanName,
        phone: cleanPhone,
        projectName: 'Custom Website Discussion',
        note,
        type: 'custom_talk'
      });
      setSubmittedOrderId(order?.id || '');
      setSubmitted(true);
    } catch (err: any) {
      setErrorMsg(err?.message || 'বার্তা পাঠানো যায়নি।');
    } finally {
      setSubmitting(false);
    }
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setSubmittedOrderId('');
    setCustomerName('');
    setPhone('');
    setNote('');
    setErrorMsg('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-[#061B59]/70 backdrop-blur-xs"
        onClick={resetAndClose}
      />

      <div className="relative bg-white rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl border border-blue-200 z-10 overflow-hidden my-6">
        <button
          type="button"
          onClick={resetAndClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-9 h-9" />
            </div>
            <div>
              <h3 className="text-xl font-black text-[#061B59]">আপনার কনসালটেশন বুক হয়েছে!</h3>
              {submittedOrderId && (
                <div className="inline-block mt-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0755F5] text-xs font-extrabold">
                  রিকোয়েস্ট আইডি: #{submittedOrderId}
                </div>
              )}
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                আমাদের প্রজেক্ট কনসালট্যান্ট শীঘ্রই <span className="font-bold text-[#061B59]">{phone}</span> নম্বরে সরাসরি যোগাযোগ করবেন।
              </p>
            </div>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                `আসসালামু আলাইকুম Web Code Studio, আমার নাম ${customerName} (${phone})। আমি ওয়েবসাইট প্রজেক্ট নিয়ে পরামর্শ নিতে চাই। ${note ? `বিস্তারিত: ${note}` : ''}`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-4 rounded-2xl shadow-md text-sm"
            >
              <MessageCircleMore className="w-4 h-4" />
              <span>সরাসরি WhatsApp খুলুন</span>
            </a>
          </div>
        ) : (
          <>
            <div className="pr-8">
              <h2 className="text-xl font-black text-[#061B59]">এক্সপার্টের সাথে সরাসরি পরামর্শ</h2>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                আপনার ব্যবসা বা ব্র্যান্ডের লক্ষ্য অনুযায়ী সেরা ওয়েব সল্যুশন নির্ধারণে তাৎক্ষণিক আলোচনা করুন অথবা কলব্যাক বুক করুন।
              </p>
            </div>

            {/* Instant Direct Contact Channels */}
            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-3 rounded-2xl shadow-sm text-xs sm:text-sm transition-all"
              >
                <MessageCircleMore className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>

              <a
                href={`tel:+${whatsappDigits}`}
                className="flex items-center justify-center gap-2 bg-[#0755F5] hover:bg-[#0644cc] text-white font-bold py-3 px-3 rounded-2xl shadow-sm text-xs sm:text-sm transition-all"
              >
                <Phone className="w-4 h-4" />
                <span>সরাসরি কল</span>
              </a>
            </div>

            {facebookHref && (
              <a
                href={facebookHref}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2.5 flex items-center justify-center gap-2 bg-[#1877F2] hover:bg-[#1567d3] text-white font-bold py-2.5 px-4 rounded-2xl shadow-sm text-xs sm:text-sm transition-all"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
                <span>অফিশিয়াল Facebook পেজে মেসেজ দিন</span>
              </a>
            )}

            {/* Callback / Custom Order Form */}
            <form onSubmit={handleSubmit} className="mt-5 pt-4 border-t border-slate-100 space-y-3">
              <div className="text-xs font-bold text-[#061B59]">অথবা আপনার তথ্য শেয়ার করুন — আমরাই যোগাযোগ করবো:</div>

              {errorMsg && (
                <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
                  {errorMsg}
                </div>
              )}

              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="আপনার সম্পূর্ণ নাম *"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
              />

              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="মোবাইল বা WhatsApp নম্বর *"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
              />

              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="প্রজেক্টের ধরন বা প্রত্যাশিত ফিচার সংক্ষেপে লিখুন (ঐচ্ছিক)"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
              />

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 bg-[#061B59] hover:bg-[#0755F5] disabled:opacity-60 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'সাবমিট হচ্ছে...' : 'কনসালটেশন বুক করুন'}</span>
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
