import { CONTACT_CONFIG } from '../config/contact';

export interface ShowcaseProject {
  id: string;
  name: string;
  logoUrl: string;
  websiteUrl: string;
  category?: string;
  description?: string;
  price?: string;
  status: 'Active' | 'Inactive';
  order: number;
  createdAt: string;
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

const PROJECTS_KEY = 'wcs_showcase_projects_v2';
const ORDERS_KEY = 'wcs_project_orders_v2';
const SETTINGS_KEY = 'wcs_site_settings_v2';

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  whatsappNumber: CONTACT_CONFIG.whatsappNumber,
  whatsappDisplay: CONTACT_CONFIG.whatsappDisplay,
  facebookUrl: CONTACT_CONFIG.facebookUrl,
  youtubeUrl: CONTACT_CONFIG.youtubeUrl,
  telegramUrl: CONTACT_CONFIG.telegramUrl
};

export const DEFAULT_PROJECTS: ShowcaseProject[] = [
  {
    id: 'proj-1',
    name: 'Bazar Bari',
    logoUrl: '/projects/bazar-bari.svg',
    websiteUrl: 'https://bazarbari.com',
    category: 'E-Commerce',
    description: 'সম্পূর্ণ অনলাইন শপ ও ডেলিভারি সিস্টেম',
    status: 'Active',
    order: 1,
    createdAt: '2026-10-01T00:00:00.000Z'
  },
  {
    id: 'proj-2',
    name: 'Web Code Studio',
    logoUrl: '/logo.png',
    websiteUrl: 'https://webcodestudio.com',
    category: 'Agency Portal',
    description: 'অফিশিয়াল এজেন্সি ওয়েবসাইট ও প্রজেক্ট ম্যানেজমেন্ট',
    status: 'Active',
    order: 2,
    createdAt: '2026-10-02T00:00:00.000Z'
  },
  {
    id: 'proj-3',
    name: 'BexoBd',
    logoUrl: '/projects/bexobd.svg',
    websiteUrl: 'https://bexobd.com',
    category: 'Marketplace',
    description: 'মাল্টি-ভেন্ডর ওয়েবসাইট ও অর্ডার ট্র্যাকিং',
    status: 'Active',
    order: 3,
    createdAt: '2026-10-03T00:00:00.000Z'
  },
  {
    id: 'proj-4',
    name: 'BexoPay',
    logoUrl: '/projects/bexopay.svg',
    websiteUrl: 'https://bexopay.com',
    category: 'FinTech',
    description: 'ডিজিটাল পেমেন্ট ও ওয়ালেট সল্যুশন',
    status: 'Active',
    order: 4,
    createdAt: '2026-10-04T00:00:00.000Z'
  },
  {
    id: 'proj-5',
    name: 'Sakku 2.0',
    logoUrl: '/projects/sakku.svg',
    websiteUrl: 'https://sakku.com',
    category: 'Media & Streaming',
    description: 'মিডিয়া পোর্টাল ও কনটেন্ট প্ল্যাটফর্ম',
    status: 'Active',
    order: 5,
    createdAt: '2026-10-05T00:00:00.000Z'
  }
];

export function getCachedProjects(): ShowcaseProject[] {
  try {
    const raw = localStorage.getItem(PROJECTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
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
      return { ...DEFAULT_SITE_SETTINGS, ...JSON.parse(raw) };
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_SITE_SETTINGS;
}

export function getCachedOrders(): ProjectOrder[] {
  try {
    const raw = localStorage.getItem(ORDERS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return [];
}

function notifyUpdate() {
  window.dispatchEvent(new Event('wcs_projects_updated'));
}

export async function fetchProjectsData(): Promise<{ projects: ShowcaseProject[]; settings: SiteSettings }> {
  try {
    const res = await fetch('/api/showcase-projects');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.projects)) {
        localStorage.setItem(PROJECTS_KEY, JSON.stringify(data.projects));
      }
      if (data.settings) {
        localStorage.setItem(SETTINGS_KEY, JSON.stringify(data.settings));
      }
      return {
        projects: data.projects || DEFAULT_PROJECTS,
        settings: { ...DEFAULT_SITE_SETTINGS, ...(data.settings || {}) }
      };
    }
  } catch {
    // fallback to cache
  }
  return { projects: getCachedProjects(), settings: getCachedSettings() };
}

export async function uploadLogoFile(file: File): Promise<string> {
  const formData = new FormData();
  formData.append('logo', file);
  try {
    const res = await fetch('/api/upload-logo', {
      method: 'POST',
      body: formData
    });
    if (res.ok) {
      const data = await res.json();
      if (data.url) return data.url;
    }
  } catch {
    // fallback to DataURL below
  }

  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file'));
    reader.readAsDataURL(file);
  });
}

