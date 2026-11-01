import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, Search, Edit, Trash2, Eye, EyeOff, Copy, FileText, 
  Image as ImageIcon, CheckCircle, UploadCloud, X, Monitor, Tablet, 
  Smartphone, Sparkles, Check, Link as LinkIcon, RefreshCw, Layers
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Template, getStoredTemplates, fetchTemplates, saveTemplate, deleteTemplate, getStoredCategories, CategoryInfo } from '../../data/templates';
import { useLanguage } from '../../contexts/LanguageContext';

export function Websites() {
  const { t } = useLanguage();
  const [websites, setWebsitesState] = useState<Template[]>([]);
  const [categories, setCategories] = useState<CategoryInfo[]>([]);

  useEffect(() => {
    setWebsitesState(getStoredTemplates());
    setCategories(getStoredCategories());
    fetchTemplates().then(data => {
      if (data && data.length > 0) setWebsitesState(data);
    });
  }, []);

  const setWebsites = (newWebsites: Template[] | ((prev: Template[]) => Template[])) => {
    setWebsitesState((prev) => {
      const updated = typeof newWebsites === 'function' ? newWebsites(prev) : newWebsites;
      localStorage.setItem('wcs_templates', JSON.stringify(updated));
      return updated;
    });
  };

  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Preview tab in admin form
  const [adminPreviewDevice, setAdminPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [urlInputDevice, setUrlInputDevice] = useState<'desktop' | 'tablet' | 'mobile' | null>(null);
  const [tempUrl, setTempUrl] = useState('');

  const initialFormState: Partial<Template> = {
    title: '',
    category: categories[0]?.name || '',
    coverImage: '',
    desktopImage: '',
    tabletImage: '',
    mobileImage: '',
    liveUrl: '',
    startingPrice: 0,
    deliveryTime: '7 days',
    urgentDeliveryPossible: false,
    urgentDeliveryCharge: 0,
    downPaymentAmount: 0,
    installmentAvailable: false,
    installmentOptions: [],
    description: '',
    adminStatus: 'Active',
    features: [],
    technology: []
  };

  const [formData, setFormData] = useState<Partial<Template>>(initialFormState);
  const [dragTarget, setDragTarget] = useState<'cover' | 'desktop' | 'tablet' | 'mobile' | null>(null);

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this website?')) {
      await deleteTemplate(id);
      setWebsites(websites.filter(w => w.id !== id));
    }
  };

  const toggleStatus = async (id: string, currentStatus: string = 'Active') => {
    const newStatus = currentStatus === 'Active' ? 'Hidden' : 'Active';
    const target = websites.find(w => w.id === id);
    if (target) {
       const updatedTarget = { ...target, adminStatus: newStatus as any };
       await saveTemplate(updatedTarget);
       setWebsites(websites.map(w => w.id === id ? updatedTarget : w));
    }
  };

  const handleDuplicate = async (website: Template) => {
    if (confirm('Duplicate this website?')) {
      const copy: Template = { 
        ...website, 
        id: `wcs-${Date.now()}`, 
        title: `${website.title} (Copy)`,
        desktopImage: website.desktopImage || website.coverImage,
        tabletImage: website.tabletImage || website.coverImage,
        mobileImage: website.mobileImage || website.coverImage,
      };
      await saveTemplate(copy);
      setWebsites([copy, ...websites]);
    }
  };

  const handleCopyId = (id: string) => {
    navigator.clipboard.writeText(id);
    alert('Website ID Copied: ' + id);
  };

  const handleImageFile = (target: 'cover' | 'desktop' | 'tablet' | 'mobile', file: File) => {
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
    reader.onload = (ev) => {
      const result = ev.target?.result as string;
      if (target === 'cover') {
        setFormData(prev => ({ 
          ...prev, 
          coverImage: result,
          // Pre-populate device previews if currently empty
          desktopImage: prev.desktopImage || result,
          tabletImage: prev.tabletImage || result,
          mobileImage: prev.mobileImage || result
        }));
      } else if (target === 'desktop') {
        setFormData(prev => ({ ...prev, desktopImage: result }));
      } else if (target === 'tablet') {
        setFormData(prev => ({ ...prev, tabletImage: result }));
      } else if (target === 'mobile') {
        setFormData(prev => ({ ...prev, mobileImage: result }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleApplyUrl = (device: 'desktop' | 'tablet' | 'mobile') => {
    if (!tempUrl.trim()) return;
    if (device === 'desktop') setFormData(prev => ({ ...prev, desktopImage: tempUrl.trim() }));
    if (device === 'tablet') setFormData(prev => ({ ...prev, tabletImage: tempUrl.trim() }));
    if (device === 'mobile') setFormData(prev => ({ ...prev, mobileImage: tempUrl.trim() }));
    setUrlInputDevice(null);
    setTempUrl('');
  };

  const handleSyncThumbnailToAll = () => {
    if (!formData.coverImage) {
      alert('অনুগ্রহ করে আগে প্রধান থাম্বনেইল আপলোড করুন।');
      return;
    }
    setFormData(prev => ({
      ...prev,
      desktopImage: prev.coverImage,
      tabletImage: prev.coverImage,
      mobileImage: prev.coverImage
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const desktopImg = formData.desktopImage || formData.coverImage || '';
    const tabletImg = formData.tabletImage || formData.coverImage || '';
    const mobileImg = formData.mobileImage || formData.coverImage || '';
    const coverImg = formData.coverImage || desktopImg || '';
    const gallery = [desktopImg, tabletImg, mobileImg].filter(Boolean);

    const submissionData: Partial<Template> = {
      ...formData,
      coverImage: coverImg,
      desktopImage: desktopImg,
      tabletImage: tabletImg,
      mobileImage: mobileImg,
      gallery: gallery.length > 0 ? gallery : (coverImg ? [coverImg] : [])
    };

    if (editingId) {
      const target = websites.find(w => w.id === editingId);
      if (target) {
         const updatedTarget = { ...target, ...submissionData } as Template;
         await saveTemplate(updatedTarget);
         setWebsites(websites.map(w => w.id === editingId ? updatedTarget : w));
      }
    } else {
      const newWebsite: Template = {
        ...(submissionData as Template),
        id: `wcs-${Date.now()}`,
        lastUpdated: new Date().toISOString(),
        status: 'Live',
        totalOrders: 0
      };
      await saveTemplate(newWebsite);
      setWebsites([newWebsite, ...websites]);
    }
    alert(`Website ${editingId ? 'updated' : 'uploaded'} successfully!`);
    setIsAdding(false);
    setEditingId(null);
  };

  const handleEdit = (website: Template) => {
    setFormData({
      ...website,
      adminStatus: website.adminStatus || 'Active',
      coverImage: website.coverImage || website.image || '',
      desktopImage: website.desktopImage || website.coverImage || website.image || '',
      tabletImage: website.tabletImage || website.coverImage || website.image || '',
      mobileImage: website.mobileImage || website.coverImage || website.image || '',
    });
    setEditingId(website.id);
    setIsAdding(true);
  };

  const filteredWebsites = websites.filter(w => {
    const matchSearch = w.title.toLowerCase().includes(searchTerm.toLowerCase()) || w.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchCat = categoryFilter === 'All' || w.category === categoryFilter;
    const adminStat = w.adminStatus || 'Active';
    const matchStatus = statusFilter === 'All' || adminStat === statusFilter;
    return matchSearch && matchCat && matchStatus;
  });

  if (isAdding) {
    const activePreviewImg = 
      adminPreviewDevice === 'desktop' 
        ? (formData.desktopImage || formData.coverImage)
        : adminPreviewDevice === 'tablet'
        ? (formData.tabletImage || formData.coverImage)
        : (formData.mobileImage || formData.coverImage);

    return (
      <div className="animate-in fade-in zoom-in-95 duration-300">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-black text-neutral-900 tracking-tight">
              {editingId ? 'ওয়েবসাইট এডিট করুন (Edit Website)' : 'নতুন ওয়েবসাইট আপলোড করুন (Upload New Website)'}
            </h2>
            <p className="text-sm text-neutral-500 mt-1">
              ওয়েবসাইটের মৌলিক তথ্য এবং ডেস্কটপ, ট্যাবলেট ও মোবাইলের ডেমো স্ক্রিনশট সেট করুন
            </p>
          </div>
          <button 
            onClick={() => { setIsAdding(false); setEditingId(null); }}
            className="px-5 py-2.5 text-neutral-600 bg-white border border-neutral-200 rounded-xl font-bold hover:bg-neutral-50 transition-colors shadow-sm"
          >
            Cancel
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          
          {/* Basic Information */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm">
            <h3 className="text-lg font-bold text-neutral-900 mb-6">Basic Information (প্রাথমিক তথ্য)</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-900">Website Name *</label>
                <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-medium" placeholder="যেমন: ড্রপশিপিং প্রো ই-কমার্স" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-900">Website Category *</label>
                <select required value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-medium">
                  {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-900">Website Price (BDT) *</label>
                <input required type="number" value={formData.startingPrice} onChange={e => setFormData({...formData, startingPrice: Number(e.target.value)})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-medium" placeholder="৳ ২৫,০০০" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-900">Down Payment Amount (BDT) *</label>
                <input required type="number" value={formData.downPaymentAmount || ''} onChange={e => setFormData({...formData, downPaymentAmount: Number(e.target.value)})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-medium" placeholder="৳ ৫,০০০ (সাধারণত ২০%)" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-900">Delivery Time *</label>
                <input required type="text" value={formData.deliveryTime} onChange={e => setFormData({...formData, deliveryTime: e.target.value})} placeholder="e.g. 5-7 Days" className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-medium" />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-neutral-900">Live Website URL *</label>
                <input required type="url" value={formData.liveUrl} onChange={e => setFormData({...formData, liveUrl: e.target.value})} placeholder="https://example.com" className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-medium" />
              </div>
            </div>
          </div>

          {/* Primary Thumbnail Upload */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Website Main Thumbnail (প্রধান থাম্বনেইল) *</h3>
                <p className="text-xs text-neutral-500 mt-0.5">ওয়েবসাইট কার্ড ও লিস্টে এই ইমেজটি প্রাথমিক কাভার হিসেবে প্রদর্শিত হবে।</p>
              </div>
              {formData.coverImage && (
                <button
                  type="button"
                  onClick={handleSyncThumbnailToAll}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 rounded-xl text-xs font-bold transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>সব ডিভাইসে কপি করুন</span>
                </button>
              )}
            </div>

            <div 
              className={cn(
                "border-2 border-dashed rounded-3xl p-6 text-center transition-all",
                dragTarget === 'cover' ? "border-indigo-600 bg-indigo-50" : "border-neutral-300 hover:border-indigo-400 bg-neutral-50/50"
              )}
              onDragOver={(e) => { e.preventDefault(); setDragTarget('cover'); }}
              onDragLeave={() => setDragTarget(null)}
              onDrop={(e) => {
                e.preventDefault();
                setDragTarget(null);
                const file = e.dataTransfer.files?.[0];
                if (file) handleImageFile('cover', file);
              }}
            >
              {formData.coverImage ? (
                <div className="relative inline-block">
                  <img src={formData.coverImage} alt="Thumbnail Preview" className="max-h-60 rounded-2xl shadow-md object-cover" />
                  <button 
                    type="button" 
                    onClick={() => setFormData({...formData, coverImage: ''})}
                    className="absolute -top-3 -right-3 w-8 h-8 bg-white text-rose-600 rounded-full shadow-lg flex items-center justify-center hover:bg-rose-50 border border-rose-100 transition-transform hover:scale-110"
                    title="Remove Thumbnail"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-6">
                  <div className="w-16 h-16 bg-white shadow-sm rounded-2xl flex items-center justify-center mb-3 text-indigo-600 border border-neutral-200">
                    <UploadCloud className="w-8 h-8" />
                  </div>
                  <h4 className="text-base font-bold text-neutral-900 mb-1">ওয়েবসাইট থাম্বনেইল আপলোড করুন</h4>
                  <p className="text-xs text-neutral-500 mb-3">Drag & drop your image here, or browse files</p>
                  <label className="cursor-pointer bg-neutral-900 hover:bg-neutral-800 text-white px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-sm">
                    Browse File
                    <input 
                      type="file" 
                      className="hidden" 
                      accept="image/jpeg, image/png, image/jpg, image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageFile('cover', file);
                      }}
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* DEVICE PREVIEW IMAGES SECTION (User explicitly requested Desktop, Tablet, Mobile) */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm space-y-6">
            <div className="border-b border-neutral-100 pb-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-indigo-50 text-indigo-600 rounded-xl flex items-center justify-center">
                    <Layers className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-neutral-900">
                      রেসপনসিভ ডেমো ইমেজ (Desktop, Tablet & Mobile Previews)
                    </h3>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      ব্যবহারকারী যখন ডেমো পেজে ডেস্কটপ, ট্যাবলেট বা মোবাইল স্ক্রিন সিলেক্ট করবেন, তখন যথাক্রমে এই ইমেজগুলো প্রদর্শিত হবে।
                    </p>
                  </div>
                </div>

                {formData.coverImage && (
                  <button
                    type="button"
                    onClick={handleSyncThumbnailToAll}
                    className="flex items-center gap-1.5 px-4 py-2 bg-indigo-600 text-white hover:bg-indigo-700 rounded-xl text-xs font-bold transition-all shadow-md shadow-indigo-200"
                    title="কভার ইমেজটিকে সব ডিভাইসের ডেমো ইমেজ হিসেবে সেট করুন"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>থাম্বনেইল সব ডিভাইসে সেট করুন</span>
                  </button>
                )}
              </div>
            </div>

            {/* 3 Columns: Desktop, Tablet, Mobile */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* 1. Desktop Demo Image */}
              <div className="bg-neutral-50/70 border border-neutral-200/80 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-indigo-100 text-indigo-700 rounded-lg">
                        <Monitor className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-neutral-900 text-sm">ডেস্কটপ ইমেজ (Desktop)</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-indigo-100/70 text-indigo-700 px-2 py-0.5 rounded-md">
                      16:9 Landscape
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mb-4">
                    কম্পিউটার ও ল্যাপটপ স্ক্রিনের জন্য ডেমো স্ক্রিনশট (১৯২০ × ১০৮০ রিকমেন্ডেড)
                  </p>

                  {/* Desktop Preview Area */}
                  <div 
                    className={cn(
                      "aspect-[16/10] bg-neutral-900 rounded-xl border border-neutral-700 overflow-hidden relative mb-4 flex flex-col group transition-all",
                      dragTarget === 'desktop' ? "ring-2 ring-indigo-500 scale-[1.01]" : ""
                    )}
                    onDragOver={(e) => { e.preventDefault(); setDragTarget('desktop'); }}
                    onDragLeave={() => setDragTarget(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragTarget(null);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleImageFile('desktop', file);
                    }}
                  >
                    {/* Miniature Browser Header */}
                    <div className="h-5 bg-neutral-800 px-2 flex items-center gap-1 border-b border-neutral-700 shrink-0">
                      <div className="w-2 h-2 rounded-full bg-rose-500/80"></div>
                      <div className="w-2 h-2 rounded-full bg-amber-500/80"></div>
                      <div className="w-2 h-2 rounded-full bg-emerald-500/80"></div>
                      <span className="text-[9px] text-neutral-400 font-mono ml-1 truncate">Desktop View</span>
                    </div>

                    {formData.desktopImage ? (
                      <div className="relative flex-1 w-full h-full bg-white overflow-hidden">
                        <img 
                          src={formData.desktopImage} 
                          alt="Desktop Demo" 
                          className="w-full h-full object-cover object-top"
                        />
                        <button
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, desktopImage: '' }))}
                          className="absolute top-2 right-2 p-1 bg-white/90 text-rose-600 hover:bg-white rounded-lg shadow-sm border border-neutral-200"
                          title="Remove Desktop Image"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <div className="flex-1 flex flex-col items-center justify-center p-3 text-center">
                        <Monitor className="w-8 h-8 text-neutral-600 mb-1" />
                        <span className="text-[11px] text-neutral-400 font-medium">ডেস্কটপ ইমেজ সেট নেই</span>
                        <span className="text-[10px] text-neutral-500 mt-0.5">ফাইল ড্রপ করুন অথবা নিচে আপলোড করুন</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Upload or Link Input Controls */}
                <div className="space-y-2 pt-2 border-t border-neutral-200">
                  <div className="flex items-center gap-2">
                    <label className="flex-1 cursor-pointer bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-300 px-3 py-2 rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5">
                      <UploadCloud className="w-3.5 h-3.5 text-indigo-600" />
                      <span>{formData.desktopImage ? 'ছবি পরিবর্তন করুন' : 'ছবি আপলোড করুন'}</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/jpeg, image/png, image/jpg, image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFile('desktop', file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setUrlInputDevice(urlInputDevice === 'desktop' ? null : 'desktop');
                        setTempUrl(formData.desktopImage || '');
                      }}
                      className={cn(
                        "p-2 rounded-xl border text-xs font-bold transition-all",
                        urlInputDevice === 'desktop' ? "bg-indigo-600 text-white border-indigo-600" : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                      )}
                      title="Add via Image URL"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {urlInputDevice === 'desktop' && (
                    <div className="flex items-center gap-1.5 animate-in fade-in duration-200">
                      <input 
                        type="url" 
                        placeholder="https://.../desktop.png"
                        value={tempUrl}
                        onChange={e => setTempUrl(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg outline-none focus:ring-1 focus:ring-indigo-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyUrl('desktop')}
                        className="px-2.5 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-700"
                      >
                        Set
                      </button>
                    </div>
                  )}

                  {formData.desktopImage ? (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                      <Check className="w-3 h-3" />
                      <span>ডেস্কটপ ইমেজ সেট করা আছে</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-neutral-400">
                      * সেট না থাকলে প্রধান থাম্বনেইল ব্যবহার করা হবে
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Tablet Demo Image */}
              <div className="bg-neutral-50/70 border border-neutral-200/80 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-purple-100 text-purple-700 rounded-lg">
                        <Tablet className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-neutral-900 text-sm">ট্যাবলেট ইমেজ (Tablet)</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-purple-100/70 text-purple-700 px-2 py-0.5 rounded-md">
                      3:4 Tablet
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mb-4">
                    ট্যাবলেট ও আইপ্যাড স্ক্রিনের জন্য ডেমো স্ক্রিনশট (৭৬৮ × ১০২৪ রিকমেন্ডেড)
                  </p>

                  {/* Tablet Preview Area */}
                  <div 
                    className={cn(
                      "aspect-[16/10] bg-neutral-900 rounded-xl border border-neutral-700 overflow-hidden relative mb-4 flex items-center justify-center p-2 group transition-all",
                      dragTarget === 'tablet' ? "ring-2 ring-purple-500 scale-[1.01]" : ""
                    )}
                    onDragOver={(e) => { e.preventDefault(); setDragTarget('tablet'); }}
                    onDragLeave={() => setDragTarget(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragTarget(null);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleImageFile('tablet', file);
                    }}
                  >
                    <div className="w-[140px] h-[130px] rounded-lg border-2 border-neutral-700 bg-neutral-950 overflow-hidden relative flex flex-col shadow-md">
                      <div className="h-3 bg-neutral-800 flex items-center justify-center shrink-0">
                        <div className="w-1.5 h-1.5 rounded-full bg-neutral-600"></div>
                      </div>
                      {formData.tabletImage ? (
                        <div className="relative flex-1 w-full h-full bg-white overflow-hidden">
                          <img 
                            src={formData.tabletImage} 
                            alt="Tablet Demo" 
                            className="w-full h-full object-cover object-top"
                          />
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, tabletImage: '' }))}
                            className="absolute top-1 right-1 p-1 bg-white/90 text-rose-600 hover:bg-white rounded shadow-sm"
                            title="Remove Tablet Image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-1 text-center">
                          <Tablet className="w-6 h-6 text-neutral-600 mb-0.5" />
                          <span className="text-[9px] text-neutral-400">ট্যাবলেট ইমেজ</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Upload or Link Input Controls */}
                <div className="space-y-2 pt-2 border-t border-neutral-200">
                  <div className="flex items-center gap-2">
                    <label className="flex-1 cursor-pointer bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-300 px-3 py-2 rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5">
                      <UploadCloud className="w-3.5 h-3.5 text-purple-600" />
                      <span>{formData.tabletImage ? 'ছবি পরিবর্তন করুন' : 'ছবি আপলোড করুন'}</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/jpeg, image/png, image/jpg, image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFile('tablet', file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setUrlInputDevice(urlInputDevice === 'tablet' ? null : 'tablet');
                        setTempUrl(formData.tabletImage || '');
                      }}
                      className={cn(
                        "p-2 rounded-xl border text-xs font-bold transition-all",
                        urlInputDevice === 'tablet' ? "bg-purple-600 text-white border-purple-600" : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                      )}
                      title="Add via Image URL"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {urlInputDevice === 'tablet' && (
                    <div className="flex items-center gap-1.5 animate-in fade-in duration-200">
                      <input 
                        type="url" 
                        placeholder="https://.../tablet.png"
                        value={tempUrl}
                        onChange={e => setTempUrl(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg outline-none focus:ring-1 focus:ring-purple-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyUrl('tablet')}
                        className="px-2.5 py-1.5 bg-purple-600 text-white rounded-lg text-xs font-bold hover:bg-purple-700"
                      >
                        Set
                      </button>
                    </div>
                  )}

                  {formData.tabletImage ? (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                      <Check className="w-3 h-3" />
                      <span>ট্যাবলেট ইমেজ সেট করা আছে</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-neutral-400">
                      * সেট না থাকলে প্রধান থাম্বনেইল ব্যবহার করা হবে
                    </div>
                  )}
                </div>
              </div>

              {/* 3. Mobile Demo Image */}
              <div className="bg-neutral-50/70 border border-neutral-200/80 rounded-2xl p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-lg">
                        <Smartphone className="w-4 h-4" />
                      </div>
                      <span className="font-bold text-neutral-900 text-sm">মোবাইল ইমেজ (Mobile)</span>
                    </div>
                    <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100/70 text-emerald-700 px-2 py-0.5 rounded-md">
                      9:19 Portrait
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mb-4">
                    স্মার্টফোন স্ক্রিনের জন্য ডেমো স্ক্রিনশট (৩৭৫ × ৮১২ রিকমেন্ডেড)
                  </p>

                  {/* Mobile Preview Area */}
                  <div 
                    className={cn(
                      "aspect-[16/10] bg-neutral-900 rounded-xl border border-neutral-700 overflow-hidden relative mb-4 flex items-center justify-center p-2 group transition-all",
                      dragTarget === 'mobile' ? "ring-2 ring-emerald-500 scale-[1.01]" : ""
                    )}
                    onDragOver={(e) => { e.preventDefault(); setDragTarget('mobile'); }}
                    onDragLeave={() => setDragTarget(null)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragTarget(null);
                      const file = e.dataTransfer.files?.[0];
                      if (file) handleImageFile('mobile', file);
                    }}
                  >
                    <div className="w-[80px] h-[135px] rounded-2xl border-2 border-neutral-700 bg-neutral-950 overflow-hidden relative flex flex-col shadow-md">
                      <div className="h-2.5 bg-neutral-800 flex items-center justify-center shrink-0">
                        <div className="w-6 h-1 bg-neutral-950 rounded-full"></div>
                      </div>
                      {formData.mobileImage ? (
                        <div className="relative flex-1 w-full h-full bg-white overflow-hidden">
                          <img 
                            src={formData.mobileImage} 
                            alt="Mobile Demo" 
                            className="w-full h-full object-cover object-top"
                          />
                          <button
                            type="button"
                            onClick={() => setFormData(prev => ({ ...prev, mobileImage: '' }))}
                            className="absolute top-1 right-1 p-1 bg-white/90 text-rose-600 hover:bg-white rounded shadow-sm"
                            title="Remove Mobile Image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-1 text-center">
                          <Smartphone className="w-5 h-5 text-neutral-600 mb-0.5" />
                          <span className="text-[8px] text-neutral-400">মোবাইল ইমেজ</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Upload or Link Input Controls */}
                <div className="space-y-2 pt-2 border-t border-neutral-200">
                  <div className="flex items-center gap-2">
                    <label className="flex-1 cursor-pointer bg-white hover:bg-neutral-100 text-neutral-800 border border-neutral-300 px-3 py-2 rounded-xl text-xs font-bold text-center transition-all flex items-center justify-center gap-1.5">
                      <UploadCloud className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{formData.mobileImage ? 'ছবি পরিবর্তন করুন' : 'ছবি আপলোড করুন'}</span>
                      <input 
                        type="file" 
                        className="hidden" 
                        accept="image/jpeg, image/png, image/jpg, image/webp"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) handleImageFile('mobile', file);
                        }}
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setUrlInputDevice(urlInputDevice === 'mobile' ? null : 'mobile');
                        setTempUrl(formData.mobileImage || '');
                      }}
                      className={cn(
                        "p-2 rounded-xl border text-xs font-bold transition-all",
                        urlInputDevice === 'mobile' ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-neutral-700 border-neutral-300 hover:bg-neutral-100"
                      )}
                      title="Add via Image URL"
                    >
                      <LinkIcon className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {urlInputDevice === 'mobile' && (
                    <div className="flex items-center gap-1.5 animate-in fade-in duration-200">
                      <input 
                        type="url" 
                        placeholder="https://.../mobile.png"
                        value={tempUrl}
                        onChange={e => setTempUrl(e.target.value)}
                        className="flex-1 px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-lg outline-none focus:ring-1 focus:ring-emerald-600"
                      />
                      <button
                        type="button"
                        onClick={() => handleApplyUrl('mobile')}
                        className="px-2.5 py-1.5 bg-emerald-600 text-white rounded-lg text-xs font-bold hover:bg-emerald-700"
                      >
                        Set
                      </button>
                    </div>
                  )}

                  {formData.mobileImage ? (
                    <div className="flex items-center gap-1 text-[11px] text-emerald-600 font-semibold">
                      <Check className="w-3 h-3" />
                      <span>মোবাইল ইমেজ সেট করা আছে</span>
                    </div>
                  ) : (
                    <div className="text-[10px] text-neutral-400">
                      * সেট না থাকলে প্রধান থাম্বনেইল ব্যবহার করা হবে
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* LIVE PREVIEW TESTER IN ADMIN PANEL */}
            <div className="bg-neutral-950 rounded-2xl p-4 sm:p-6 text-white space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-800 pb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-bold text-neutral-200 uppercase tracking-wider">লাইভ প্রিভিউ টেস্টার (Live Interactive Tester)</span>
                </div>

                <div className="bg-neutral-900 p-1 rounded-xl flex items-center gap-1 border border-neutral-800">
                  <button
                    type="button"
                    onClick={() => setAdminPreviewDevice('desktop')}
                    className={cn(
                      "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                      adminPreviewDevice === 'desktop' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400 hover:text-white"
                    )}
                  >
                    <Monitor className="w-3.5 h-3.5" />
                    <span>ডেস্কটপ</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminPreviewDevice('tablet')}
                    className={cn(
                      "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                      adminPreviewDevice === 'tablet' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400 hover:text-white"
                    )}
                  >
                    <Tablet className="w-3.5 h-3.5" />
                    <span>ট্যাবলেট</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setAdminPreviewDevice('mobile')}
                    className={cn(
                      "flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold transition-all",
                      adminPreviewDevice === 'mobile' ? "bg-white text-neutral-900 shadow-sm" : "text-neutral-400 hover:text-white"
                    )}
                  >
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>মোবাইল</span>
                  </button>
                </div>
              </div>

              {/* Mock Viewport */}
              <div className="min-h-[260px] max-h-[380px] bg-neutral-900/60 rounded-xl flex items-center justify-center p-4 overflow-hidden border border-neutral-800/80">
                {activePreviewImg ? (
                  <div className={cn(
                    "bg-white shadow-2xl overflow-hidden transition-all duration-300 ease-out border border-neutral-800 flex flex-col",
                    adminPreviewDevice === 'desktop' ? "w-full max-w-[620px] aspect-[16/9] rounded-xl" :
                    adminPreviewDevice === 'tablet' ? "w-[380px] max-w-full aspect-[3/4] rounded-2xl border-4" :
                    "w-[200px] max-w-full aspect-[9/19] rounded-[2rem] border-4"
                  )}>
                    <div className="h-4 bg-neutral-800 shrink-0 flex items-center px-2 gap-1 border-b border-neutral-700">
                      <div className="w-1.5 h-1.5 rounded-full bg-rose-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500"></div>
                      <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                    </div>
                    <img 
                      src={activePreviewImg} 
                      alt="Device Live Preview" 
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="text-center py-8 text-neutral-500">
                    <ImageIcon className="w-8 h-8 mx-auto mb-2 opacity-40" />
                    <p className="text-xs">কোনো ইমেজ আপলোড করা হয়নি। যেকোনো ইমেজ আপলোড করলে এখানে লাইভ ফ্রেম দেখা যাবে।</p>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-neutral-400">
                <span>
                  {adminPreviewDevice === 'desktop' && 'প্রদর্শিত হচ্ছে: ডেস্কটপ প্রিভিউ (1920 × 1080 px)'}
                  {adminPreviewDevice === 'tablet' && 'প্রদর্শিত হচ্ছে: ট্যাবলেট প্রিভিউ (768 × 1024 px)'}
                  {adminPreviewDevice === 'mobile' && 'প্রদর্শিত হচ্ছে: মোবাইল স্ক্রিন প্রিভিউ (375 × 812 px)'}
                </span>
                <span className="text-emerald-400 font-semibold">
                  ✓ গ্রাহকদের কাছে ঠিক এই ফ্রেমেই প্রদর্শিত হবে
                </span>
              </div>
            </div>
          </div>

          {/* Description */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm">
            <h3 className="text-lg font-bold text-neutral-900 mb-6">Website Description (ওয়েবসাইটের বিবরণ) *</h3>
            <div className="space-y-2">
              <label className="text-sm font-bold text-neutral-900">Detailed Description (Features, Services, Hosting etc.) *</label>
              <textarea 
                required 
                rows={8} 
                value={formData.description} 
                onChange={e => setFormData({...formData, description: e.target.value})} 
                className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 text-sm resize-y font-medium" 
                placeholder="- ওয়েবসাইটের মূল ফিচারসমূহ&#10;- কী কী সুবিধা অন্তর্ভুক্ত&#10;- হোস্টিং ও ডোমেইন সংক্রান্ত তথ্য&#10;- সাপোর্ট ও ওয়ারেন্টি&#10;- টেকনোলজি স্ট্যাক"
              ></textarea>
            </div>
          </div>

          {/* Status */}
          <div className="bg-white rounded-3xl p-6 md:p-8 border border-neutral-100 shadow-sm">
            <h3 className="text-lg font-bold text-neutral-900 mb-6">Website Status (ওয়েবসাইট স্ট্যাটাস)</h3>
            <div className="space-y-2 max-w-sm">
              <select value={formData.adminStatus || 'Active'} onChange={e => setFormData({...formData, adminStatus: e.target.value as any})} className="w-full px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 font-bold">
                <option value="Active">Active (ওয়েবসাইটে দৃশ্যমান)</option>
                <option value="Hidden">Hidden (লুকিয়ে রাখা)</option>
                <option value="Draft">Draft (খসড়া)</option>
              </select>
            </div>
          </div>

          <div className="flex items-center justify-end gap-4">
            <button 
              type="button"
              onClick={() => { setIsAdding(false); setEditingId(null); }}
              className="px-6 py-3.5 bg-neutral-100 text-neutral-700 rounded-xl font-bold hover:bg-neutral-200 transition-all"
            >
              Cancel
            </button>
            <button 
              type="submit" 
              className="px-8 py-3.5 bg-indigo-600 text-white rounded-xl font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-all flex items-center gap-2"
            >
              <CheckCircle className="w-5 h-5" />
              <span>{editingId ? 'Save Changes (সংরক্ষণ করুন)' : 'Upload Website (ওয়েবসাইট আপলোড করুন)'}</span>
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight">{t('admin.website_management')}</h2>
          <p className="text-neutral-500 font-medium mt-1">ওয়েবসাইটসমূহ পরিচালনা করুন এবং ডেস্কটপ, ট্যাবলেট ও মোবাইলের ডেমো ইমেজ সেট করুন</p>
        </div>
        <button 
          onClick={() => { setFormData(initialFormState); setIsAdding(true); }}
          className="flex items-center gap-2 bg-indigo-600 text-white px-5 py-2.5 rounded-xl font-bold shadow-lg shadow-indigo-600/30 hover:bg-indigo-700 transition-all"
        >
          <PlusCircle className="w-5 h-5" />
          <span>Upload Website</span>
        </button>
      </div>

      <div className="bg-white rounded-3xl p-6 border border-neutral-100 shadow-sm">
        
        {/* Filters */}
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 min-w-[200px] relative">
            <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-neutral-400" />
            <input 
              type="text" 
              placeholder="Search by title or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
          </div>
          <select value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)} className="px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 min-w-[150px]">
            <option value="All">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="px-4 py-3 bg-neutral-50 border border-neutral-200 rounded-xl outline-none focus:ring-2 focus:ring-indigo-600/20 min-w-[150px]">
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Hidden">Hidden</option>
            <option value="Draft">Draft</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left whitespace-nowrap">
            <thead>
              <tr className="border-b border-neutral-100">
                <th className="pb-4 font-bold text-neutral-400 text-sm">Website</th>
                <th className="pb-4 font-bold text-neutral-400 text-sm">Category</th>
                <th className="pb-4 font-bold text-neutral-400 text-sm">Price</th>
                <th className="pb-4 font-bold text-neutral-400 text-sm">Demo Previews (ডেস্কটপ/ট্যাব/মোবাইল)</th>
                <th className="pb-4 font-bold text-neutral-400 text-sm text-center">Orders</th>
                <th className="pb-4 font-bold text-neutral-400 text-sm">Status</th>
                <th className="pb-4 font-bold text-neutral-400 text-sm text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {filteredWebsites.map(website => (
                <tr key={website.id} className="hover:bg-neutral-50/50 transition-colors group">
                  <td className="py-4">
                    <div className="flex items-center gap-4">
                      {website.coverImage ? (
                        <img src={website.coverImage} alt={website.title} className="w-12 h-12 rounded-xl object-cover" />
                      ) : (
                        <div className="w-12 h-12 bg-neutral-100 rounded-xl flex items-center justify-center">
                          <ImageIcon className="w-5 h-5 text-neutral-400" />
                        </div>
                      )}
                      <div>
                        <div className="font-bold text-neutral-900 truncate max-w-[200px]">{website.title}</div>
                        <div className="text-xs text-neutral-500 font-mono mt-1 flex items-center gap-1">
                          {website.id}
                          <button onClick={() => handleCopyId(website.id)} className="hover:text-indigo-600"><Copy className="w-3 h-3" /></button>
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4">
                    <span className="text-sm font-medium text-neutral-700">{website.category}</span>
                  </td>
                  <td className="py-4">
                    <div className="font-bold text-neutral-900">৳{website.startingPrice?.toLocaleString()}</div>
                    {website.downPaymentAmount ? (
                      <div className="text-xs text-neutral-500">Down: ৳{website.downPaymentAmount.toLocaleString()}</div>
                    ) : null}
                  </td>
                  <td className="py-4">
                    <div className="flex items-center gap-1.5">
                      <span 
                        title={`ডেস্কটপ ইমেজ: ${website.desktopImage ? 'কাস্টম ইমেজ সেট আছে' : 'ডিফল্ট কাভার ইমেজ'}`}
                        className={cn(
                          "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold transition-all",
                          website.desktopImage 
                            ? "bg-indigo-50 text-indigo-700 border border-indigo-200/80" 
                            : "bg-neutral-100 text-neutral-500"
                        )}
                      >
                        <Monitor className="w-3.5 h-3.5" />
                        <span>ডেস্কটপ</span>
                      </span>
                      <span 
                        title={`ট্যাবলেট ইমেজ: ${website.tabletImage ? 'কাস্টম ইমেজ সেট আছে' : 'ডিফল্ট কাভার ইমেজ'}`}
                        className={cn(
                          "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold transition-all",
                          website.tabletImage 
                            ? "bg-purple-50 text-purple-700 border border-purple-200/80" 
                            : "bg-neutral-100 text-neutral-500"
                        )}
                      >
                        <Tablet className="w-3.5 h-3.5" />
                        <span>ট্যাবলেট</span>
                      </span>
                      <span 
                        title={`মোবাইল ইমেজ: ${website.mobileImage ? 'কাস্টম ইমেজ সেট আছে' : 'ডিফল্ট কাভার ইমেজ'}`}
                        className={cn(
                          "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-bold transition-all",
                          website.mobileImage 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/80" 
                            : "bg-neutral-100 text-neutral-500"
                        )}
                      >
                        <Smartphone className="w-3.5 h-3.5" />
                        <span>মোবাইল</span>
                      </span>
                    </div>
                  </td>
                  <td className="py-4 text-center">
                    <span className="font-bold text-neutral-900">{website.totalOrders || 0}</span>
                  </td>
                  <td className="py-4">
                    <span className={cn(
                      "px-3 py-1 rounded-full text-xs font-bold",
                      (website.adminStatus || 'Active') === 'Active' ? "bg-emerald-50 text-emerald-600" : 
                      (website.adminStatus === 'Hidden' ? "bg-neutral-100 text-neutral-600" : "bg-amber-50 text-amber-600")
                    )}>
                      {website.adminStatus || 'Active'}
                    </span>
                  </td>
                  <td className="py-4 text-right">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => toggleStatus(website.id, website.adminStatus)} title="Toggle Visibility" className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg">
                        {(website.adminStatus || 'Active') === 'Active' ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                      <button onClick={() => handleDuplicate(website)} title="Duplicate" className="p-2 text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg">
                        <Copy className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleEdit(website)} title="Edit" className="p-2 text-neutral-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg">
                        <Edit className="w-5 h-5" />
                      </button>
                      <button onClick={() => handleDelete(website.id)} title="Delete" className="p-2 text-neutral-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg">
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredWebsites.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-neutral-500 font-medium">
                    No websites found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
