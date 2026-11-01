import React, { useState } from 'react';
import { X, Send, Phone, MessageSquare, CheckCircle, Mail } from 'lucide-react';
import { SERVICES_LIST } from '../data/servicesData';

interface ContactModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedService?: string;
}

export function ContactModal({ isOpen, onClose, preselectedService }: ContactModalProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState(preselectedService || 'Custom Website Development');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
      setName('');
      setPhone('');
      setMessage('');
    }, 2500);
  };

  const whatsappUrl = `https://wa.me/8801700000000?text=${encodeURIComponent(
    `Hello Web Code Studio, I am ${name || 'a client'}. I would like to inquire about: ${service}. My contact number is: ${phone}.`
  )}`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#061B59]/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border-2 border-[#0755F5] z-10 overflow-hidden my-6">
        
        {/* Top Gradient Stripe */}
        <div className="absolute top-0 inset-x-0 h-2 bg-gradient-to-r from-[#0755F5] via-[#0088FF] to-[#00C8FF]" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {submitted ? (
          <div className="py-10 text-center space-y-3">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto animate-bounce">
              <CheckCircle className="w-9 h-9" />
            </div>
            <h3 className="text-xl font-black text-[#061B59]">ধন্যবাদ! আপনার বার্তা পৌঁছেছে।</h3>
            <p className="text-xs sm:text-sm text-slate-600">
              আমাদের টিম খুব শীঘ্রই আপনার নম্বরে সরাসরি কল অথবা হোয়াটসঅ্যাপে যোগাযোগ করবে।
            </p>
          </div>
        ) : (
          <>
            <div className="pr-8">
              <span className="text-[10px] font-bold text-[#0755F5] uppercase tracking-wider bg-blue-50 px-2.5 py-1 rounded-full">
                Get In Touch
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-[#061B59] mt-2">
                যোগাযোগ ও পরামর্শ
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                আপনার প্রোজেক্ট আইডিয়া আলোচনা করতে এখনই সরাসরি কল করুন অথবা নিচের ফর্মটি পূরণ করুন।
              </p>
            </div>

            {/* Quick Action Channels */}
            <div className="grid grid-cols-2 gap-2.5 mt-4">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold p-3 rounded-2xl shadow-sm text-xs sm:text-sm transition-all"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.669-.699c.969.54 1.777.82 2.791.82 3.181 0 5.767-2.586 5.768-5.766 0-3.18-2.587-5.766-5.768-5.766zm9.969 5.828c0 5.489-4.464 9.954-9.969 9.954-1.745 0-3.376-.456-4.795-1.248l-5.236 1.371 1.397-5.105c-.895-1.468-1.408-3.187-1.408-5.025 0-5.489 4.464-9.954 9.969-9.954 5.505 0 10.042 4.465 10.042 10.007z"/>
                </svg>
                <span>হোয়াটসঅ্যাপ</span>
              </a>

              <a
                href="tel:+8801700000000"
                className="flex items-center justify-center gap-2 bg-[#0755F5] hover:bg-[#0644cc] text-white font-bold p-3 rounded-2xl shadow-sm text-xs sm:text-sm transition-all"
              >
                <Phone className="w-4 h-4" />
                <span>সরাসরি কল</span>
              </a>
            </div>

            {/* Inquiry Form */}
            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  আপনার নাম *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="যেমন: মোঃ সাকিব হাসান"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  ফোন বা হোয়াটসঅ্যাপ নম্বর *
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  প্রয়োজনীয় সার্ভিস
                </label>
                <select
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                >
                  {SERVICES_LIST.map(s => (
                    <option key={s.id} value={s.nameEn}>
                      {s.nameBn} ({s.nameEn})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-700 uppercase mb-1">
                  আপনার চাহিদা বা মেসেজ
                </label>
                <textarea
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="আপনার ওয়েবসাইটের ধরন বা কোনো বিশেষ ফিচার থাকলে লিখুন..."
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                />
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 bg-[#061B59] hover:bg-[#0755F5] text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-xs sm:text-sm cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>মেসেজ পাঠান</span>
              </button>
            </form>
          </>
        )}

      </div>
    </div>
  );
}