export async function createProject(payload: {
  name: string;
  logoUrl: string;
  websiteUrl: string;
  category?: string;
  description?: string;
  price?: string;
  status?: 'Active' | 'Inactive';
}): Promise<ShowcaseProject[]> {
  const res = await fetch('/api/showcase-projects', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to add project');
  }
  const data = await res.json();
  if (Array.isArray(data.projects)) {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(data.projects));
    notifyUpdate();
    return data.projects;
  }
  return getCachedProjects();
}

export async function updateProject(id: string, payload: Partial<ShowcaseProject>): Promise<ShowcaseProject[]> {
  const res = await fetch(`/api/showcase-projects/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to update project');
  }
  const data = await res.json();
  if (Array.isArray(data.projects)) {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(data.projects));
    notifyUpdate();
    return data.projects;
  }
  return getCachedProjects();
}

export async function deleteProject(id: string): Promise<ShowcaseProject[]> {
  const res = await fetch(`/api/showcase-projects/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete project');
  const data = await res.json();
  if (Array.isArray(data.projects)) {
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(data.projects));
    notifyUpdate();
    return data.projects;
  }
  return getCachedProjects();
}

export async function reorderProjects(projects: ShowcaseProject[]): Promise<ShowcaseProject[]> {
  localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  notifyUpdate();
  const res = await fetch('/api/showcase-projects/reorder', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ projects })
  });
  if (res.ok) {
    const data = await res.json();
    if (Array.isArray(data.projects)) {
      localStorage.setItem(PROJECTS_KEY, JSON.stringify(data.projects));
      return data.projects;
    }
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
    body: JSON.stringify(payload)
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'অর্ডার পাঠানো যায়নি।');
  }
  const data = await res.json();
  const existing = getCachedOrders();
  localStorage.setItem(ORDERS_KEY, JSON.stringify([data.order, ...existing]));
  notifyUpdate();
  return data.order;
}

export async function fetchOrders(): Promise<ProjectOrder[]> {
  try {
    const res = await fetch('/api/project-orders');
    if (res.ok) {
      const data = await res.json();
      if (Array.isArray(data.orders)) {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(data.orders));
        return data.orders;
      }
    }
  } catch {
    // fallback
  }
  return getCachedOrders();
}

export async function updateOrderStatus(id: string, status: ProjectOrder['status']): Promise<ProjectOrder[]> {
  const res = await fetch(`/api/project-orders/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status })
  });
  if (!res.ok) throw new Error('Failed to update order status');
  const data = await res.json();
  if (Array.isArray(data.orders)) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(data.orders));
    return data.orders;
  }
  return getCachedOrders();
}

export async function deleteOrder(id: string): Promise<ProjectOrder[]> {
  const res = await fetch(`/api/project-orders/${id}`, { method: 'DELETE' });
  if (!res.ok) throw new Error('Failed to delete order');
  const data = await res.json();
  if (Array.isArray(data.orders)) {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(data.orders));
    return data.orders;
  }
  return getCachedOrders();
}

export async function updateSiteSettings(payload: Partial<SiteSettings> & { adminPassword?: string }): Promise<SiteSettings> {
  const res = await fetch('/api/site-settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  if (!res.ok) throw new Error('Failed to update settings');
  const data = await res.json();
  const merged = { ...DEFAULT_SITE_SETTINGS, ...(data.settings || {}) };
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(merged));
  notifyUpdate();
  return merged;
}

export function buildWhatsAppLink(whatsappNumber: string, message?: string): string {
  const digits = (whatsappNumber || CONTACT_CONFIG.whatsappNumber).replace(/[^\d]/g, '');
  const base = `https://wa.me/${digits}`;
  if (!message) return base;
  return `${base}?text=${encodeURIComponent(message)}`;
}

export function normalizeWebsiteUrl(url?: string): string {
  const trimmed = (url || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') || /^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}
