import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Plus,
  Trash2,
  Edit3,
  ExternalLink,
  Upload,
  LogOut,
  Globe,
  ShoppingCart,
  Settings as SettingsIcon,
  Layers,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  Phone,
  CheckCircle2,
  X,
  RefreshCw,
} from 'lucide-react';
import {
  ShowcaseProject,
  ProjectOrder,
  SiteSettings,
  AdminAuthError,
  getCachedProjects,
  getCachedSettings,
  fetchAdminSession,
  fetchProjectsData,
  fetchOrders,
  uploadLogoFile,
  createProject,
  updateProject,
  deleteProject,
  reorderProjects,
  updateOrderStatus,
  deleteOrder,
  updateSiteSettings,
  buildWhatsAppLink,
  normalizeWebsiteUrl,
  logoutAdmin,
} from '../data/projectsStore';

type AdminTab = 'projects' | 'orders' | 'settings';
type OrderFilter = 'ALL' | ProjectOrder['status'];

export function AdminDashboard() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [projects, setProjects] = useState<ShowcaseProject[]>(() => getCachedProjects());
  const [orders, setOrders] = useState<ProjectOrder[]>([]);
  const [settings, setSettings] = useState<SiteSettings>(() => getCachedSettings());
  const [usingEnvPassword, setUsingEnvPassword] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [refreshing, setRefreshing] = useState(false);

  // Project form state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [previewBroken, setPreviewBroken] = useState(false);
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [category, setCategory] = useState('');
  const [price, setPrice] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<'Active' | 'Inactive'>('Active');
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [savingProject, setSavingProject] = useState(false);

  // Inline 2-tap delete confirmations (no window.confirm)
  const [confirmDeleteProjectId, setConfirmDeleteProjectId] = useState<string | null>(null);
  const [confirmDeleteOrderId, setConfirmDeleteOrderId] = useState<string | null>(null);
  const [orderFilter, setOrderFilter] = useState<OrderFilter>('ALL');

  // Settings form state
  const [whatsappNumber, setWhatsappNumber] = useState(settings.whatsappNumber);
  const [whatsappDisplay, setWhatsappDisplay] = useState(settings.whatsappDisplay);
  const [facebookUrl, setFacebookUrl] = useState(settings.facebookUrl);
  const [youtubeUrl, setYoutubeUrl] = useState(settings.youtubeUrl);
  const [telegramUrl, setTelegramUrl] = useState(settings.telegramUrl);
  const [newAdminPassword, setNewAdminPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  }, []);

  const handleApiError = useCallback(
    (err: unknown, fallback: string) => {
      if (err instanceof AdminAuthError) {
        navigate('/wcs-admin-verify', { replace: true });
        return;
      }
      const message = err instanceof Error && err.message ? err.message : fallback;
      showToast(message);
    },
    [navigate, showToast]
  );

  const loadAll = useCallback(
    async (withIndicator = false) => {
      if (withIndicator) setRefreshing(true);
      try {
        const session = await fetchAdminSession();
        setUsingEnvPassword(Boolean(session.usingEnv));

        const [projData, ordData] = await Promise.all([fetchProjectsData(), fetchOrders()]);
        setProjects(projData.projects);
        setSettings(projData.settings);
        setWhatsappNumber(projData.settings.whatsappNumber);
        setWhatsappDisplay(projData.settings.whatsappDisplay);
        setFacebookUrl(projData.settings.facebookUrl);
        setYoutubeUrl(projData.settings.youtubeUrl);
        setTelegramUrl(projData.settings.telegramUrl);
        setOrders(ordData);
        if (withIndicator) showToast('তথ্য রিফ্রেশ করা হয়েছে!');
      } catch (err) {
        handleApiError(err, 'ডেটা লোড করা যায়নি।');
      } finally {
        if (withIndicator) setRefreshing(false);
      }
    },
    [handleApiError, showToast]
  );

  useEffect(() => {
    loadAll(false);
  }, [loadAll]);

  const handleLogout = () => {
    logoutAdmin();
    navigate('/', { replace: true });
  };

  const resetProjectForm = () => {
    setEditingId(null);
    setName('');
    setLogoUrl('');
    setPreviewBroken(false);
    setWebsiteUrl('');
    setCategory('');
    setPrice('');
    setDescription('');
    setStatus('Active');
  };

  const handleLogoFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    try {
      const url = await uploadLogoFile(file);
      setLogoUrl(url);
      setPreviewBroken(false);
      showToast('লোগো আপলোড সফল হয়েছে!');
    } catch (err) {
      handleApiError(err, 'লোগো আপলোড করা যায়নি, অনুগ্রহ করে আবার চেষ্টা করুন।');
    } finally {
      setUploadingLogo(false);
      e.target.value = '';
    }
  };

  const handleProjectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !logoUrl.trim()) {
      showToast('প্রজেক্টের নাম এবং লোগো অবশ্যই দিতে হবে।');
      return;
    }

    setSavingProject(true);
    try {
      if (editingId) {
        const updated = await updateProject(editingId, {
          name,
          logoUrl,
          websiteUrl,
          category,
          price,
          description,
          status,
        });
        setProjects(updated);
        showToast('প্রজেক্ট আপডেট করা হয়েছে!');
      } else {
        const created = await createProject({
          name,
          logoUrl,
          websiteUrl,
          category,
          price,
          description,
          status,
        });
        setProjects(created);
        showToast('নতুন প্রজেক্ট ওয়েবসাইটে যুক্ত করা হয়েছে!');
      }
      resetProjectForm();
    } catch (err) {
      handleApiError(err, 'সেভ করতে সমস্যা হয়েছে।');
    } finally {
      setSavingProject(false);
    }
  };

  const startEditing = (proj: ShowcaseProject) => {
    setEditingId(proj.id);
    setName(proj.name);
    setLogoUrl(proj.logoUrl);
    setPreviewBroken(false);
    setWebsiteUrl(proj.websiteUrl);
    setCategory(proj.category || '');
    setPrice(proj.price || '');
    setDescription(proj.description || '');
    setStatus(proj.status);
    setConfirmDeleteProjectId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDeleteProject = async (id: string) => {
    try {
      const updated = await deleteProject(id);
      setProjects(updated);
      setConfirmDeleteProjectId(null);
      if (editingId === id) resetProjectForm();
      showToast('প্রজেক্ট মুছে ফেলা হয়েছে।');
    } catch (err) {
      handleApiError(err, 'ডিলিট করতে সমস্যা হয়েছে।');
    }
  };

  const handleToggleStatus = async (proj: ShowcaseProject) => {
    const nextStatus = proj.status === 'Active' ? 'Inactive' : 'Active';
    try {
      const updated = await updateProject(proj.id, { status: nextStatus });
      setProjects(updated);
      showToast(nextStatus === 'Active' ? 'প্রজেক্টটি এখন লাইভ!' : 'প্রজেক্টটি হাইড করা হয়েছে।');
    } catch (err) {
      handleApiError(err, 'স্ট্যাটাস পরিবর্তন করা যায়নি।');
    }
  };

  const handleMove = async (index: number, direction: -1 | 1) => {
    const target = index + direction;
    if (target < 0 || target >= projects.length) return;
    const copy = [...projects];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    const reordered = copy.map((p, idx) => ({ ...p, order: idx + 1 }));
    setProjects(reordered);
    try {
      await reorderProjects(reordered);
    } catch (err) {
      handleApiError(err, 'ক্রম পরিবর্তন সেভ করা যায়নি।');
    }
  };

  const handleOrderStatusChange = async (orderId: string, nextStatus: ProjectOrder['status']) => {
    try {
      const updated = await updateOrderStatus(orderId, nextStatus);
      setOrders(updated);
      showToast('অর্ডার স্ট্যাটাস আপডেট হয়েছে।');
    } catch (err) {
      handleApiError(err, 'আপডেট করা যায়নি।');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    try {
      const updated = await deleteOrder(orderId);
      setOrders(updated);
      setConfirmDeleteOrderId(null);
      showToast('অর্ডার ডিলিট করা হয়েছে।');
    } catch (err) {
      handleApiError(err, 'ডিলিট করা যায়নি।');
    }
  };

  const handleSettingsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newAdminPassword.trim() && newAdminPassword.trim().length < 6) {
      showToast('নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।');
      return;
    }

    setSavingSettings(true);
    try {
      const updated = await updateSiteSettings({
        whatsappNumber,
        whatsappDisplay,
        facebookUrl,
        youtubeUrl,
        telegramUrl,
        ...(!usingEnvPassword && newAdminPassword.trim()
          ? { adminPassword: newAdminPassword.trim() }
          : {}),
      });
      setSettings(updated);
      setNewAdminPassword('');
      showToast('সাইট সেটিংস সেভ করা হয়েছে!');
    } catch (err) {
      handleApiError(err, 'সেটিংস সেভ করা যায়নি।');
    } finally {
      setSavingSettings(false);
    }
  };

  const pendingCount = orders.filter((o) => o.status === 'Pending').length;
  const filteredOrders =
    orderFilter === 'ALL' ? orders : orders.filter((o) => o.status === orderFilter);

  return (
    <div className="min-h-screen bg-[#F0F5FF] text-[#061B59]">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-50 bg-[#061B59] text-white px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 text-xs sm:text-sm font-bold border border-[#00C8FF]/40 max-w-[calc(100vw-2rem)]">
          <CheckCircle2 className="w-4 h-4 text-[#00C8FF] shrink-0" />
          <span>{toast}</span>
        </div>
      )}

      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-white border-b border-blue-100 shadow-xs">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between gap-2 sm:gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <img src="/logo.png" alt="Web Code Studio" className="h-9 w-auto object-contain shrink-0" />
            <div className="min-w-0">
              <div className="text-sm sm:text-base font-black text-[#061B59] truncate">
                WEB CODE STUDIO — অ্যাডমিন প্যানেল
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                প্রজেক্ট লোগো, ওয়েবসাইট URL ও অর্ডার ম্যানেজমেন্ট
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <button
              type="button"
              onClick={() => loadAll(true)}
              disabled={refreshing}
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-[#061B59] text-xs font-bold px-2.5 sm:px-3 py-2 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
              title="রিফ্রেশ করুন"
              aria-label="রিফ্রেশ করুন"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span className="hidden md:inline">রিফ্রেশ</span>
            </button>

            <Link
              to="/"
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-1.5 bg-blue-50 hover:bg-blue-100 text-[#0755F5] text-xs font-bold px-2.5 sm:px-3 py-2 rounded-xl transition-colors"
              title="লাইভ সাইট দেখুন"
            >
              <Globe className="w-4 h-4" />
              <span className="hidden sm:inline">লাইভ সাইট</span>
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center gap-1.5 bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-bold px-2.5 sm:px-3 py-2 rounded-xl transition-colors cursor-pointer"
              title="লগআউট"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">লগআউট</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="max-w-6xl mx-auto px-4 flex items-center gap-2 pb-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('projects')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-[#0755F5] text-white shadow-md shadow-blue-500/25'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <Layers className="w-4 h-4" />
            <span>প্রজেক্টসমূহ ({projects.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'orders'
                ? 'bg-[#0755F5] text-white shadow-md shadow-blue-500/25'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <ShoppingCart className="w-4 h-4" />
            <span>অর্ডার ও মেসেজ ({orders.length})</span>
            {pendingCount > 0 && (
              <span className="bg-amber-400 text-[#061B59] text-[10px] font-black px-1.5 py-0.5 rounded-full">
                {pendingCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('settings')}
            className={`min-h-[40px] inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'settings'
                ? 'bg-[#0755F5] text-white shadow-md shadow-blue-500/25'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            <SettingsIcon className="w-4 h-4" />
            <span>যোগাযোগ ও সেটিংস</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        {/* TAB 1: PROJECTS UPLOAD & MANAGEMENT */}
        {activeTab === 'projects' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Upload / Edit Form (sticky only on large desktop screens so mobile never overlaps) */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-blue-100 shadow-sm p-5 sm:p-6 lg:sticky lg:top-32">
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-lg font-black text-[#061B59]">
                    {editingId ? 'প্রজেক্ট এডিট করুন' : 'নতুন প্রজেক্ট আপলোড করুন'}
                  </h2>
                  {editingId && (
                    <button
                      type="button"
                      onClick={resetProjectForm}
                      className="text-xs font-bold text-slate-500 hover:text-rose-600 flex items-center gap-1 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>বাতিল</span>
                    </button>
                  )}
                </div>

                <form onSubmit={handleProjectSubmit} className="space-y-4">
                  {/* Live Circular Logo Preview */}
                  <div className="flex items-center gap-4 p-3 bg-[#F4F8FF] rounded-2xl border border-blue-100">
                    <div className="w-16 h-16 rounded-full bg-white border border-blue-100 shadow-md p-2 flex items-center justify-center shrink-0 overflow-hidden">
                      {logoUrl && !previewBroken ? (
                        <img
                          src={logoUrl}
                          alt="Preview"
                          onError={() => setPreviewBroken(true)}
                          className="w-full h-full object-contain rounded-full"
                        />
                      ) : (
                        <span className="text-[10px] text-slate-400 font-bold text-center">লোগো প্রিভিউ</span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <label className="inline-flex items-center gap-1.5 bg-[#0755F5] hover:bg-[#0644cc] text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition-all">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{uploadingLogo ? 'আপলোড হচ্ছে...' : 'লোগো ছবি আপলোড দিন'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          onChange={handleLogoFileChange}
                          className="hidden"
                        />
                      </label>
                      <p className="text-[10px] text-slate-500 mt-1">
                        PNG, JPG, WEBP বা GIF (হোমপেজে গোল লোগো হিসেবে দেখাবে)
                      </p>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#061B59] mb-1">
                      অথবা লোগো ইমেজ URL দিন *
                    </label>
                    <input
                      type="text"
                      required
                      value={logoUrl}
                      onChange={(e) => {
                        setLogoUrl(e.target.value);
                        setPreviewBroken(false);
                      }}
                      placeholder="/uploads/logo.png অথবা https://..."
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#061B59] mb-1">
                      প্রজেক্টের নাম *
                    </label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="যেমন: Bazar Bari"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#061B59] mb-1">
                      ওয়েবসাইট URL (লোগোতে চাপ দিলে এটি ওপেন হবে) *
                    </label>
                    <input
                      type="text"
                      required
                      value={websiteUrl}
                      onChange={(e) => setWebsiteUrl(e.target.value)}
                      placeholder="https://example.com"
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#061B59] mb-1">ধরন (ঐচ্ছিক)</label>
                      <input
                        type="text"
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        placeholder="E-Commerce"
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-[#061B59] mb-1">মূল্য (ঐচ্ছিক)</label>
                      <input
                        type="text"
                        value={price}
                        onChange={(e) => setPrice(e.target.value)}
                        placeholder="৳১২,০০০"
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#061B59] mb-1">স্ট্যাটাস</label>
                      <select
                        value={status}
                        onChange={(e) => setStatus(e.target.value as 'Active' | 'Inactive')}
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5] font-bold text-[#061B59]"
                      >
                        <option value="Active">লাইভ (সবার জন্য দৃশ্যমান)</option>
                        <option value="Inactive">হাইড (লুকানো)</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-[#061B59] mb-1">সংক্ষিপ্ত বিবরণ (ঐচ্ছিক)</label>
                    <textarea
                      rows={2}
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="প্রজেক্ট সম্পর্কে ছোট তথ্য..."
                      className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingProject}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-[#0755F5] to-[#0099FF] hover:brightness-105 disabled:opacity-60 text-white font-bold py-3.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all text-sm cursor-pointer"
                  >
                    {editingId ? <Save className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    <span>{savingProject ? 'সেভ হচ্ছে...' : editingId ? 'পরিবর্তন সেভ করুন' : 'প্রজেক্ট যুক্ত করুন'}</span>
                  </button>
                </form>
              </div>
            </div>

            {/* Uploaded Projects List */}
            <div className="lg:col-span-7 space-y-3">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-base sm:text-lg font-black text-[#061B59]">
                  আপলোড করা প্রজেক্টের তালিকা ({projects.length})
                </h3>
              </div>

              {projects.length === 0 ? (
                <div className="bg-white rounded-3xl p-8 text-center border border-blue-100 text-slate-500 text-sm">
                  এখনো কোনো প্রজেক্ট নেই। ফর্ম থেকে প্রথম প্রজেক্ট যুক্ত করুন।
                </div>
              ) : (
                projects.map((proj, index) => (
                  <div
                    key={proj.id}
                    className="bg-white rounded-2xl sm:rounded-3xl p-4 border border-blue-100 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-14 h-14 rounded-full bg-white border border-blue-100 shadow-md p-2 flex items-center justify-center shrink-0 overflow-hidden">
                        <img
                          src={proj.logoUrl}
                          alt={proj.name}
                          className="w-full h-full object-contain rounded-full"
                        />
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <h4 className="font-black text-[#061B59] text-sm sm:text-base truncate">{proj.name}</h4>
                          <span
                            className={`text-[10px] font-bold px-2 py-0.5 rounded-full shrink-0 ${
                              proj.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-500'
                            }`}
                          >
                            {proj.status === 'Active' ? 'লাইভ' : 'হাইড'}
                          </span>
                        </div>
                        {proj.websiteUrl && (
                          <a
                            href={normalizeWebsiteUrl(proj.websiteUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs text-[#0755F5] hover:underline truncate max-w-full mt-0.5"
                          >
                            <ExternalLink className="w-3 h-3 shrink-0" />
                            <span className="truncate">{proj.websiteUrl}</span>
                          </a>
                        )}
                        {(proj.category || proj.price) && (
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {[proj.category, proj.price].filter(Boolean).join(' · ')}
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 justify-end shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => handleMove(index, -1)}
                        disabled={index === 0}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 disabled:opacity-30 text-slate-600 cursor-pointer"
                        title="উপরে নিন"
                        aria-label="উপরে নিন"
                      >
                        <ArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMove(index, 1)}
                        disabled={index === projects.length - 1}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 disabled:opacity-30 text-slate-600 cursor-pointer"
                        title="নিচে নিন"
                        aria-label="নিচে নিন"
                      >
                        <ArrowDown className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(proj)}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-600 hover:text-[#0755F5] cursor-pointer"
                        title={proj.status === 'Active' ? 'হাইড করুন' : 'লাইভ করুন'}
                        aria-label={proj.status === 'Active' ? 'হাইড করুন' : 'লাইভ করুন'}
                      >
                        {proj.status === 'Active' ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEditing(proj)}
                        className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-blue-50 hover:bg-blue-100 text-[#0755F5] cursor-pointer"
                        title="এডিট"
                        aria-label="এডিট"
                      >
                        <Edit3 className="w-4 h-4" />
                      </button>
                      {confirmDeleteProjectId === proj.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteProject(proj.id)}
                            className="min-h-[40px] px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                          >
                            নিশ্চিত ডিলিট
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProjectId(null)}
                            className="min-h-[40px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            বাতিল
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProjectId(proj.id)}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="ডিলিট"
                          aria-label="ডিলিট"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* TAB 2: ORDERS & TALK REQUESTS */}
        {activeTab === 'orders' && (
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-lg font-black text-[#061B59]">
                গ্রাহকদের অর্ডার ও সরাসরি কথা বলার রিকোয়েস্ট ({filteredOrders.length})
              </h2>

              <div className="flex items-center gap-1.5 flex-wrap">
                {(['ALL', 'Pending', 'In Progress', 'Completed', 'Cancelled'] as OrderFilter[]).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setOrderFilter(f)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                      orderFilter === f
                        ? 'bg-[#0755F5] text-white'
                        : 'bg-white text-slate-600 border border-blue-100 hover:bg-blue-50'
                    }`}
                  >
                    {f === 'ALL' ? 'সব' : f}
                  </button>
                ))}
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl p-10 text-center border border-blue-100 text-slate-500 text-sm">
                এই তালিকায় কোনো অর্ডার বা মেসেজ নেই। ভিজিটররা প্রজেক্টের লোগোতে বা "কথা বলুন আমাদের সাথে" বাটনে ক্লিক করে অর্ডার করলে এখানে দেখাবে।
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredOrders.map((order) => (
                  <div key={order.id} className="bg-white rounded-3xl p-5 border border-blue-100 shadow-xs space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <span className="text-[10px] font-bold text-[#0755F5] uppercase">
                          {order.type === 'custom_talk' ? 'সরাসরি কথা বলার রিকোয়েস্ট' : 'প্রজেক্ট অর্ডার'} · {order.id}
                        </span>
                        <h3 className="text-base font-black text-[#061B59] mt-0.5 truncate">{order.customerName}</h3>
                        <a
                          href={`tel:${order.phone}`}
                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0755F5] hover:underline mt-0.5"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          <span>{order.phone}</span>
                        </a>
                      </div>

                      <select
                        value={order.status}
                        onChange={(e) => handleOrderStatusChange(order.id, e.target.value as ProjectOrder['status'])}
                        className="text-xs font-bold px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 text-[#061B59] outline-none cursor-pointer"
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                      </select>
                    </div>

                    <div className="p-3 bg-[#F4F8FF] rounded-2xl text-xs space-y-1">
                      <div className="font-bold text-[#061B59]">প্রজেক্ট: {order.projectName}</div>
                      {order.note && <div className="text-slate-600 break-words">{order.note}</div>}
                      <div className="text-[10px] text-slate-400">
                        {new Date(order.createdAt).toLocaleString('bn-BD')}
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <a
                        href={buildWhatsAppLink(
                          order.phone,
                          `আসসালামু আলাইকুম ${order.customerName}, Web Code Studio থেকে বলছি। "${order.projectName}" বিষয়ে আপনার রিকোয়েস্ট পেয়েছি।`
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-h-[40px] inline-flex items-center justify-center gap-1.5 bg-[#25D366] hover:bg-[#20ba59] text-white text-xs font-bold py-2.5 px-3 rounded-xl"
                      >
                        <span>WhatsApp রিপ্লাই দিন</span>
                      </a>
                      {confirmDeleteOrderId === order.id ? (
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteOrder(order.id)}
                            className="min-h-[40px] px-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                          >
                            নিশ্চিত
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteOrderId(null)}
                            className="min-h-[40px] px-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold cursor-pointer"
                          >
                            বাতিল
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteOrderId(order.id)}
                          className="min-w-[40px] min-h-[40px] inline-flex items-center justify-center rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 cursor-pointer"
                          title="ডিলিট"
                          aria-label="ডিলিট"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SITE SETTINGS */}
        {activeTab === 'settings' && (
          <div className="max-w-xl bg-white rounded-3xl border border-blue-100 shadow-sm p-6">
            <h2 className="text-lg font-black text-[#061B59] mb-4">যোগাযোগ ও অ্যাডমিন সেটিংস</h2>

            <form onSubmit={handleSettingsSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#061B59] mb-1">WhatsApp নম্বর (কান্ট্রি কোডসহ)</label>
                <input
                  type="text"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="8801352820422"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061B59] mb-1">প্রদর্শনের জন্য নম্বর</label>
                <input
                  type="text"
                  value={whatsappDisplay}
                  onChange={(e) => setWhatsappDisplay(e.target.value)}
                  placeholder="+880 1352-820422"
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061B59] mb-1">Facebook পেজের লিংক</label>
                <input
                  type="text"
                  value={facebookUrl}
                  onChange={(e) => setFacebookUrl(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#061B59] mb-1">YouTube লিংক</label>
                  <input
                    type="text"
                    value={youtubeUrl}
                    onChange={(e) => setYoutubeUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#061B59] mb-1">Telegram লিংক</label>
                  <input
                    type="text"
                    value={telegramUrl}
                    onChange={(e) => setTelegramUrl(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#061B59] mb-1">
                  নতুন অ্যাডমিন পাসওয়ার্ড (পরিবর্তন করতে চাইলে লিখুন)
                </label>
                {usingEnvPassword ? (
                  <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-800 font-medium">
                    বর্তমানে পাসওয়ার্ডটি সার্ভারের Secrets (`ADMIN_PASSWORD`) থেকে নিয়ন্ত্রিত হচ্ছে। পরিবর্তন করতে চাইলে AI Studio Secrets থেকে আপডেট করুন।
                  </div>
                ) : (
                  <div className="relative">
                    <input
                      type={showNewPassword ? 'text' : 'password'}
                      value={newAdminPassword}
                      onChange={(e) => setNewAdminPassword(e.target.value)}
                      placeholder="কমপক্ষে ৬ অক্ষর (খালি রাখলে আগের পাসওয়ার্ডই থাকবে)"
                      autoComplete="new-password"
                      className="w-full pl-3.5 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:border-[#0755F5]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-[#0755F5] cursor-pointer"
                      aria-label={showNewPassword ? 'পাসওয়ার্ড লুকান' : 'পাসওয়ার্ড দেখুন'}
                    >
                      {showNewPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                )}
              </div>

              <button
                type="submit"
                disabled={savingSettings}
                className="w-full flex items-center justify-center gap-2 bg-[#0755F5] hover:bg-[#0644cc] disabled:opacity-60 text-white font-bold py-3.5 rounded-2xl shadow-md transition-all text-sm cursor-pointer"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'সেভ হচ্ছে...' : 'সেটিংস সেভ করুন'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
