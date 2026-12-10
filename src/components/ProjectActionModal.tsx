import React, { useState, useEffect } from 'react';
import {
  X,
  ExternalLink,
  ShoppingCart,
  MessageCircleMore,
  ArrowLeft,
  CheckCircle2,
  Send
} from 'lucide-react';
import {
  ShowcaseProject,
  SiteSettings,
  buildWhatsAppLink,
  normalizeWebsiteUrl,
  sanitizeImageUrl,
  submitOrder
} from '../data/projectsStore';

interface ProjectActionModalProps {
  project: ShowcaseProject | null;
  settings: SiteSettings;
  onClose: () => void;
}

export function ProjectActionModal({ project, settings, onClose }: ProjectActionModalProps) {
  const [mode, setMode] = useState<'actions' | 'order' | 'success'>('actions');
  const [customerName, setCustomerName] = useState('');
  const [phone, setPhone] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [submittedOrderId, setSubmittedOrderId] = useState('');

  useEffect(() => {
    setMode('actions');
    setErrorMsg('');
    setSubmittedOrderId('');
    setCustomerName('');
    setPhone('');
    setNote('');
  }, [project]);

  if (!project) return null;

  const websiteHref = normalizeWebsiteUrl(project.websiteUrl);
  const whatsappDirectUrl = buildWhatsAppLink(
    settings.whatsappNumber,
    `আসসালামু আলাইকুম Web Code Studio, আমি "${project.name}" প্রজেক্টটি দেখেছি এবং এই রকম একটি ওয়েবসাইট অর্ডার করতে / কথা বলতে চাই।`
  );

  const handleOrderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const phoneDigits = cleanPhone.replace(/[^\d]/g, '');

    if (cleanName.length < 2) {
      setErrorMsg('অনুগ্রহ করে আপনার সম্পূর্ণ নাম লিখুন।');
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
        projectId: project.id,
        projectName: project.name,
        websiteUrl: websiteHref,
        note,
        type: 'project_order'
      });
      setSubmittedOrderId(order?.id || '');
      setMode('success');
    } catch (err: any) {
      setErrorMsg(err?.message || 'অর্ডার জমা দেওয়া যায়নি, অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div
        className="fixed inset-0 bg-[#061B59]/70 backdrop-blur-xs"
        onClick={onClose}
      />

      <div className="relative bg-white rounded-3xl max-w-md w-full p-5 sm:p-7 shadow-2xl border border-blue-200 z-10 overflow-hidden my-6">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors cursor-pointer"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Optional Project Banner / Preview Photo */}
        {sanitizeImageUrl(project.photoUrl) && (
          <div className="mb-4 -mx-1 rounded-2xl overflow-hidden border border-blue-100 bg-slate-50 shadow-xs">
            <img
              src={sanitizeImageUrl(project.photoUrl)}
              alt={`${project.name} preview`}
              referrerPolicy="no-referrer"
              onError={(e) => {
                const parent = e.currentTarget.parentElement;
                if (parent) parent.classList.add('hidden');
              }}
              className="w-full h-36 sm:h-44 object-cover"
            />
          </div>
        )}

        {/* Project Logo & Title */}
        <div className="flex flex-col items-center text-center pt-1">
          <div className="w-24 h-24 rounded-full bg-white border border-blue-100 shadow-lg p-3 flex items-center justify-center overflow-hidden">
            <img
              src={sanitizeImageUrl(project.logoUrl)}
              alt={project.name}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <h3 className="text-xl font-black text-[#061B59] mt-3">{project.name}</h3>
          {(project.category || project.price) && (
            <p className="text-xs font-semibold text-slate-500 mt-1">
              {[project.category, project.price].filter(Boolean).join(' · ')}
            </p>
          )}
          {project.description && (
            <p className="text-xs text-slate-600 mt-2 max-w-sm leading-relaxed">{project.description}</p>
          )}
        </div>

        {/* Step 1: Choose Action (Open Website / Order / Direct Talk) */}
        {mode === 'actions' && (
          <div className="mt-6 space-y-3">
            {websiteHref ? (
              <a
                href={websiteHref}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2.5 bg-gradient-to-r from-[#0755F5] to-[#0099FF] hover:brightness-105 text-white font-bold py-3.5 px-5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all text-sm"
              >
                <ExternalLink className="w-4 h-4" />
                <span>লাইভ ওয়েবসাইট ভিজিট করুন</span>
              </a>
            ) : (
              <div className="w-full text-center py-3 px-4 rounded-2xl bg-slate-100 text-slate-500 text-xs font-semibold">
                এই প্রজেক্টের লাইভ লিংক এখনো সংযুক্ত করা হয়নি
              </div>
            )}

            <button
              type="button"
              onClick={() => setMode('order')}
              className="w-full flex items-center justify-center gap-2.5 bg-[#061B59] hover:bg-[#0b2778] text-white font-bold py-3.5 px-5 rounded-2xl shadow-md transition-all text-sm cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>অনুরূপ প্রজেক্ট অর্ডার করুন</span>
            </button>

            <a
              href={whatsappDirectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-5 rounded-2xl shadow-sm transition-all text-sm"
            >
              <MessageCircleMore className="w-4 h-4" />
              <span>WhatsApp-এ বিস্তারিত জানুন</span>
            </a>
          </div>
        )}

        {/* Step 2: Order Form */}
        {mode === 'order' && (
          <form onSubmit={handleOrderSubmit} className="mt-5 space-y-3">
            <button
              type="button"
              onClick={() => setMode('actions')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0755F5] hover:underline cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>ফিরে যান</span>
            </button>

            {errorMsg && (
              <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 text-xs font-semibold">
                {errorMsg}
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#061B59] mb-1">আপনার সম্পূর্ণ নাম *</label>
              <input
                type="text"
                required
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="যেমন: মোঃ রাফি আহমেদ"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#061B59] mb-1">মোবাইল বা WhatsApp নম্বর *</label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#061B59] mb-1">প্রজেক্টের ধরন ও প্রয়োজনীয় ফিচার (ঐচ্ছিক)</label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="আপনার ব্র্যান্ডের নাম বা কাঙ্ক্ষিত ফিচার সংক্ষেপে লিখুন..."
                className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0755F5] to-[#0099FF] hover:brightness-105 disabled:opacity-60 text-white font-bold py-3.5 px-5 rounded-2xl shadow-lg transition-all text-sm cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>{submitting ? 'সাবমিট হচ্ছে...' : 'রিকোয়েস্ট সাবমিট করুন'}</span>
            </button>
          </form>
        )}

        {/* Step 3: Success */}
        {mode === 'success' && (
          <div className="mt-6 text-center space-y-4">
            <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <h4 className="text-lg font-black text-[#061B59]">আপনার প্রজেক্ট রিকোয়েস্ট সফলভাবে গৃহীত হয়েছে!</h4>
              {submittedOrderId && (
                <div className="inline-block mt-1.5 px-3 py-1 rounded-full bg-blue-50 text-[#0755F5] text-xs font-extrabold">
                  অর্ডার রেফারেন্স: #{submittedOrderId}
                </div>
              )}
              <p className="text-xs text-slate-600 mt-1.5">
                আমাদের প্রজেক্ট কনসালট্যান্ট শীঘ্রই <span className="font-bold text-[#061B59]">{phone}</span> নম্বরে আপনার সাথে যোগাযোগ করবেন।
              </p>
            </div>
            <a
              href={buildWhatsAppLink(
                settings.whatsappNumber,
                `আসসালামু আলাইকুম, আমি "${project.name}" এর অনুরূপ একটি ওয়েবসাইট প্রজেক্ট অর্ডার করেছি। নাম: ${customerName}, নম্বর: ${phone}। ${note ? `বিস্তারিত: ${note}` : ''}`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold py-3 px-4 rounded-2xl shadow-md text-sm transition-all"
            >
              <MessageCircleMore className="w-4 h-4" />
              <span>WhatsApp-এ সরাসরি কথা বলুন</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-bold text-slate-500 hover:text-[#061B59] cursor-pointer"
            >
              বন্ধ করুন
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
