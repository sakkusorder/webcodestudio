import { CONTACT_CONFIG } from '../config/contact';

export interface ShowcaseProject {
  id: string;
  name: string;
  logoUrl: string;
  photoUrl?: string;
  websiteUrl: string;
  category?: string;
  description?: string;
  price?: string;
  status: 'Active' | 'Inactive';
  order: number;
  createdAt: string;
}

export interface UploadedLogoItem {
  filename: string;
  url: string;
  size: number;
  uploadedAt: string;
  kind: 'logo' | 'photo';
}

export interface ProjectOrder {
  id: string;
  customerName: string;
  phone: string;
  projectId?: string;
  projectName: string;
  websiteUrl?: string;
  note?: string;
  type: 'project_order' | 'custom_talk';
  status: 'Pending' | 'In Progress' | 'Completed' | 'Cancelled';
  createdAt: string;
}

export interface SiteSettings {
  whatsappNumber: string;
  whatsappDisplay: string;
  facebookUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
}

export interface AdminStatus {
  configured: boolean;
  usingEnv: boolean;
}

const PROJECTS_KEY = 'wcs_showcase_projects_v2';
const SETTINGS_KEY = 'wcs_site_settings_v2';

// Clear any legacy localStorage auth/order/slider keys so sensitive or stale state is never retained client-side
try {
  localStorage.removeItem('wcs_admin_access');
  localStorage.removeItem('wcs_project_orders_v2');
  localStorage.removeItem('wcs_hero_sliders_v2');
} catch {
  // ignore storage errors
}

// Admin Bearer token is held strictly in JS memory (never in localStorage or sessionStorage)
let adminToken: string | null = null;
const authListeners = new Set<() => void>();

export function getAdminToken(): string | null {
  return adminToken;
}

export function isAdminAuthenticated(): boolean {
  return Boolean(adminToken);
}

export function setAdminToken(token: string | null): void {
  adminToken = token ? token.trim() : null;
  authListeners.forEach((cb) => cb());
}

export function subscribeAdminAuth(listener: () => void): () => void {
  authListeners.add(listener);
  return () => {
    authListeners.delete(listener);
  };
}

export async function logoutAdmin(): Promise<void> {
  const tokenToRevoke = adminToken;
  setAdminToken(null);
  if (!tokenToRevoke) return;
  try {
    await fetch('/api/admin-logout', {
      method: 'POST',
      headers: { Authorization: `Bearer ${tokenToRevoke}` },
    });
  } catch {
    // ignore network errors during logout cleanup
  }
}

function getAuthHeaders(extra?: Record<string, string>): Record<string, string> {
  return {
    ...(extra || {}),
    ...(adminToken ? { Authorization: `Bearer ${adminToken}` } : {}),
  };
}

export class AdminAuthError extends Error {
  constructor(message = 'সেশন মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।') {
    super(message);
    this.name = 'AdminAuthError';
  }
}

async function handleAdminResponse(res: Response, fallbackError: string) {
  if (res.status === 401) {
    setAdminToken(null);
    const err = await res.json().catch(() => ({}));
    throw new AdminAuthError(err.error || 'সেশন মেয়াদ শেষ হয়েছে। অনুগ্রহ করে আবার লগইন করুন।');
  }
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || fallbackError);
  }
  return res.json();
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsappNumber: CONTACT_CONFIG.whatsappNumber,
  whatsappDisplay: CONTACT_CONFIG.whatsappDisplay,
  facebookUrl: CONTACT_CONFIG.facebookUrl,
  youtubeUrl: CONTACT_CONFIG.youtubeUrl,
  telegramUrl: CONTACT_CONFIG.telegramUrl,
};

export const DEFAULT_PROJECTS: ShowcaseProject[] = [];

export function getCachedProjects(): ShowcaseProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        return parsed.filter(
          (p): p is ShowcaseProject =>
            Boolean(p && typeof p === 'object' && typeof p.id === 'string' && typeof p.name === 'string')
        );
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_PROJECTS;
}

export function getCachedSettings(): SiteSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          whatsappNumber:
            typeof parsed.whatsappNumber === 'string' && parsed.whatsappNumber.trim()
              ? parsed.whatsappNumber
              : DEFAULT_SITE_SETTINGS.whatsappNumber,
          whatsappDisplay:
            typeof parsed.whatsappDisplay === 'string' && parsed.whatsappDisplay.trim()
              ? parsed.whatsappDisplay
              : DEFAULT_SITE_SETTINGS.whatsappDisplay,
          facebookUrl:
            typeof parsed.facebookUrl === 'string'
              ? normalizeWebsiteUrl(parsed.facebookUrl)
              : DEFAULT_SITE_SETTINGS.facebookUrl,
          youtubeUrl:
            typeof parsed.youtubeUrl === 'string'
              ? normalizeWebsiteUrl(parsed.youtubeUrl)
              : DEFAULT_SITE_SETTINGS.youtubeUrl,
          telegramUrl:
            typeof parsed.telegramUrl === 'string'
              ? normalizeWebsiteUrl(parsed.telegramUrl)
              : DEFAULT_SITE_SETTINGS.telegramUrl,
        };
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SITE_SETTINGS;
}

