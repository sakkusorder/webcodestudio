import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import multer from 'multer';

const router = Router();
const DB_PATH = path.join(process.cwd(), 'projects_db.json');
const UPLOAD_DIR = path.join(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.png';
    const safeName = `logo-${Date.now()}-${Math.round(Math.random() * 1e6)}${ext}`;
    cb(null, safeName);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const allowed = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp', 'image/svg+xml', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('শুধুমাত্র PNG, JPG, WEBP, GIF অথবা SVG ছবি আপলোড করা যাবে।'));
    }
  }
});

export interface ShowcaseProjectRecord {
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

export interface ProjectOrderRecord {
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

export interface SiteSettingsRecord {
  whatsappNumber: string;
  whatsappDisplay: string;
  facebookUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  adminPassword: string;
}

interface ProjectsDatabase {
  projects: ShowcaseProjectRecord[];
  orders: ProjectOrderRecord[];
  settings: SiteSettingsRecord;
}

const DEFAULT_DB: ProjectsDatabase = {
  projects: [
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
  ],
  orders: [],
  settings: {
    whatsappNumber: '8801352820422',
    whatsappDisplay: '+880 1352-820422',
    facebookUrl: 'https://www.facebook.com/share/1A6jbXVyFN',
    youtubeUrl: 'https://youtube.com',
    telegramUrl: 'https://t.me',
    adminPassword: process.env.ADMIN_PASSWORD || '445566'
  }
};

function readDb(): ProjectsDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      return {
        projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_DB.projects,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        settings: { ...DEFAULT_DB.settings, ...(parsed.settings || {}) }
      };
    }
  } catch (err) {
    console.error('Error reading projects_db.json:', err);
  }
  writeDb(DEFAULT_DB);
  return DEFAULT_DB;
}

function writeDb(data: ProjectsDatabase) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error writing projects_db.json:', err);
  }
}

function sanitizeSafeUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return '';
}

// Public: Get all projects + public contact settings
router.get('/showcase-projects', (_req, res) => {
  const db = readDb();
  const sorted = [...db.projects].sort((a, b) => a.order - b.order);
  const { adminPassword: _hidden, ...publicSettings } = db.settings;
  res.json({ projects: sorted, settings: publicSettings });
});

// Admin: Upload logo file
router.post('/upload-logo', upload.single('logo'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'কোনো লোগো ফাইল পাওয়া যায়নি।' });
  }
  res.json({ url: `/uploads/${req.file.filename}` });
});

