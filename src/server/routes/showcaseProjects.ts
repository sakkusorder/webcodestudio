import { Router, Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';

const router = Router();
const DB_PATH = path.join(process.cwd(), 'projects_db.json');
const UPLOAD_DIR = path.resolve(process.cwd(), 'public', 'uploads');

if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const MIME_TO_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
};

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => {
    const ext = MIME_TO_EXT[file.mimetype] || '.png';
    const safeName = `logo-${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (Object.prototype.hasOwnProperty.call(MIME_TO_EXT, file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('শুধুমাত্র PNG, JPG, WEBP অথবা GIF ছবি আপলোড করা যাবে।'));
    }
  },
});

// Ephemeral random signing key fallback if ADMIN_SESSION_SECRET is not provided in environment
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

const adminAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'অনেকবার ভুল চেষ্টা করা হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' },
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

export interface HeroSlideRecord {
  id: string;
  title: string;
  highlight?: string;
  badge: string;
  tagline?: string;
  description: string;
  imageUrl: string;
  ctaText: string;
  ctaAction: 'talk' | 'whatsapp' | 'projects';
  status: 'Active' | 'Inactive';
  order: number;
}

export interface SiteSettingsRecord {
  whatsappNumber: string;
  whatsappDisplay: string;
  facebookUrl: string;
  youtubeUrl: string;
  telegramUrl: string;
  adminPasswordHash?: string;
}

interface ProjectsDatabase {
  projects: ShowcaseProjectRecord[];
  sliders?: HeroSlideRecord[];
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
      createdAt: '2026-10-01T00:00:00.000Z',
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
      createdAt: '2026-10-02T00:00:00.000Z',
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
      createdAt: '2026-10-03T00:00:00.000Z',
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
      createdAt: '2026-10-04T00:00:00.000Z',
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
      createdAt: '2026-10-05T00:00:00.000Z',
    },
  ],
  orders: [],
  sliders: [
    {
      id: 'slide-1',
      title: 'আপনার ব্যবসার জন্য আধুনিক কাস্টম ওয়েবসাইট',
      highlight: 'Web Code Studio',
      badge: 'Custom Web Solution',
      tagline: 'WE DESIGN • WE CODE • WE GROW',
      description: 'দ্রুতগতির, মোবাইল-ফ্রেন্ডলি এবং সম্পূর্ণ কাস্টমাইজড ওয়েবসাইট দিয়ে আপনার ডিজিটাল ব্র্যান্ডকে এগিয়ে নিন।',
      imageUrl: 'builtin:slide-1',
      ctaText: 'কথা বলুন আমাদের সাথে',
      ctaAction: 'talk',
      status: 'Active',
      order: 1,
    },
    {
      id: 'slide-2',
      title: 'স্মার্ট ই-কমার্স ও অনলাইন স্টোর প্ল্যাটফর্ম',
      highlight: 'Web Code Studio',
      badge: 'E-Commerce System',
      tagline: 'WE DESIGN • WE CODE • WE GROW',
      description: 'সহজ অর্ডার ম্যানেজমেন্ট, পেমেন্ট ইন্টিগ্রেশন এবং কাস্টমার ড্যাশবোর্ডসহ পূর্ণাঙ্গ অনলাইন শপ তৈরি করুন।',
      imageUrl: 'builtin:slide-2',
      ctaText: 'প্রজেক্টসমূহ দেখুন',
      ctaAction: 'projects',
      status: 'Active',
      order: 2,
    },
    {
      id: 'slide-3',
      title: 'ক্রিয়েটিভ ব্র্যান্ডিং ও প্রফেশনাল পোর্টফোলিও',
      highlight: 'Web Code Studio',
      badge: 'Brand Identity',
      tagline: 'WE DESIGN • WE CODE • WE GROW',
      description: 'আকর্ষণীয় UI/UX ডিজাইন ও আধুনিক ওয়েব প্রেজেন্সের মাধ্যমে গ্রাহকের আস্থা ও ব্যবসায়িক পরিচিতি বাড়ান।',
      imageUrl: 'builtin:slide-3',
      ctaText: 'WhatsApp-এ যোগাযোগ করুন',
      ctaAction: 'whatsapp',
      status: 'Active',
      order: 3,
    },
    {
      id: 'slide-4',
      title: 'ক্লাউড ওয়েব অ্যাপ ও বিজনেস অটোমেশন',
      highlight: 'Web Code Studio',
      badge: 'Web Application',
      tagline: 'WE DESIGN • WE CODE • WE GROW',
      description: 'অ্যাডমিন প্যানেল, অটোমেটেড রিপোর্টিং এবং নিরাপদ ডেটাবেসসহ আপনার প্রতিষ্ঠানের জন্য আধুনিক সফটওয়্যার সল্যুশন।',
      imageUrl: 'builtin:slide-4',
      ctaText: 'সরাসরি পরামর্শ নিন',
      ctaAction: 'talk',
      status: 'Active',
      order: 4,
    },
  ],
  settings: {
    whatsappNumber: '8801352820422',
    whatsappDisplay: '+880 1352-820422',
    facebookUrl: 'https://www.facebook.com/share/1A6jbXVyFN',
    youtubeUrl: 'https://youtube.com',
    telegramUrl: 'https://t.me',
  },
};

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function readDb(): ProjectsDatabase {
  try {
    if (fs.existsSync(DB_PATH)) {
      const raw = fs.readFileSync(DB_PATH, 'utf-8');
      const parsed = JSON.parse(raw);
      const rawSettings = parsed.settings || {};
      const cleanSettings: SiteSettingsRecord = {
        whatsappNumber: rawSettings.whatsappNumber ?? DEFAULT_DB.settings.whatsappNumber,
        whatsappDisplay: rawSettings.whatsappDisplay ?? DEFAULT_DB.settings.whatsappDisplay,
        facebookUrl: rawSettings.facebookUrl ?? DEFAULT_DB.settings.facebookUrl,
        youtubeUrl: rawSettings.youtubeUrl ?? DEFAULT_DB.settings.youtubeUrl,
        telegramUrl: rawSettings.telegramUrl ?? DEFAULT_DB.settings.telegramUrl,
        ...(typeof rawSettings.adminPasswordHash === 'string' && rawSettings.adminPasswordHash
          ? { adminPasswordHash: rawSettings.adminPasswordHash }
          : {}),
      };
      return {
        projects: Array.isArray(parsed.projects) ? parsed.projects : DEFAULT_DB.projects,
        sliders: Array.isArray(parsed.sliders) && parsed.sliders.length > 0 ? parsed.sliders : DEFAULT_DB.sliders,
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        settings: cleanSettings,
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

function toPublicSettings(settings: SiteSettingsRecord) {
  const { adminPasswordHash: _hidden, ...publicSettings } = settings;
  return publicSettings;
}

function sanitizeSafeUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  if (/^[a-z0-9.-]+\.[a-z]{2,}/i.test(trimmed)) return `https://${trimmed}`;
  return '';
}