function safeSetStorage(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage errors in restricted iframe/private browsing modes
  }
}

function notifyUpdate() {
  window.dispatchEvent(new Event('wcs_projects_updated'));
}

export async function fetchAdminStatus(): Promise<AdminStatus> {
  const res = await fetch('/api/admin-status');
  if (!res.ok) {
    throw new Error('অ্যাডমিন স্ট্যাটাস লোড করা যায়নি।');
  }
  return res.json();
}

export async function bootstrapAdminPassword(password: string): Promise<{ usingEnv: boolean }> {
  const res = await fetch('/api/admin-bootstrap', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    throw new Error(data.error || 'অ্যাডমিন পাসওয়ার্ড সেট করা যায়নি।');
  }
  setAdminToken(data.token);
  return { usingEnv: Boolean(data.usingEnv) };
}

export async function verifyAdminPassword(password: string): Promise<{ usingEnv: boolean }> {
  const res = await fetch('/api/admin-verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password }),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.token) {
    const err: any = new Error(data.error || 'পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।');
    if (data.needsSetup) err.needsSetup = true;
    throw err;
  }
  setAdminToken(data.token);
  return { usingEnv: Boolean(data.usingEnv) };
}

export async function fetchAdminSession(): Promise<{ ok: boolean; usingEnv: boolean }> {
  const res = await fetch('/api/admin-session', {
    headers: getAuthHeaders(),
  });
  return handleAdminResponse(res, 'সেশন যাচাই করা যায়নি।');
}

export async function fetchProjectsData(): Promise<{
  projects: ShowcaseProject[];
  settings: SiteSettings;
}> {
  try {
    const res = await fetch('/api/showcase-projects');
    if (res.ok) {
      const data = await res.json();
      const validProjects = Array.isArray(data.projects)
        ? data.projects.filter(
            (p: unknown): p is ShowcaseProject =>
              Boolean(
                p &&
                  typeof p === 'object' &&
                  typeof (p as ShowcaseProject).id === 'string' &&
                  typeof (p as ShowcaseProject).name === 'string'
              )
          )
        : DEFAULT_PROJECTS;
      if (Array.isArray(data.projects)) {
        safeSetStorage(PROJECTS_KEY, validProjects);
      }
      if (data.settings) {
        safeSetStorage(SETTINGS_KEY, data.settings);
      }
      return {
        projects: validProjects,
        settings: { ...DEFAULT_SITE_SETTINGS, ...(data.settings || {}) },
      };
    }
  } catch {
    // fallback to cache
  }
  return {
    projects: getCachedProjects(),
    settings: getCachedSettings(),
  };
}

export async function uploadLogoFile(file: File, kind: 'logo' | 'photo' = 'logo'): Promise<string> {
  const formData = new FormData();
  formData.append('logo', file);
  const res = await fetch(`/api/upload-logo?kind=${encodeURIComponent(kind)}`, {
    method: 'POST',
    headers: getAuthHeaders(),
    body: formData,
  });
  const data = await handleAdminResponse(res, 'ছবি আপলোড করা যায়নি।');
  if (!data.url) throw new Error('আপলোড করা ছবির URL পাওয়া যায়নি।');
  return data.url;
}

export async function fetchUploadedLogos(): Promise<UploadedLogoItem[]> {
  const res = await fetch('/api/uploaded-logos', {
    headers: getAuthHeaders(),
  });
  const data = await handleAdminResponse(res, 'আপলোড করা গ্যালারি লোড করা যায়নি।');
  return Array.isArray(data.logos) ? data.logos : [];
}