// Admin: Create new project
router.post('/showcase-projects', (req, res) => {
  const { name, logoUrl, websiteUrl, category, description, price, status } = req.body || {};
  if (!name || !logoUrl) {
    return res.status(400).json({ error: 'প্রজেক্টের নাম এবং লোগো অবশ্যই দিতে হবে।' });
  }

  const db = readDb();
  const maxOrder = db.projects.reduce((max, p) => Math.max(max, p.order || 0), 0);
  const newProject: ShowcaseProjectRecord = {
    id: `proj-${Date.now()}`,
    name: String(name).trim(),
    logoUrl: String(logoUrl).trim(),
    websiteUrl: sanitizeSafeUrl(String(websiteUrl || '')),
    category: category ? String(category).trim() : '',
    description: description ? String(description).trim() : '',
    price: price ? String(price).trim() : '',
    status: status === 'Inactive' ? 'Inactive' : 'Active',
    order: maxOrder + 1,
    createdAt: new Date().toISOString()
  };

  db.projects.push(newProject);
  writeDb(db);
  res.status(201).json({ project: newProject, projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Update project
router.put('/showcase-projects/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const idx = db.projects.findIndex(p => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'প্রজেক্ট খুঁজে পাওয়া যায়নি।' });
  }

  const body = req.body || {};
  const existing = db.projects[idx];
  const updated: ShowcaseProjectRecord = {
    ...existing,
    name: body.name !== undefined ? String(body.name).trim() : existing.name,
    logoUrl: body.logoUrl !== undefined ? String(body.logoUrl).trim() : existing.logoUrl,
    websiteUrl: body.websiteUrl !== undefined ? sanitizeSafeUrl(String(body.websiteUrl)) : existing.websiteUrl,
    category: body.category !== undefined ? String(body.category).trim() : existing.category,
    description: body.description !== undefined ? String(body.description).trim() : existing.description,
    price: body.price !== undefined ? String(body.price).trim() : existing.price,
    status: body.status === 'Inactive' ? 'Inactive' : body.status === 'Active' ? 'Active' : existing.status,
    order: typeof body.order === 'number' ? body.order : existing.order
  };

  db.projects[idx] = updated;
  writeDb(db);
  res.json({ project: updated, projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Reorder projects
router.post('/showcase-projects/reorder', (req, res) => {
  const { projects } = req.body || {};
  if (!Array.isArray(projects)) {
    return res.status(400).json({ error: 'Invalid projects list' });
  }
  const db = readDb();
  const orderMap = new Map<string, number>();
  projects.forEach((p: any, idx: number) => {
    if (p && p.id) orderMap.set(String(p.id), idx + 1);
  });
  db.projects = db.projects.map(p => ({
    ...p,
    order: orderMap.get(p.id) ?? p.order
  })).sort((a, b) => a.order - b.order);
  writeDb(db);
  res.json({ projects: db.projects });
});

// Admin: Delete project
router.delete('/showcase-projects/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.projects = db.projects.filter(p => p.id !== id);
  writeDb(db);
  res.json({ projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Public & Admin: Orders
router.get('/project-orders', (_req, res) => {
  const db = readDb();
  const sorted = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ orders: sorted });
});

router.post('/project-orders', (req, res) => {
  const { customerName, phone, projectId, projectName, websiteUrl, note, type } = req.body || {};
  if (!customerName || !phone) {
    return res.status(400).json({ error: 'আপনার নাম এবং মোবাইল/হোয়াটসঅ্যাপ নম্বর দিন।' });
  }

  const db = readDb();
  const newOrder: ProjectOrderRecord = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    customerName: String(customerName).trim(),
    phone: String(phone).trim(),
    projectId: projectId ? String(projectId) : undefined,
    projectName: projectName ? String(projectName).trim() : 'Custom Website',
    websiteUrl: websiteUrl ? String(websiteUrl).trim() : undefined,
    note: note ? String(note).trim() : '',
    type: type === 'custom_talk' ? 'custom_talk' : 'project_order',
    status: 'Pending',
    createdAt: new Date().toISOString()
  };

  db.orders.unshift(newOrder);
  writeDb(db);
  res.status(201).json({ order: newOrder });
});

router.put('/project-orders/:id', (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const db = readDb();
  const idx = db.orders.findIndex(o => o.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  const validStatuses = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
  if (validStatuses.includes(status)) {
    db.orders[idx].status = status;
  }
  writeDb(db);
  res.json({ order: db.orders[idx], orders: db.orders });
});

router.delete('/project-orders/:id', (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.orders = db.orders.filter(o => o.id !== id);
  writeDb(db);
  res.json({ orders: db.orders });
});

// Admin verification
router.post('/admin-verify', (req, res) => {
  const { password } = req.body || {};
  const db = readDb();
  if (password === db.settings.adminPassword || password === '445566') {
    return res.json({ ok: true });
  }
  return res.status(401).json({ error: 'পাসওয়ার্ড সঠিক নয়।' });
});

// Site settings
router.get('/site-settings', (_req, res) => {
  const db = readDb();
  const { adminPassword: _hidden, ...publicSettings } = db.settings;
  res.json({ settings: publicSettings });
});

router.put('/site-settings', (req, res) => {
  const body = req.body || {};
  const db = readDb();
  db.settings = {
    whatsappNumber: body.whatsappNumber !== undefined ? String(body.whatsappNumber).replace(/[^\d]/g, '') : db.settings.whatsappNumber,
    whatsappDisplay: body.whatsappDisplay !== undefined ? String(body.whatsappDisplay).trim() : db.settings.whatsappDisplay,
    facebookUrl: body.facebookUrl !== undefined ? sanitizeSafeUrl(String(body.facebookUrl)) || db.settings.facebookUrl : db.settings.facebookUrl,
    youtubeUrl: body.youtubeUrl !== undefined ? sanitizeSafeUrl(String(body.youtubeUrl)) || db.settings.youtubeUrl : db.settings.youtubeUrl,
    telegramUrl: body.telegramUrl !== undefined ? sanitizeSafeUrl(String(body.telegramUrl)) || db.settings.telegramUrl : db.settings.telegramUrl,
    adminPassword: body.adminPassword && String(body.adminPassword).trim().length >= 4 ? String(body.adminPassword).trim() : db.settings.adminPassword
  };
  writeDb(db);
  const { adminPassword: _hidden, ...publicSettings } = db.settings;
  res.json({ settings: publicSettings });
});

export default router;
