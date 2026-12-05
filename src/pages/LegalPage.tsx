import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck, FileText } from 'lucide-react';

interface LegalPageProps {
  type: 'privacy' | 'terms';
}

export function LegalPage({ type }: LegalPageProps) {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [type]);

  const isPrivacy = type === 'privacy';

  return (
    <div className="min-h-screen bg-[#F0F5FF] text-[#061B59] flex flex-col">
      <header className="bg-white border-b border-blue-100 sticky top-0 z-30">
        <div className="max-w-4xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.png" alt="Web Code Studio" className="h-9 w-auto object-contain" />
            <div>
              <div className="text-sm font-black text-[#061B59] leading-none">
                WEB CODE <span className="text-[#0755F5]">STUDIO</span>
              </div>
              <div className="text-[9px] font-bold text-slate-500 tracking-wider mt-1 leading-none">
                WE DESIGN • WE CODE • WE GROW
              </div>
            </div>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0755F5] bg-blue-50 hover:bg-blue-100 px-3.5 py-2 rounded-xl transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>হোমপেজে ফিরুন</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 sm:py-10">
        <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
            <div className="w-11 h-11 rounded-2xl bg-blue-50 text-[#0755F5] flex items-center justify-center shrink-0">
              {isPrivacy ? <ShieldCheck className="w-6 h-6" /> : <FileText className="w-6 h-6" />}
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-[#061B59]">
                {isPrivacy ? 'গোপনীয়তা নীতি (Privacy Policy)' : 'সেবার শর্তাবলি (Terms of Service)'}
              </h1>
              <p className="text-xs text-slate-500 mt-0.5">সর্বশেষ আপডেট: ডিসেম্বর ২০২৬ · Web Code Studio</p>
            </div>
          </div>

          {isPrivacy ? (
            <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">১. আমরা যেসব তথ্য সংগ্রহ করি</h2>
                <p>
                  আপনি যখন আমাদের ওয়েবসাইটের মাধ্যমে কোনো প্রজেক্ট অর্ডার করেন বা সরাসরি পরামর্শের (Consultation) জন্য
                  অনুরোধ পাঠান, তখন কেবল আপনার দেওয়া নাম, মোবাইল/WhatsApp নম্বর এবং প্রজেক্ট সংক্রান্ত বিবরণ আমরা সংগ্রহ করি।
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">২. তথ্যের ব্যবহার</h2>
                <p>
                  আপনার প্রদত্ত যোগাযোগের তথ্য শুধুমাত্র আপনার প্রজেক্টের বাজেট, সময়সীমা ও কারিগরি পরামর্শ বিষয়ে আপনার সাথে
                  যোগাযোগ করার জন্য ব্যবহৃত হয়। আমরা কোনো তৃতীয় পক্ষের কাছে আপনার ব্যক্তিগত তথ্য বিক্রি বা শেয়ার করি না।
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">৩. ব্রাউজার ক্যাশ ও লোকাল স্টোরেজ</h2>
                <p>
                  সাইট দ্রুত লোড হওয়ার জন্য পোর্টফোলিও প্রজেক্ট ও পাবলিক যোগাযোগের তথ্য ব্রাউজারের লোকাল ক্যাশে সংরক্ষিত থাকে।
                  এখানে কোনো ব্যক্তিগত বা সংবেদনশীল তথ্য সংরক্ষণ করা হয় না।
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">৪. তথ্য সংশোধন বা মুছে ফেলার অনুরোধ</h2>
                <p>
                  আপনি যেকোনো সময় WhatsApp বা আমাদের অফিশিয়াল ফেসবুক পেজের মাধ্যমে যোগাযোগ করে আপনার পূর্বের প্রজেক্ট অনুরোধ
                  বা যোগাযোগের তথ্য মুছে ফেলার অনুরোধ করতে পারেন।
                </p>
              </section>
            </div>
          ) : (
            <div className="space-y-5 text-sm text-slate-700 leading-relaxed">
              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">১. সেবার আওতা</h2>
                <p>
                  Web Code Studio কাস্টম ওয়েবসাইট ডিজাইন, ই-কমার্স প্ল্যাটফর্ম, ওয়েব অ্যাপ্লিকেশন এবং ব্র্যান্ডিং সল্যুশন
                  প্রদান করে। ওয়েবসাইটে প্রদর্শিত পোর্টফোলিও প্রজেক্টসমূহ আমাদের কাজের নমুনা হিসেবে উপস্থাপিত।
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">২. অর্ডার, বাজেট ও ডেলিভারি</h2>
                <p>
                  প্রতিটি প্রজেক্টের মূল্য এবং ডেলিভারির সময়সীমা ক্লায়েন্টের প্রয়োজনীয় ফিচার ও আলোচনার ভিত্তিতে নির্ধারিত হয়।
                  কাজ শুরু করার পূর্বে উভয় পক্ষের সম্মতিতে চূড়ান্ত বাজেট ও ধাপসমূহ নির্ধারণ করা হয়।
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">৩. মেধাস্বত্ব (Intellectual Property)</h2>
                <p>
                  প্রজেক্টের চূড়ান্ত পেমেন্ট সম্পন্ন হওয়ার পর কাস্টম তৈরি ওয়েবসাইট ও কোডবেসের ব্যবহারের পূর্ণ অধিকার ক্লায়েন্টকে
                  হস্তান্তর করা হয়। সাইটে প্রদর্শিত ব্র্যান্ড লোগো ও ট্রেডমার্ক নিজ নিজ স্বত্বাধিকারীর।
                </p>
              </section>

              <section className="space-y-2">
                <h2 className="text-base font-black text-[#061B59]">৪. সাপোর্ট ও রক্ষণাবেক্ষণ</h2>
                <p>
                  প্রজেক্ট ডেলিভারির পর নির্ধারিত সময় পর্যন্ত বাগ-ফিক্সিং ও টেকনিক্যাল সাপোর্ট দেওয়া হয়। অতিরিক্ত নতুন ফিচার বা
                  দীর্ঘমেয়াদি মেইনটেন্যান্সের জন্য আলাদা চুক্তি প্রযোজ্য হতে পারে।
                </p>
              </section>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              <Link
                to="/privacy"
                className={`font-bold ${isPrivacy ? 'text-[#0755F5]' : 'text-slate-500 hover:text-[#0755F5]'}`}
              >
                Privacy Policy
              </Link>
              <Link
                to="/terms"
                className={`font-bold ${!isPrivacy ? 'text-[#0755F5]' : 'text-slate-500 hover:text-[#0755F5]'}`}
              >
                Terms of Service
              </Link>
            </div>
            <Link to="/" className="font-bold text-[#0755F5] hover:underline">
              মূল পাতায় ফিরে যান →
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