export async function deleteUploadedLogo(filename: string): Promise<void> {
  const res = await fetch(`/api/uploaded-logos/${encodeURIComponent(filename)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  await handleAdminResponse(res, 'গ্যালারি থেকে ছবি মুছে ফেলা যায়নি।');
}

export async function createProject(payload: {
  name: string;
  logoUrl: string;
  photoUrl?: string;
  websiteUrl: string;
  category?: string;
  description?: string;
  price?: string;
  status?: 'Active' | 'Inactive';
}): Promise<ShowcaseProject[]> {
  const res = await fetch('/api/showcase-projects', {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await handleAdminResponse(res, 'প্রজেক্ট যুক্ত করা যায়নি।');
  if (Array.isArray(data.projects)) {
    safeSetStorage(PROJECTS_KEY, data.projects);
    notifyUpdate();
    return data.projects;
  }
  return getCachedProjects();
}

export async function updateProject(id: string, payload: Partial<ShowcaseProject>): Promise<ShowcaseProject[]> {
  const res = await fetch(`/api/showcase-projects/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await handleAdminResponse(res, 'প্রজেক্ট আপডেট করা যায়নি।');
  if (Array.isArray(data.projects)) {
    safeSetStorage(PROJECTS_KEY, data.projects);
    notifyUpdate();
    return data.projects;
  }
  return getCachedProjects();
}

export async function deleteProject(id: string): Promise<ShowcaseProject[]> {
  const res = await fetch(`/api/showcase-projects/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await handleAdminResponse(res, 'প্রজেক্ট ডিলিট করা যায়নি।');
  if (Array.isArray(data.projects)) {
    safeSetStorage(PROJECTS_KEY, data.projects);
    notifyUpdate();
    return data.projects;
  }
  return getCachedProjects();
}

export async function reorderProjects(projects: ShowcaseProject[]): Promise<ShowcaseProject[]> {
  const res = await fetch('/api/showcase-projects/reorder', {
    method: 'POST',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ projects }),
  });
  const data = await handleAdminResponse(res, 'ক্রম পরিবর্তন করা যায়নি।');
  if (Array.isArray(data.projects)) {
    safeSetStorage(PROJECTS_KEY, data.projects);
    notifyUpdate();
    return data.projects;
  }
  return projects;
}

export async function submitOrder(payload: {
  customerName: string;
  phone: string;
  projectId?: string;
  projectName: string;
  websiteUrl?: string;
  note?: string;
  type: 'project_order' | 'custom_talk';
}): Promise<ProjectOrder> {
  const res = await fetch('/api/project-orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'অর্ডার পাঠানো যায়নি।');
  }
  const data = await res.json();
  notifyUpdate();
  return data.order;
}

export async function fetchOrders(): Promise<ProjectOrder[]> {
  const res = await fetch('/api/project-orders', {
    headers: getAuthHeaders(),
  });
  const data = await handleAdminResponse(res, 'অর্ডার তালিকা লোড করা যায়নি।');
  return Array.isArray(data.orders) ? data.orders : [];
}

export async function updateOrderStatus(id: string, status: ProjectOrder['status']): Promise<ProjectOrder[]> {
  const res = await fetch(`/api/project-orders/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify({ status }),
  });
  const data = await handleAdminResponse(res, 'অর্ডার স্ট্যাটাস আপডেট করা যায়নি।');
  return Array.isArray(data.orders) ? data.orders : [];
}

export async function deleteOrder(id: string): Promise<ProjectOrder[]> {
  const res = await fetch(`/api/project-orders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(),
  });
  const data = await handleAdminResponse(res, 'অর্ডার ডিলিট করা যায়নি।');
  return Array.isArray(data.orders) ? data.orders : [];
}

export async function updateSiteSettings(
  payload: Partial<SiteSettings> & { adminPassword?: string }
): Promise<SiteSettings> {
  const res = await fetch('/api/site-settings', {
    method: 'PUT',
    headers: getAuthHeaders({ 'Content-Type': 'application/json' }),
    body: JSON.stringify(payload),
  });
  const data = await handleAdminResponse(res, 'সেটিংস সেভ করা যায়নি।');
  if (typeof data.token === 'string' && data.token) {
    setAdminToken(data.token);
  }
  const merged = { ...DEFAULT_SITE_SETTINGS, ...(data.settings || {}) };
  safeSetStorage(SETTINGS_KEY, merged);
  notifyUpdate();
  return merged;
}

export function buildWhatsAppLink(whatsappNumber: string, message?: string): string {
  const safeValue = typeof whatsappNumber === 'string' ? whatsappNumber : String(whatsappNumber || '');
  const digits = (safeValue || CONTACT_CONFIG.whatsappNumber).replace(/[^\d]/g, '');
  const base = `https://wa.me/${digits || CONTACT_CONFIG.whatsappNumber}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function normalizeWebsiteUrl(url?: string): string {
  const cleaned = (url || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return '';
  if (/^(javascript|vbscript|data|file|about|blob):/i.test(cleaned)) return '';
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) return cleaned;
  if (/^https?:\/\//i.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.toString() : '';
    } catch {
      return '';
    }
  }
  if (/^[a-z0-9.-]+\.[a-z]{2,}(\/.*)?$/i.test(cleaned)) {
    try {
      const parsed = new URL(`https://${cleaned}`);
      return parsed.toString();
    } catch {
      return '';
    }
  }
  return '';
}

export function sanitizeImageUrl(url?: string): string {
  const cleaned = (url || '').replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(cleaned)) {
    return cleaned.replace(/\s+/g, '');
  }
  return normalizeWebsiteUrl(cleaned);
}
