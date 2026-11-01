import React, { useState, useEffect } from 'react';
import { 
  PlusCircle, Edit, Trash2, LayoutTemplate, Star, TrendingUp, Clock, 
  Image as ImageIcon, CheckCircle, ExternalLink 
} from 'lucide-react';
import { cn } from '../../lib/utils';
import { Sliders } from './Sliders';
import { Template, getStoredTemplates, fetchTemplates, saveTemplate } from '../../data/templates';
import { Link } from 'react-router-dom';

export function Homepage() {
  const [activeTab, setActiveTab] = useState<'banners'|'featured'|'popular'|'latest'>('banners');
  const [websites, setWebsites] = useState<Template[]>(getStoredTemplates());

  useEffect(() => {
    fetchTemplates().then(data => {
      if (data && data.length > 0) setWebsites(data);
    });
  }, []);

  const featuredWebsites = websites.filter(w => w.isFeatured || w.featured);
  const popularWebsites = [...websites].sort((a, b) => (b.totalOrders || 0) - (a.totalOrders || 0)).slice(0, 6);
  const latestWebsites = websites.slice(0, 6);

  const toggleFeatured = async (website: Template) => {
    const updated = { ...website, isFeatured: !website.isFeatured, featured: !website.isFeatured };
    await saveTemplate(updated);
    setWebsites(prev => prev.map(w => w.id === website.id ? updated : w));
  };

  return (
    <div className="animate-in fade-in zoom-in-95 duration-300 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-neutral-900 tracking-tight">হোমপেজ কন্ট্রোল (Homepage Management)</h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            হোমপেজের ব্যানার স্লাইডার ও নির্বাচিত ওয়েবসাইট তালিকা পরিচালনা করুন
          </p>
        </div>
      </div>

      <div className="flex overflow-x-auto hide-scrollbar gap-2 pb-2">
        <button 
          onClick={() => setActiveTab('banners')} 
          className={cn(
            "px-5 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer", 
            activeTab === 'banners' ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
          )}
        >
          <ImageIcon className="w-4 h-4" /> ব্যানার ও স্লাইডার
        </button>
        <button 
          onClick={() => setActiveTab('featured')} 
          className={cn(
            "px-5 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer", 
            activeTab === 'featured' ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
          )}
        >
          <Star className="w-4 h-4" /> ফিচার্ড ওয়েবসাইট ({featuredWebsites.length})
        </button>
        <button 
          onClick={() => setActiveTab('popular')} 
          className={cn(
            "px-5 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer", 
            activeTab === 'popular' ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
          )}
        >
          <TrendingUp className="w-4 h-4" /> জনপ্রিয় ওয়েবসাইট
        </button>
        <button 
          onClick={() => setActiveTab('latest')} 
          className={cn(
            "px-5 py-2.5 rounded-xl font-bold text-sm transition-colors whitespace-nowrap flex items-center gap-2 cursor-pointer", 
            activeTab === 'latest' ? "bg-neutral-900 text-white" : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50"
          )}
        >
          <Clock className="w-4 h-4" /> সাম্প্রতিক ওয়েবসাইট
        </button>
      </div>

      {activeTab === 'banners' && (
        <Sliders />
      )}

      {activeTab === 'featured' && (
        <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
            <div>
              <h3 className="text-lg font-black text-neutral-900">ফিচার্ড ওয়েবসাইট তালিকা</h3>
              <p className="text-xs text-neutral-500 mt-0.5">হোমপেজে বিশেষভাবে প্রদর্শিত ওয়েবসাইটসমূহ</p>
            </div>
            <Link 
              to="/admin/websites" 
              className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors"
            >
              <PlusCircle className="w-4 h-4" /> ওয়েবসাইট ম্যানেজমেন্ট
            </Link>
          </div>
          
          <div className="space-y-3">
            {websites.map((website) => {
              const isFav = website.isFeatured || website.featured;
              return (
                <div key={website.id} className="flex items-center justify-between p-4 border border-neutral-200 rounded-2xl hover:bg-neutral-50/70 transition-all">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 h-12 rounded-xl bg-neutral-200 overflow-hidden shrink-0 border border-neutral-200">
                      <img src={website.desktopImage || website.coverImage} className="w-full h-full object-cover" alt="" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-neutral-900 text-sm truncate">{website.title}</div>
                      <div className="text-xs font-medium text-neutral-500">{website.category} • ৳{website.startingPrice?.toLocaleString()}</div>
                    </div>
                  </div>
                  <button 
                    onClick={() => toggleFeatured(website)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer",
                      isFav 
                        ? "bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100" 
                        : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                    )}
                  >
                    <Star className={cn("w-3.5 h-3.5", isFav && "fill-amber-500 text-amber-500")} />
                    <span>{isFav ? 'ফিচার্ড সক্রিয়' : 'ফিচার্ড করুন'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(activeTab === 'popular' || activeTab === 'latest') && (
        <div className="bg-white rounded-3xl border border-neutral-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-4">
            <div>
              <h3 className="text-lg font-black text-neutral-900">
                {activeTab === 'popular' ? 'জনপ্রিয় ওয়েবসাইট তালিকা' : 'সাম্প্রতিক ওয়েবসাইট তালিকা'}
              </h3>
              <p className="text-xs text-neutral-500 mt-0.5">রিয়েলটাইম সার্ভার ডাটা থেকে লোডকৃত</p>
            </div>
            <Link 
              to="/admin/websites" 
              className="flex items-center gap-1.5 text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl hover:bg-indigo-100 transition-colors"
            >
              <PlusCircle className="w-4 h-4" /> ওয়েবসাইট তালিকা
            </Link>
          </div>
          
          <div className="space-y-3">
            {(activeTab === 'popular' ? popularWebsites : latestWebsites).map((website) => (
              <div key={website.id} className="flex items-center justify-between p-4 border border-neutral-200 rounded-2xl hover:bg-neutral-50/70 transition-all">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="w-16 h-12 rounded-xl bg-neutral-200 overflow-hidden shrink-0 border border-neutral-200">
                    <img src={website.desktopImage || website.coverImage} className="w-full h-full object-cover" alt="" />
                  </div>
                  <div className="min-w-0">
                    <div className="font-bold text-neutral-900 text-sm truncate">{website.title}</div>
                    <div className="text-xs font-medium text-neutral-500">
                      {website.category} • ৳{website.startingPrice?.toLocaleString()} • অর্ডার: {website.totalOrders || 0}টি
                    </div>
                  </div>
                </div>
                <Link 
                  to={`/templates/${website.id}`}
                  className="p-2 text-indigo-600 hover:bg-indigo-50 rounded-xl transition-colors"
                  title="লাইভ প্রিভিউ দেখুন"
                >
                  <ExternalLink className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