function sanitizeLogoUrl(raw: string): string {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  return sanitizeSafeUrl(trimmed);
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueAdminToken(): string {
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: Date.now(),
      exp: Date.now() + TOKEN_TTL_MS,
      jti: crypto.randomBytes(12).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): boolean {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [payload, sig] = parts;
  if (!payload || !sig) return false;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    return decoded?.role === 'admin' && typeof decoded.exp === 'number' && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  const token = match ? match[1].trim() : '';

  if (!verifyAdminToken(token)) {
    return res.status(401).json({ error: 'অননুমোদিত অ্যাক্সেস। অনুগ্রহ করে আবার অ্যাডমিন লগইন করুন।' });
  }
  next();
}

// Public: Get all projects + sliders + public contact settings
router.get('/showcase-projects', (_req, res) => {
  const db = readDb();
  const sorted = [...db.projects].sort((a, b) => a.order - b.order);
  const sliders = [...(db.sliders || DEFAULT_DB.sliders || [])].sort((a, b) => a.order - b.order);
  res.json({ projects: sorted, sliders, settings: toPublicSettings(db.settings) });
});

// Public: Check whether admin passcode is configured
router.get('/admin-status', (_req, res) => {
  const envPw = getEnvAdminPassword();
  if (envPw) {
    return res.json({ configured: true, usingEnv: true });
  }
  const db = readDb();
  const configured = Boolean(db.settings.adminPasswordHash);
  return res.json({ configured, usingEnv: false });
});

// Public (one-time): Claim initial admin password when neither env secret nor DB hash exists
router.post('/admin-bootstrap', adminAuthLimiter, async (req, res) => {
  const envPw = getEnvAdminPassword();
  const db = readDb();
  if (envPw || db.settings.adminPasswordHash) {
    return res.status(403).json({ error: 'অ্যাডমিন পাসওয়ার্ড ইতিমধ্যেই সেট করা আছে।' });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (password.length < 6 || password.length > 128) {
    return res.status(400).json({ error: 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
  }

  const hash = await bcrypt.hash(password, 10);
  db.settings.adminPasswordHash = hash;
  writeDb(db);

  const token = issueAdminToken();
  return res.status(201).json({ ok: true, token, usingEnv: false });
});

// Public: Verify admin password & issue Bearer token
router.post('/admin-verify', adminAuthLimiter, async (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (!password) {
    return res.status(400).json({ error: 'পাসওয়ার্ড লিখুন।' });
  }

  const envPw = getEnvAdminPassword();
  if (envPw) {
    if (constantTimeEquals(password, envPw)) {
      return res.json({ ok: true, token: issueAdminToken(), usingEnv: true });
    }
    return res.status(401).json({ error: 'পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।' });
  }

  const db = readDb();
  if (!db.settings.adminPasswordHash) {
    return res.status(409).json({
      error: 'এখনো অ্যাডমিন পাসওয়ার্ড সেট করা হয়নি। প্রথমে নতুন পাসওয়ার্ড সেট করুন।',
      needsSetup: true,
    });
  }

  const matched = await bcrypt.compare(password, db.settings.adminPasswordHash);
  if (matched) {
    return res.json({ ok: true, token: issueAdminToken(), usingEnv: false });
  }
  return res.status(401).json({ error: 'পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।' });
});

// Admin: Verify current Bearer session
router.get('/admin-session', requireAdmin, (_req, res) => {
  res.json({ ok: true, usingEnv: Boolean(getEnvAdminPassword()) });
});

// Admin: Upload logo file
router.post('/upload-logo', requireAdmin, (req, res) => {
  upload.single('logo')(req, res, (err: any) => {
    if (err) {
      return res.status(400).json({ error: err.message || 'লোগো আপলোড ব্যর্থ হয়েছে।' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'কোনো লোগো ফাইল পাওয়া যায়নি।' });
    }
    return res.json({ url: `/uploads/${req.file.filename}` });
  });
});

// Admin: Create new project
router.post('/showcase-projects', requireAdmin, (req, res) => {
  const { name, logoUrl, websiteUrl, category, description, price, status } = req.body || {};
  const cleanName = String(name || '').trim();
  const cleanLogo = sanitizeLogoUrl(String(logoUrl || ''));
  if (!cleanName || !cleanLogo) {
    return res.status(400).json({ error: 'প্রজেক্টের নাম এবং সঠিক লোগো URL দিতে হবে।' });
  }

  const db = readDb();
  const maxOrder = db.projects.reduce((max, p) => Math.max(max, p.order || 0), 0);
  const newProject: ShowcaseProjectRecord = {
    id: `proj-${Date.now()}`,
    name: cleanName,
    logoUrl: cleanLogo,
    websiteUrl: sanitizeSafeUrl(String(websiteUrl || '')),
    category: category ? String(category).trim() : '',
    description: description ? String(description).trim() : '',
    price: price ? String(price).trim() : '',
    status: status === 'Inactive' ? 'Inactive' : 'Active',
    order: maxOrder + 1,
    createdAt: new Date().toISOString(),
  };

  db.projects.push(newProject);
  writeDb(db);
  res.status(201).json({ project: newProject, projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Update project
router.put('/showcase-projects/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'প্রজেক্ট খুঁজে পাওয়া যায়নি।' });
  }

  const body = req.body || {};
  const existing = db.projects[idx];
  const nextLogoUrl = body.logoUrl !== undefined ? sanitizeLogoUrl(String(body.logoUrl)) : existing.logoUrl;
  if (!nextLogoUrl) {
    return res.status(400).json({ error: 'সঠিক লোগো URL দিতে হবে।' });
  }

  const updated: ShowcaseProjectRecord = {
    ...existing,
    name: body.name !== undefined ? String(body.name).trim() : existing.name,
    logoUrl: nextLogoUrl,
    websiteUrl: body.websiteUrl !== undefined ? sanitizeSafeUrl(String(body.websiteUrl)) : existing.websiteUrl,
    category: body.category !== undefined ? String(body.category).trim() : existing.category,
    description: body.description !== undefined ? String(body.description).trim() : existing.description,
    price: body.price !== undefined ? String(body.price).trim() : existing.price,
    status: body.status === 'Inactive' ? 'Inactive' : body.status === 'Active' ? 'Active' : existing.status,
    order: typeof body.order === 'number' ? body.order : existing.order,
  };

  db.projects[idx] = updated;
  writeDb(db);
  res.json({ project: updated, projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Reorder projects
router.post('/showcase-projects/reorder', requireAdmin, (req, res) => {
  const { projects } = req.body || {};
  if (!Array.isArray(projects)) {
    return res.status(400).json({ error: 'Invalid projects list' });
  }
  const db = readDb();
  const orderMap = new Map<string, number>();
  projects.forEach((p: any, idx: number) => {
    if (p && p.id) orderMap.set(String(p.id), idx + 1);
  });
  db.projects = db.projects
    .map((p) => ({
      ...p,
      order: orderMap.get(p.id) ?? p.order,
    }))
    .sort((a, b) => a.order - b.order);
  writeDb(db);
  res.json({ projects: db.projects });
});

// Admin: Delete project
router.delete('/showcase-projects/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.projects = db.projects.filter((p) => p.id !== id);
  writeDb(db);
  res.json({ projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Get all orders
router.get('/project-orders', requireAdmin, (_req, res) => {
  const db = readDb();
  const sorted = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ orders: sorted });
});

// Public: Submit new order or direct talk request
router.post('/project-orders', (req, res) => {
  const { customerName, phone, projectId, projectName, websiteUrl, note, type } = req.body || {};
  if (!customerName || !phone) {
    return res.status(400).json({ error: 'আপনার নাম এবং মোবাইল/হোয়াটসঅ্যাপ নম্বর দিন।' });
  }

  const db = readDb();
  const newOrder: ProjectOrderRecord = {
    id: `ORD-${Date.now().toString().slice(-6)}`,
    customerName: String(customerName).trim().slice(0, 120),
    phone: String(phone).trim().slice(0, 40),
    projectId: projectId ? String(projectId).slice(0, 64) : undefined,
    projectName: projectName ? String(projectName).trim().slice(0, 140) : 'Custom Website',
    websiteUrl: websiteUrl ? sanitizeSafeUrl(String(websiteUrl)) : undefined,
    note: note ? String(note).trim().slice(0, 1000) : '',
    type: type === 'custom_talk' ? 'custom_talk' : 'project_order',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(newOrder);
  writeDb(db);
  res.status(201).json({ order: newOrder });
});

// Admin: Update order status
router.put('/project-orders/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const { status } = req.body || {};
  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  const validStatuses = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
  if (validStatuses.includes(status)) {
    db.orders[idx].status = status;
  }
  writeDb(db);
  const sorted = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ order: db.orders[idx], orders: sorted });
});

// Admin: Delete order
router.delete('/project-orders/:id', requireAdmin, (req, res) => {
  const { id } = req.params;
  const db = readDb();
  db.orders = db.orders.filter((o) => o.id !== id);
  writeDb(db);
  const sorted = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ orders: sorted });
});

// Public: Get site settings (contact links only)
router.get('/site-settings', (_req, res) => {
  const db = readDb();
  res.json({ settings: toPublicSettings(db.settings) });
});

// Admin: Update site settings & optionally admin password
router.put('/site-settings', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const db = readDb();

  let nextHash = db.settings.adminPasswordHash;
  const newPass = typeof body.adminPassword === 'string' ? body.adminPassword.trim() : '';
  if (newPass) {
    if (getEnvAdminPassword()) {
      return res.status(400).json({
        error: 'পাসওয়ার্ডটি সার্ভার এনভায়রনমেন্ট সেক্রেট (ADMIN_PASSWORD) থেকে নিয়ন্ত্রিত হচ্ছে। সেখানেই পরিবর্তন করুন।',
      });
    }
    if (newPass.length < 6 || newPass.length > 128) {
      return res.status(400).json({ error: 'নতুন পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে।' });
    }
    nextHash = await bcrypt.hash(newPass, 10);
  }

  db.settings = {
    whatsappNumber:
      body.whatsappNumber !== undefined
        ? String(body.whatsappNumber).replace(/[^\d]/g, '')
        : db.settings.whatsappNumber,
    whatsappDisplay:
      body.whatsappDisplay !== undefined ? String(body.whatsappDisplay).trim() : db.settings.whatsappDisplay,
    facebookUrl:
      body.facebookUrl !== undefined
        ? sanitizeSafeUrl(String(body.facebookUrl)) || db.settings.facebookUrl
        : db.settings.facebookUrl,
    youtubeUrl:
      body.youtubeUrl !== undefined
        ? sanitizeSafeUrl(String(body.youtubeUrl)) || db.settings.youtubeUrl
        : db.settings.youtubeUrl,
    telegramUrl:
      body.telegramUrl !== undefined
        ? sanitizeSafeUrl(String(body.telegramUrl)) || db.settings.telegramUrl
        : db.settings.telegramUrl,
    ...(nextHash ? { adminPasswordHash: nextHash } : {}),
  };

  writeDb(db);
  res.json({ settings: toPublicSettings(db.settings) });
});

export default router;
