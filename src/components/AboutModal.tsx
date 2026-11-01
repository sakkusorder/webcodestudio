import React from 'react';
import { X, CheckCircle2, Shield, Award, Users, HeartHandshake, Phone, MessageSquare } from 'lucide-react';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenContact: () => void;
}

export function AboutModal({ isOpen, onClose, onOpenContact }: AboutModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#061B59]/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative bg-white rounded-3xl max-w-lg w-full p-5 sm:p-7 shadow-2xl border-2 border-[#0755F5] z-10 overflow-hidden my-6">
        
        {/* Top Gradient */}
        <div className="absolute top-0 inset-x-0 h-2.5 bg-gradient-to-r from-[#0755F5] via-[#0088FF] to-[#00C8FF]" />

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-700 rounded-full hover:bg-slate-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header with Logo */}
        <div className="flex items-center gap-3 pt-2">
          <img src="/logo.png" alt="Web Code Studio" className="h-12 w-auto object-contain" />
          <div>
            <h2 className="text-lg sm:text-xl font-black text-[#061B59]">
              WEB CODE <span className="text-[#0755F5]">STUDIO</span>
            </h2>
            <p className="text-[10px] sm:text-xs font-semibold text-[#0755F5] tracking-wider">
              WE DESIGN • WE CODE • WE GROW
            </p>
          </div>
        </div>

        {/* Story */}
        <div className="mt-4 text-xs sm:text-sm text-slate-600 leading-relaxed space-y-2">
          <p>
            <strong className="text-[#061B59]">Web Code Studio</strong> একটি আধুনিক ডিজিটাল সল্যুশন এজেন্সি। আমরা যেকোনো ধরনের ব্যবসা, উদ্যোক্তা ও প্রতিষ্ঠানের জন্য বিশ্বমানের ওয়েবসাইট, ই-কমার্স শপ ও কাস্টম সফটওয়্যার তৈরি করি।
          </p>
          <p>
            আমাদের লক্ষ্য—বাংলাদেশের ব্যবসায়ীদের জন্য প্রযুক্তির সর্বোত্তম ব্যবহার নিশ্চিত করা, যাতে তাদের অনলাইন ব্র্যান্ডিং ও সেলস বহুগুণ বৃদ্ধি পায়।
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 mt-4 text-center">
          <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100">
            <div className="text-lg sm:text-xl font-black text-[#0755F5]">৫০০+</div>
            <div className="text-[10px] text-slate-500 font-semibold">সফল ওয়েবসাইট</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100">
            <div className="text-lg sm:text-xl font-black text-[#00C8FF]">৯৯.৮%</div>
            <div className="text-[10px] text-slate-500 font-semibold">ক্লায়েন্ট সন্তুষ্টি</div>
          </div>
          <div className="p-3 bg-blue-50 rounded-2xl border border-blue-100">
            <div className="text-lg sm:text-xl font-black text-[#061B59]">২৪/৭</div>
            <div className="text-[10px] text-slate-500 font-semibold">সাপোর্ট সুবিধা</div>
          </div>
        </div>

        {/* Key Values */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-[#0755F5] shrink-0" />
            <span>সম্পূর্ণ সোর্স কোড ও আজীবন মালিকানা হস্তান্তর</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-[#0755F5] shrink-0" />
            <span>মাত্র ২০% ডাউন পেমেন্টে কাজ শুরু ও ডেলিভারির পর বাকি পেমেন্ট</span>
          </div>
          <div className="flex items-center gap-2.5 text-xs text-slate-700">
            <CheckCircle2 className="w-4 h-4 text-[#0755F5] shrink-0" />
            <span>ফ্রি ডোমেন, ক্লাউড হোস্টিং কনফিগারেশন ও ৩ মাসের ফ্রি সাপোর্ট</span>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="mt-6 pt-4 border-t border-slate-100 flex gap-2">
          <button
            onClick={() => {
              onClose();
              onOpenContact();
            }}
            className="flex-1 py-3 px-4 bg-[#0755F5] hover:bg-[#0644cc] text-white font-bold rounded-xl text-xs sm:text-sm text-center shadow-md transition-all cursor-pointer"
          >
            যোগাযোগ করুন
          </button>
          <a
            href="https://wa.me/8801700000000"
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 py-3 px-4 bg-[#25D366] hover:bg-[#20ba59] text-white font-bold rounded-xl text-xs sm:text-sm text-center shadow-md transition-all flex items-center justify-center gap-1.5"
          >
            <MessageSquare className="w-4 h-4" />
            <span>হোয়াটসঅ্যাপ</span>
          </a>
        </div>

      </div>
    </div>
  );
}
