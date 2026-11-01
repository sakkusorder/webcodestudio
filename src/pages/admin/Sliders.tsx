import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, Edit, Trash2, Image as ImageIcon, 
  ArrowUp, ArrowDown, Eye, EyeOff, CheckCircle, UploadCloud, 
  X, ExternalLink, Link as LinkIcon, RefreshCw, Sliders as SliderIcon,
  Maximize2, Play, Sparkles, Check
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { 
  HomeSlide, 
  SliderSettings,
  getStoredSlides, 
  getStoredSliderSettings,
  fetchSlidersFromServer, 
  createSlideOnServer, 
  updateSlideOnServer, 
  deleteSlideOnServer, 
  reorderSlidesOnServer,
  updateSliderSettingsOnServer
} from '../../data/sliders';

export function Sliders() {
  const [slides, setSlides] = useState<HomeSlide[]>(getStoredSlides());
  const [settings, setSettings] = useState<SliderSettings>(getStoredSliderSettings());
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingSettings, setIsSavingSettings] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [settingsSuccess, setSettingsSuccess] = useState(false);

  // Live preview slider state in admin
  const [previewSlideIdx, setPreviewSlideIdx] = useState(0);

  const initialForm: Partial<HomeSlide> = {
    image: '',
    title: '',
    link: '/templates',
    status: 'Active',
    order: 1
  };

  const [formData, setFormData] = useState<Partial<HomeSlide>>(initialForm);
  const [dragActive, setDragActive] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const data = await fetchSlidersFromServer();
      if (data && data.slides) {
        setSlides(data.slides);
      }
      if (data && data.settings) {
        setSettings(data.settings);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Admin live preview autoplay
  useEffect(() => {
    if (!settings.autoplay || slides.length <= 1) return;
    const interval = setInterval(() => {
      setPreviewSlideIdx((prev) => (prev + 1) % slides.length);
    }, (settings.interval || 5) * 1000);
    return () => clearInterval(interval);
  }, [slides.length, settings.autoplay, settings.interval]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      ...initialForm,
      order: slides.length + 1
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (slide: HomeSlide) => {
    setEditingId(slide.id);
    setFormData({ ...slide });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('আপনি কি এই ব্যানার স্লাইডটি সার্ভার থেকে ডিলিট করতে চান?')) {
      try {
        await deleteSlideOnServer(id);
        setSlides(prev => prev.filter(s => s.id !== id));
      } catch (err) {
        alert('স্লাইড ডিলিট করতে সমস্যা হয়েছে');
      }
    }
  };

  const toggleStatus = async (slide: HomeSlide) => {
    const newStatus = slide.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const updated = await updateSlideOnServer(slide.id, { status: newStatus });
      setSlides(prev => prev.map(s => s.id === slide.id ? updated : s));
    } catch (err) {
      alert('স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে');
    }
  };

  const moveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIndex = direction === 'up' ? index - 1 : index + 1;
    if (targetIndex < 0 || targetIndex >= slides.length) return;

    const copy = [...slides];
    const temp = copy[index];
    copy[index] = copy[targetIndex];
    copy[targetIndex] = temp;

    const reordered = copy.map((item, idx) => ({ ...item, order: idx + 1 }));
    setSlides(reordered);
    await reorderSlidesOnServer(reordered);
  };

  const handleFileUpload = (file: File) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      alert('সাপোর্টেড ফরম্যাট: JPG, PNG, WEBP');
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      alert('ফাইলের সাইজ সর্বোচ্চ 8MB হতে পারবে।');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setFormData(prev => ({ ...prev, image: result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.image) {
      alert('অনুগ্রহ করে ব্যানার ছবি আপলোড করুন অথবা ছবির লিংক দিন।');
      return;
    }

    try {
      if (editingId) {
        const updated = await updateSlideOnServer(editingId, formData);
        setSlides(prev => prev.map(s => s.id === editingId ? updated : s));
      } else {
        const created = await createSlideOnServer({
          ...formData,
          order: slides.length + 1
        });
        setSlides(prev => [...prev, created]);
      }
      setIsModalOpen(false);
    } catch (err) {
      alert('সার্ভারে ডাটা সংরক্ষণ করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
    }
  };

  const handleSaveSettings = async (updatedSettings: Partial<SliderSettings>) => {
    setIsSavingSettings(true);
    try {
      const saved = await updateSliderSettingsOnServer(updatedSettings);
      setSettings(saved);
      setSettingsSuccess(true);
      setTimeout(() => setSettingsSuccess(false), 3000);
    } catch (err) {
      alert('সেটিংস সেভ করতে সমস্যা হয়েছে');
    } finally {
      setIsSavingSettings(false);
    }
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-300 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="w-2.5 h-2.5 rounded-full bg-indigo-600 animate-pulse"></span>
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-wider">রিয়েলটাইম সার্ভার কন্ট্রোল</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-neutral-900 tracking-tight">
            হোমপেজ ব্যানার স্লাইডার ও সাইজ কন্ট্রোল
          </h2>
          <p className="text-sm text-neutral-500 mt-1">
            স্ক্রিনশটের মতো আকর্ষণীয় ব্যানার সাইজ নির্ধারণ করুন, ইমেজ ব্যানার সেট করুন এবং সার্ভারের মাধ্যমে সরাসরি লাইভ করুন
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button 
            onClick={loadData}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-4 py-2.5 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
            title="সার্ভার থেকে রিফ্রেশ করুন"
          >
            <RefreshCw className={cn("w-3.5 h-3.5", isLoading && "animate-spin")} />
            <span>সার্ভার রিফ্রেশ</span>
          </button>
          <button 
            onClick={handleOpenAdd}
            className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/30 transition-all text-sm cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" />
            <span>নতুন ব্যানার আপলোড</span>
          </button>
        </div>
      </div>

      {/* 1. SLIDER SIZE & RATIO CONFIGURATION CARD */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-100 pb-4">
          <div>
            <div className="flex items-center gap-2">
              <SliderIcon className="w-5 h-5 text-indigo-600" />
              <h3 className="text-lg font-black text-neutral-900">
                স্লাইডার সাইজ ও অ্যাসপেক্ট রেশিও কনফিগারেশন (Slider Size & Aspect Ratio)
              </h3>
            </div>
            <p className="text-xs text-neutral-500 mt-0.5">
              স্ক্রিনশটের অনুপাত ও আপনার পছন্দ অনুযায়ী হোমপেজ ব্যানারের নিখুঁত সাইজ নির্বাচন করুন
            </p>
          </div>

          {settingsSuccess && (
            <span className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200 animate-in fade-in">
              <Check className="w-3.5 h-3.5" />
              <span>সার্ভারে সেভ হয়েছে! হোমপেজে সাথে সাথে আপডেট হবে।</span>
            </span>
          )}
        </div>

        {/* Aspect Ratio Presets */}
        <div>
          <label className="text-xs font-bold text-neutral-700 uppercase tracking-wider block mb-3">
            ব্যানার সাইজ / অ্যাসপেক্ট রেশিও নির্বাচন করুন:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            
            {/* 3:1 Standard (Recommended & matches screenshot) */}
            <div 
              onClick={() => handleSaveSettings({ height: 'standard', aspectRatio: '3/1' })}
              className={cn(
                "p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between",
                settings.height === 'standard' || settings.aspectRatio === '3/1'
                  ? "border-indigo-600 bg-indigo-50/50 shadow-sm ring-2 ring-indigo-600/10"
                  : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/30"
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-neutral-900">৩ : ১ স্ট্যান্ডার্ড ব্যানার</span>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-indigo-600 text-white">রিকমেন্ডেড</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed mb-3">
                  স্ক্রিনশটের হুবহু সাইজ (১২০০ × ৪০০ পিক্সেল)। ব্যানার একদম পারফেক্ট দেখায় এবং ছবি কাটে না।
                </p>
              </div>
              <div className="w-full aspect-[3/1] bg-neutral-200 rounded-lg flex items-center justify-center text-[10px] font-bold text-neutral-600 border border-neutral-300">
                3 : 1 Ratio
              </div>
            </div>

            {/* 2.8:1 Classic */}
            <div 
              onClick={() => handleSaveSettings({ height: 'classic', aspectRatio: '2.8/1' })}
              className={cn(
                "p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between",
                settings.height === 'classic' || settings.aspectRatio === '2.8/1'
                  ? "border-indigo-600 bg-indigo-50/50 shadow-sm ring-2 ring-indigo-600/10"
                  : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/30"
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-neutral-900">২.৮ : ১ ক্লাসিক ব্যানার</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed mb-3">
                  মাঝারি উচ্চতার চওড়া ব্যানার (১২০০ × ৪৩০ পিক্সেল)। টেক্সট ও গ্রাফিক্স খুব স্পষ্ট থাকে।
                </p>
              </div>
              <div className="w-full aspect-[2.8/1] bg-neutral-200 rounded-lg flex items-center justify-center text-[10px] font-bold text-neutral-600 border border-neutral-300">
                2.8 : 1 Ratio
              </div>
            </div>

            {/* 3.3:1 Panoramic Slim */}
            <div 
              onClick={() => handleSaveSettings({ height: 'panoramic', aspectRatio: '3.3/1' })}
              className={cn(
                "p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between",
                settings.height === 'panoramic' || settings.aspectRatio === '3.3/1'
                  ? "border-indigo-600 bg-indigo-50/50 shadow-sm ring-2 ring-indigo-600/10"
                  : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/30"
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-neutral-900">৩.৩ : ১ প্যানোরামিক স্লিম</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed mb-3">
                  স্লিম স্লিক ব্যানার (১২০০ × ৩৬০ পিক্সেল)। আধুনিক লুক দেয় এবং নিচে বেশি জায়গা খালি থাকে।
                </p>
              </div>
              <div className="w-full aspect-[3.3/1] bg-neutral-200 rounded-lg flex items-center justify-center text-[10px] font-bold text-neutral-600 border border-neutral-300">
                3.3 : 1 Ratio
              </div>
            </div>

            {/* 3.6:1 Compact */}
            <div 
              onClick={() => handleSaveSettings({ height: 'compact', aspectRatio: '3.6/1' })}
              className={cn(
                "p-4 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between",
                settings.height === 'compact' || settings.aspectRatio === '3.6/1'
                  ? "border-indigo-600 bg-indigo-50/50 shadow-sm ring-2 ring-indigo-600/10"
                  : "border-neutral-200 hover:border-neutral-300 bg-neutral-50/30"
              )}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-black text-neutral-900">৩.৬ : ১ কম্প্যাক্ট ব্যানার</span>
                </div>
                <p className="text-xs text-neutral-500 leading-relaxed mb-3">
                  কম্প্যাক্ট ব্যানার সাইজ (১২০০ × ৩৩০ পিক্সেল)। দ্রুত ব্রাউজিং ও মিনিমালিস্ট ডিজাইনের জন্য।
                </p>
              </div>
              <div className="w-full aspect-[3.6/1] bg-neutral-200 rounded-lg flex items-center justify-center text-[10px] font-bold text-neutral-600 border border-neutral-300">
                3.6 : 1 Ratio
              </div>
            </div>

          </div>
        </div>

        {/* Additional Slider Controls (Container Mode & Autoplay) */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-neutral-100">
          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1.5">কন্টেইনার উইডথ (Container Width)</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSaveSettings({ containerMode: 'boxed' })}
                className={cn(
                  "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border",
                  settings.containerMode !== 'full' 
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-sm" 
                    : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                )}
              >
                বক্সড (স্ক্রিনশটের মতো)
              </button>
              <button
                type="button"
                onClick={() => handleSaveSettings({ containerMode: 'full' })}
                className={cn(
                  "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border",
                  settings.containerMode === 'full' 
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-sm" 
                    : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                )}
              >
                ফুল উইডথ
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1.5">অটোপ্লে (স্বয়ংক্রিয় স্ক্রোল)</label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleSaveSettings({ autoplay: true })}
                className={cn(
                  "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border",
                  settings.autoplay 
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-sm" 
                    : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                )}
              >
                চালু (On)
              </button>
              <button
                type="button"
                onClick={() => handleSaveSettings({ autoplay: false })}
                className={cn(
                  "flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all border",
                  !settings.autoplay 
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-sm" 
                    : "bg-neutral-50 text-neutral-700 border-neutral-200 hover:bg-neutral-100"
                )}
              >
                বন্ধ (Off)
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold text-neutral-700 block mb-1.5">স্লাইড পরিবর্তন সময়</label>
            <select
              value={settings.interval || 5}
              onChange={(e) => handleSaveSettings({ interval: Number(e.target.value) })}
              className="w-full py-2 px-3 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              <option value={3}>৩ সেকেন্ড পর পর</option>
              <option value={4}>৪ সেকেন্ড পর পর</option>
              <option value={5}>৫ সেকেন্ড পর পর (স্ট্যান্ডার্ড)</option>
              <option value={7}>৭ সেকেন্ড পর পর</option>
              <option value={10}>১০ সেকেন্ড পর পর</option>
            </select>
          </div>
        </div>
      </div>

      {/* 2. LIVE INTERACTIVE SLIDER PREVIEW */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
            <h3 className="text-base font-bold text-neutral-900">
              সরাসরি প্রিভিউ (Live Preview in Admin)
            </h3>
          </div>
          <span className="text-xs text-neutral-500 font-medium">
            নির্বাচিত সাইজ: <strong className="text-neutral-900">{settings.aspectRatio || '3/1'} ({settings.height || 'standard'})</strong>
          </span>
        </div>

        {/* Live Mock Frame */}
        <div className="w-full bg-neutral-100 p-3 sm:p-4 rounded-2xl sm:rounded-3xl border border-neutral-200">
          <div 
            className={cn(
              "relative w-full rounded-2xl overflow-hidden shadow-sm border border-neutral-300 bg-neutral-900 transition-all duration-300",
              settings.aspectRatio === '3.3/1' ? "aspect-[3.3/1] max-h-[360px]" :
              settings.aspectRatio === '2.8/1' ? "aspect-[2.8/1] max-h-[430px]" :
              settings.aspectRatio === '3.6/1' ? "aspect-[3.6/1] max-h-[330px]" :
              "aspect-[3/1] max-h-[400px]"
            )}
          >
            {slides.filter(s => s.status === 'Active').map((slide, idx) => (
              <div
                key={slide.id}
                className={cn(
                  "absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out",
                  idx === previewSlideIdx ? "opacity-100 z-10" : "opacity-0 z-0 pointer-events-none"
                )}
              >
                <img 
                  src={slide.image} 
                  alt={slide.title} 
                  className="w-full h-full object-cover object-center" 
                />
              </div>
            ))}

            {/* Prev / Next controls in admin preview */}
            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setPreviewSlideIdx(prev => (prev === 0 ? slides.length - 1 : prev - 1))}
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-neutral-800 shadow-md flex items-center justify-center cursor-pointer transition-all"
                >
                  ‹
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewSlideIdx(prev => (prev + 1) % slides.length)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 rounded-full bg-white/90 hover:bg-white text-neutral-800 shadow-md flex items-center justify-center cursor-pointer transition-all"
                >
                  ›
                </button>
                <div className="absolute bottom-2.5 left-0 right-0 z-20 flex justify-center items-center gap-1.5 pointer-events-none">
                  {slides.map((_, i) => (
                    <span 
                      key={i} 
                      className={cn(
                        "rounded-full transition-all duration-300",
                        i === previewSlideIdx ? "bg-white w-5 h-1.5 shadow" : "bg-white/50 w-1.5 h-1.5"
                      )}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 3. SLIDES LIST CARD */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-neutral-200/80 shadow-sm space-y-6">
        <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
          <div>
            <h3 className="text-lg font-black text-neutral-900">
              ব্যানার স্লাইডার তালিকা ({slides.length} টি ব্যানার)
            </h3>
            <p className="text-xs text-neutral-500 mt-0.5">হোমপেজে প্রদর্শিত সক্রিয় ও নিষ্ক্রিয় ব্যানার তালিকা</p>
          </div>
          <span className="text-xs font-bold text-neutral-600 bg-neutral-100 px-3 py-1 rounded-full">
            সক্রিয়: {slides.filter(s => s.status === 'Active').length}
          </span>
        </div>

        <div className="space-y-4">
          {slides.map((slide, index) => (
            <div 
              key={slide.id} 
              className={cn(
                "border rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all hover:shadow-md",
                slide.status === 'Active' ? "border-neutral-200 bg-white" : "border-neutral-200 bg-neutral-50/60 opacity-60"
              )}
            >
              {/* Media Preview & Details */}
              <div className="flex items-center gap-4 flex-1 min-w-0">
                {/* Banner Thumbnail */}
                <div className="w-32 h-16 sm:w-44 sm:h-20 rounded-xl overflow-hidden bg-neutral-100 relative shrink-0 border border-neutral-200 shadow-sm">
                  <img src={slide.image} alt={slide.title} className="w-full h-full object-cover" />
                  <div className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-black/60 text-white">
                    #{index + 1}
                  </div>
                </div>

                {/* Text Info */}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-bold text-neutral-900 text-sm sm:text-base truncate">
                      {slide.title}
                    </h4>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-neutral-500">
                    <LinkIcon className="w-3 h-3 text-neutral-400 shrink-0" />
                    <span className="truncate max-w-md">{slide.link || '#'}</span>
                  </div>
                </div>
              </div>

              {/* Actions & Reordering */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0">
                {/* Reorder Buttons */}
                <div className="flex items-center bg-neutral-100 rounded-xl p-1 gap-1">
                  <button
                    onClick={() => moveOrder(index, 'up')}
                    disabled={index === 0}
                    title="উপরে নিন"
                    className="p-1.5 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 disabled:hover:text-neutral-500 rounded-lg hover:bg-white transition-all cursor-pointer"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => moveOrder(index, 'down')}
                    disabled={index === slides.length - 1}
                    title="নিচে নিন"
                    className="p-1.5 text-neutral-500 hover:text-neutral-900 disabled:opacity-30 disabled:hover:text-neutral-500 rounded-lg hover:bg-white transition-all cursor-pointer"
                  >
                    <ArrowDown className="w-4 h-4" />
                  </button>
                </div>

                {/* Status Toggle */}
                <button
                  onClick={() => toggleStatus(slide)}
                  className={cn(
                    "flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer",
                    slide.status === 'Active'
                      ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                      : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                  )}
                  title="স্ট্যাটাস পরিবর্তন"
                >
                  {slide.status === 'Active' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  <span>{slide.status}</span>
                </button>

                {/* Edit */}
                <button
                  onClick={() => handleOpenEdit(slide)}
                  className="p-2 text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-xl transition-all cursor-pointer"
                  title="ব্যানার এডিট করুন"
                >
                  <Edit className="w-4 h-4" />
                </button>

                {/* Delete */}
                <button
                  onClick={() => handleDelete(slide.id)}
                  className="p-2 text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl transition-all cursor-pointer"
                  title="ব্যানার ডিলিট করুন"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          {slides.length === 0 && (
            <div className="text-center py-12 text-neutral-400">
              <ImageIcon className="w-12 h-12 mx-auto mb-2 opacity-30" />
              <p className="text-sm font-medium">কোনো ব্যানার নেই। "নতুন ব্যানার আপলোড" বাটনে ক্লিক করুন।</p>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Slide Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-neutral-100 my-8">
            <div className="flex items-center justify-between border-b border-neutral-100 pb-4 mb-6">
              <div>
                <h3 className="text-xl font-black text-neutral-900">
                  {editingId ? 'ব্যানার এডিট করুন' : 'নতুন ব্যানার আপলোড করুন'}
                </h3>
                <p className="text-xs text-neutral-500 mt-0.5">ব্যানার ছবি আপলোড করুন অথবা সরাসরি ইমেজ লিংক দিন</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-neutral-400 hover:text-neutral-700 hover:bg-neutral-100 rounded-xl transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Image Upload / URL */}
              <div className="space-y-3">
                <label className="text-sm font-bold text-neutral-900">
                  ব্যানার ছবি (Banner Image) *
                </label>

                {/* Drag and Drop Zone */}
                <div
                  className={cn(
                    "border-2 border-dashed rounded-2xl p-5 text-center transition-all",
                    dragActive ? "border-indigo-600 bg-indigo-50" : "border-neutral-300 hover:border-indigo-400 bg-neutral-50/50"
                  )}
                  onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                  onDragLeave={() => setDragActive(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragActive(false);
                    const file = e.dataTransfer.files?.[0];
                    if (file) handleFileUpload(file);
                  }}
                >
                  {formData.image ? (
                    <div className="relative inline-block max-w-full">
                      <div className="rounded-xl overflow-hidden shadow-md max-w-md mx-auto aspect-[3/1] bg-neutral-100 relative">
                        <img 
                          src={formData.image} 
                          alt="Preview" 
                          className="w-full h-full object-cover" 
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, image: '' })}
                        className="absolute -top-3 -right-3 w-8 h-8 bg-white text-rose-600 rounded-full shadow-lg flex items-center justify-center hover:bg-rose-50 border border-neutral-200 cursor-pointer"
                        title="রিমুভ করুন"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-4">
                      <div className="w-12 h-12 bg-white shadow-sm rounded-xl flex items-center justify-center mb-2 text-indigo-600 border border-neutral-200">
                        <UploadCloud className="w-6 h-6" />
                      </div>
                      <p className="text-xs font-bold text-neutral-800 mb-1">
                        ব্যানার ফাইল ড্রপ করুন অথবা ব্রাউজ করুন
                      </p>
                      <p className="text-[11px] text-neutral-500 mb-3">
                        সাপোর্টেড ফরম্যাট: JPG, PNG, WEBP (প্রস্তাবিত সাইজ: 1920 × 640 বা 1200 × 400 px)
                      </p>
                      <label className="cursor-pointer bg-neutral-900 text-white px-4 py-2 rounded-xl text-xs font-bold hover:bg-neutral-800 transition-all shadow-sm">
                        ফাইল সিলেক্ট করুন
                        <input
                          type="file"
                          className="hidden"
                          accept="image/*"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) handleFileUpload(file);
                          }}
                        />
                      </label>
                    </div>
                  )}
                </div>

                {/* Direct URL input */}
                <div className="space-y-1">
                  <label className="text-xs font-medium text-neutral-600">অথবা সরাসরি ইমেজ লিংক (URL) দিন:</label>
                  <input
                    type="url"
                    placeholder="https://example.com/website-banner.jpg"
                    value={formData.image || ''}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-600/20"
                  />
                </div>
              </div>

              {/* Title */}
              <div className="space-y-1">
                <label className="text-sm font-bold text-neutral-900">ব্যানার শিরোনাম / অফার বিবরণ (Title) *</label>
                <input
                  required
                  type="text"
                  placeholder="যেমন: আপনার ব্যবসার জন্য প্রস্তুত ওয়েবসাইট বেছে নিন ও অর্ডার করুন"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              {/* Link */}
              <div className="space-y-1">
                <label className="text-sm font-bold text-neutral-900">ক্লিক করলে কোথায় যাবে (Banner Link)</label>
                <input
                  type="text"
                  placeholder="যেমন: /templates বা /custom-project"
                  value={formData.link || ''}
                  onChange={(e) => setFormData({ ...formData, link: e.target.value })}
                  className="w-full px-4 py-2.5 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-medium outline-none focus:ring-2 focus:ring-indigo-600/20"
                />
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="text-sm font-bold text-neutral-900">স্ট্যাটাস (Status)</label>
                <select
                  value={formData.status || 'Active'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full px-4 py-2 bg-neutral-50 border border-neutral-200 rounded-xl text-xs font-bold outline-none focus:ring-2 focus:ring-indigo-600/20"
                >
                  <option value="Active">সক্রিয় (Active - ওয়েবসাইটে দেখাবে)</option>
                  <option value="Inactive">নিষ্ক্রিয় (Inactive - সাময়িক বন্ধ)</option>
                </select>
              </div>

              {/* Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 bg-neutral-100 text-neutral-700 text-xs font-bold rounded-xl hover:bg-neutral-200 transition-all cursor-pointer"
                >
                  বাতিল
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl shadow-lg shadow-indigo-600/30 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle className="w-4 h-4" />
                  <span>{editingId ? 'আপডেট করুন' : 'ব্যানার সেভ করুন'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
