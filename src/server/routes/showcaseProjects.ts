import { Router, Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import bcrypt from 'bcryptjs';
import rateLimit from 'express-rate-limit';

const router = Router();
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);
const BUNDLED_DB_PATH = path.join(process.cwd(), 'projects_db.json');
const DB_PATH = isServerless ? path.join('/tmp', 'projects_db.json') : BUNDLED_DB_PATH;
const UPLOAD_DIR = isServerless
  ? path.resolve('/tmp', 'uploads')
  : path.resolve(process.cwd(), 'public', 'uploads');
const BCRYPT_ROUNDS = 12;
const MAX_STORED_ORDERS = 2000;

export function getUploadDir(): string {
  if (!fs.existsSync(UPLOAD_DIR)) {
    fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  }
  return UPLOAD_DIR;
}

getUploadDir();

const MIME_TO_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/x-png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/pjpeg': '.jpg',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
};

const EXT_TO_EXT: Record<string, string> = {
  '.png': '.png',
  '.jpg': '.jpg',
  '.jpeg': '.jpg',
  '.webp': '.webp',
  '.gif': '.gif',
  '.avif': '.avif',
};

const ALLOWED_GALLERY_EXT_REGEX = /^[a-z0-9_-]+\.(png|jpe?g|webp|gif|avif)$/i;

function resolveUploadExt(mimetype: string, originalname: string): string | null {
  const mimeLower = (mimetype || '').toLowerCase();
  if (Object.prototype.hasOwnProperty.call(MIME_TO_EXT, mimeLower)) {
    return MIME_TO_EXT[mimeLower];
  }
  const origExt = path.extname(originalname || '').toLowerCase();
  if (
    (mimeLower === '' || mimeLower === 'application/octet-stream') &&
    Object.prototype.hasOwnProperty.call(EXT_TO_EXT, origExt)
  ) {
    return EXT_TO_EXT[origExt];
  }
  return null;
}

function detectImageTypeByMagicBytes(filePath: string): string | null {
  let fd: number | null = null;
  try {
    fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    if (bytesRead < 4) return null;

    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
      bytesRead >= 8 &&
      buf[0] === 0x89 &&
      buf[1] === 0x50 &&
      buf[2] === 0x4e &&
      buf[3] === 0x47 &&
      buf[4] === 0x0d &&
      buf[5] === 0x0a &&
      buf[6] === 0x1a &&
      buf[7] === 0x0a
    ) {
      return '.png';
    }
    // JPEG: FF D8 FF
    if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) {
      return '.jpg';
    }
    // GIF87a / GIF89a
    if (bytesRead >= 6) {
      const gifHead = buf.subarray(0, 6).toString('ascii');
      if (gifHead === 'GIF87a' || gifHead === 'GIF89a') return '.gif';
    }
    // WEBP: RIFF....WEBP
    if (
      bytesRead >= 12 &&
      buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
      buf.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
      return '.webp';
    }
    // AVIF: ....ftypavif / ....ftypavis
    if (bytesRead >= 12 && buf.subarray(4, 8).toString('ascii') === 'ftyp') {
      const brand = buf.subarray(8, 12).toString('ascii');
      if (brand === 'avif' || brand === 'avis') return '.avif';
    }
    return null;
  } catch {
    return null;
  } finally {
    if (fd !== null) {
      try {
        fs.closeSync(fd);
      } catch {
        // ignore
      }
    }
  }
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, getUploadDir()),
  filename: (req, file, cb) => {
    const ext = resolveUploadExt(file.mimetype, file.originalname) || '.png';
    const prefix = req.query?.kind === 'photo' ? 'photo' : 'logo';
    const safeName = `${prefix}-${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`;
    cb(null, safeName);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024, files: 1, fields: 5 },
  fileFilter: (_req, file, cb) => {
    const ext = resolveUploadExt(file.mimetype, file.originalname);
    if (ext) {
      cb(null, true);
    } else {
      cb(new Error('শুধুমাত্র PNG, JPG, WEBP, GIF অথবা AVIF ছবি আপলোড করা যাবে।'));
    }
  },
});

// Ephemeral random signing key fallback if ADMIN_SESSION_SECRET is not provided in environment
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000; // 12 hours

// In-memory revocation store for logged-out admin tokens (jti -> expMs)
const revokedJtis = new Map<string, number>();
let bootstrapInProgress = false;

function pruneRevokedTokens() {
  const now = Date.now();
  for (const [jti, exp] of revokedJtis.entries()) {
    if (exp <= now) {
      revokedJtis.delete(jti);
    }
  }
}

const adminAuthLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'অনেকবার ভুল চেষ্টা করা হয়েছে। অনুগ্রহ করে ১৫ মিনিট পর আবার চেষ্টা করুন।' },
});

const adminMutationLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 80,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'অতিরিক্ত অ্যাডমিন রিকোয়েস্ট পাঠানো হয়েছে। কিছুক্ষণ পর চেষ্টা করুন।' },
});

const orderSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'অতিরিক্ত রিকোয়েস্ট পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' },
});

export interface ShowcaseProjectRecord {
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
  adminPasswordHash?: string;
  tokenValidAfter?: number;
}

interface ProjectsDatabase {
  projects: ShowcaseProjectRecord[];
  orders: ProjectOrderRecord[];
  settings: SiteSettingsRecord;
}

const DEFAULT_DB: ProjectsDatabase = {
  projects: [],
  orders: [],
  settings: {
    whatsappNumber: '8801352820422',
    whatsappDisplay: '+880 1352-820422',
    facebookUrl: 'https://www.facebook.com/share/1A6jbXVyFN',
    youtubeUrl: '',
    telegramUrl: '',
  },
};

function getEnvAdminPassword(): string {
  return (process.env.ADMIN_PASSWORD || '').trim();
}

function readDb(): ProjectsDatabase {
  if (!fs.existsSync(DB_PATH)) {
    if (isServerless && fs.existsSync(BUNDLED_DB_PATH)) {
      try {
        fs.copyFileSync(BUNDLED_DB_PATH, DB_PATH);
      } catch {
        writeDb(DEFAULT_DB);
        return {
          projects: [],
          orders: [],
          settings: { ...DEFAULT_DB.settings },
        };
      }
    } else {
      writeDb(DEFAULT_DB);
      return {
        projects: [],
        orders: [],
        settings: { ...DEFAULT_DB.settings },
      };
    }
  }
  try {
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    const parsed = JSON.parse(raw);
    const rawSettings = parsed.settings || {};
    const cleanSettings: SiteSettingsRecord = {
      whatsappNumber:
        typeof rawSettings.whatsappNumber === 'string'
          ? rawSettings.whatsappNumber
          : DEFAULT_DB.settings.whatsappNumber,
      whatsappDisplay:
        typeof rawSettings.whatsappDisplay === 'string'
          ? rawSettings.whatsappDisplay
          : DEFAULT_DB.settings.whatsappDisplay,
      facebookUrl:
        typeof rawSettings.facebookUrl === 'string'
          ? rawSettings.facebookUrl
          : DEFAULT_DB.settings.facebookUrl,
      youtubeUrl: typeof rawSettings.youtubeUrl === 'string' ? rawSettings.youtubeUrl : '',
      telegramUrl: typeof rawSettings.telegramUrl === 'string' ? rawSettings.telegramUrl : '',
      ...(typeof rawSettings.adminPasswordHash === 'string' && rawSettings.adminPasswordHash
        ? { adminPasswordHash: rawSettings.adminPasswordHash }
        : {}),
      ...(typeof rawSettings.tokenValidAfter === 'number' && Number.isFinite(rawSettings.tokenValidAfter)
        ? { tokenValidAfter: rawSettings.tokenValidAfter }
        : {}),
    };
    return {
      projects: Array.isArray(parsed.projects) ? parsed.projects : [],
      orders: Array.isArray(parsed.orders) ? parsed.orders : [],
      settings: cleanSettings,
    };
  } catch (err) {
    console.error('Error reading projects_db.json:', err);
    return {
      projects: [],
      orders: [],
      settings: { ...DEFAULT_DB.settings },
    };
  }
}

function writeDb(data: ProjectsDatabase) {
  const tmpPath = `${DB_PATH}.${process.pid}.tmp`;
  try {
    fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), 'utf-8');
    fs.renameSync(tmpPath, DB_PATH);
  } catch (err) {
    console.error('Error writing projects_db.json:', err);
    try {
      if (fs.existsSync(tmpPath)) fs.unlinkSync(tmpPath);
    } catch {
      // ignore temp cleanup failure
    }
  }
}

function toPublicSettings(settings: SiteSettingsRecord) {
  const {
    adminPasswordHash: _hiddenHash,
    tokenValidAfter: _hiddenTs,
    ...publicSettings
  } = settings;
  return publicSettings;
}

function asTrimmedString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, maxLen);
}

function sanitizeSafeUrl(raw: string): string {
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned || cleaned.length > 500) return '';
  if (/^(javascript|vbscript|data|file|about|blob):/i.test(cleaned)) return '';
  if (cleaned.startsWith('/') && !cleaned.startsWith('//')) return cleaned;
  if (/^https?:\/\//i.test(cleaned)) {
    try {
      const parsed = new URL(cleaned);
      if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
        return parsed.toString();
      }
      return '';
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

function sanitizeLogoUrl(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpeg|jpg|webp|gif|avif);base64,[a-z0-9+/=\s]+$/i.test(trimmed)) {
    const compact = trimmed.replace(/\s+/g, '');
    return compact.length <= 1_500_000 ? compact : '';
  }
  return sanitizeSafeUrl(trimmed);
}

const WEAK_PASSWORDS = new Set([
  '12345678',
  '123456789',
  '1234567890',
  'password',
  'password123',
  'admin123',
  'admin1234',
  'qwerty123',
  'webcodestudio',
]);

function validateStrongPassword(password: string): string | null {
  if (password.length < 8 || password.length > 128) {
    return 'নিরাপত্তার জন্য পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে (সর্বোচ্চ ১২৮ অক্ষর)।';
  }
  if (WEAK_PASSWORDS.has(password.toLowerCase()) || /^(.)\1+$/.test(password)) {
    return 'এটি খুব দুর্বল পাসওয়ার্ড। অনুগ্রহ করে আরও শক্তিশালী পাসওয়ার্ড ব্যবহার করুন।';
  }
  return null;
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

interface VerifiedAdminPayload {
  role: 'admin';
  iat: number;
  exp: number;
  jti: string;
}

function issueAdminToken(): string {
  const now = Date.now();
  const payload = Buffer.from(
    JSON.stringify({
      role: 'admin',
      iat: now,
      exp: now + TOKEN_TTL_MS,
      jti: crypto.randomBytes(16).toString('hex'),
    })
  ).toString('base64url');

  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): VerifiedAdminPayload | null {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  if (!payload || !sig) return null;

  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const decoded = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (
      decoded?.role !== 'admin' ||
      typeof decoded.exp !== 'number' ||
      typeof decoded.iat !== 'number' ||
      typeof decoded.jti !== 'string' ||
      decoded.exp <= Date.now()
    ) {
      return null;
    }

    pruneRevokedTokens();
    if (revokedJtis.has(decoded.jti)) {
      return null;
    }

    const db = readDb();
    if (
      typeof db.settings.tokenValidAfter === 'number' &&
      decoded.iat < db.settings.tokenValidAfter
    ) {
      return null;
    }

    return decoded as VerifiedAdminPayload;
  } catch {
    return null;
  }
}

interface AdminAuthenticatedRequest extends Request {
  adminTokenPayload?: VerifiedAdminPayload;
}

function requireAdmin(req: AdminAuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(authHeader);
  const token = match ? match[1].trim() : '';

  const payload = verifyAdminToken(token);
  if (!payload) {
    return res.status(401).json({ error: 'অননুমোদিত অ্যাক্সেস। অনুগ্রহ করে আবার অ্যাডমিন লগইন করুন।' });
  }
  req.adminTokenPayload = payload;
  next();
}

// Public: Get all projects + public contact settings
router.get('/showcase-projects', (_req, res) => {
  const db = readDb();
  const sorted = [...db.projects].sort((a, b) => a.order - b.order);
  res.json({ projects: sorted, sliders: [], settings: toPublicSettings(db.settings) });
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
  if (bootstrapInProgress) {
    return res.status(409).json({ error: 'অ্যাডমিন পাসওয়ার্ড সেট করার প্রক্রিয়া চলমান আছে।' });
  }

  const envPw = getEnvAdminPassword();
  const initialDb = readDb();
  if (envPw || initialDb.settings.adminPasswordHash) {
    return res.status(403).json({ error: 'অ্যাডমিন পাসওয়ার্ড ইতিমধ্যেই সেট করা আছে।' });
  }

  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  const passwordError = validateStrongPassword(password);
  if (passwordError) {
    return res.status(400).json({ error: passwordError });
  }

  bootstrapInProgress = true;
  try {
    const hash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    const freshDb = readDb();
    if (getEnvAdminPassword() || freshDb.settings.adminPasswordHash) {
      return res.status(403).json({ error: 'অ্যাডমিন পাসওয়ার্ড ইতিমধ্যেই সেট করা আছে।' });
    }
    freshDb.settings.adminPasswordHash = hash;
    freshDb.settings.tokenValidAfter = Date.now() - 1000;
    writeDb(freshDb);

    const token = issueAdminToken();
    return res.status(201).json({ ok: true, token, usingEnv: false });
  } finally {
    bootstrapInProgress = false;
  }
});

// Public: Verify admin password & issue Bearer token
router.post('/admin-verify', adminAuthLimiter, async (req, res) => {
  const password = typeof req.body?.password === 'string' ? req.body.password.trim() : '';
  if (!password || password.length > 128) {
    return res.status(400).json({ error: 'সঠিক পাসওয়ার্ড লিখুন।' });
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

// Admin: Revoke current Bearer token on logout
router.post('/admin-logout', requireAdmin, (req: AdminAuthenticatedRequest, res) => {
  const payload = req.adminTokenPayload;
  if (payload?.jti && payload?.exp) {
    revokedJtis.set(payload.jti, payload.exp);
    pruneRevokedTokens();
  }
  res.json({ ok: true });
});

// Admin: Upload logo or project photo directly from gallery
router.post('/upload-logo', requireAdmin, adminMutationLimiter, (req, res) => {
  upload.single('logo')(req, res, (err: any) => {
    if (err) {
      if (err instanceof multer.MulterError && err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({ error: 'ছবির সাইজ ১০ MB-এর বেশি হতে পারবে না।' });
      }
      return res.status(400).json({ error: err.message || 'লোগো আপলোড ব্যর্থ হয়েছে।' });
    }
    if (!req.file) {
      return res.status(400).json({ error: 'কোনো ছবির ফাইল পাওয়া যায়নি।' });
    }

    let resolvedUploadPath = '';
    try {
      resolvedUploadPath = fs.realpathSync(req.file.path);
    } catch {
      return res.status(400).json({ error: 'আপলোড করা ফাইলটি যাচাই করা যায়নি।' });
    }
    const realUploadDir = fs.realpathSync(UPLOAD_DIR);
    if (!resolvedUploadPath.startsWith(realUploadDir + path.sep)) {
      return res.status(400).json({ error: 'অবৈধ ফাইল পাথ।' });
    }

    const detectedExt = detectImageTypeByMagicBytes(resolvedUploadPath);
    if (!detectedExt) {
      try {
        fs.unlinkSync(resolvedUploadPath);
      } catch {
        // ignore cleanup failure
      }
      return res.status(400).json({ error: 'ফাইলটি বৈধ ইমেজ নয়। গ্যালারি থেকে সঠিক ছবি নির্বাচন করুন।' });
    }

    let finalFilename = req.file.filename;
    let finalPath = resolvedUploadPath;
    const currentExt = path.extname(finalFilename).toLowerCase();
    if (currentExt !== detectedExt) {
      const nextFilename = `${finalFilename.slice(0, -currentExt.length)}${detectedExt}`;
      const nextPath = path.resolve(realUploadDir, nextFilename);
      if (nextPath.startsWith(realUploadDir + path.sep)) {
        fs.renameSync(resolvedUploadPath, nextPath);
        finalFilename = nextFilename;
        finalPath = nextPath;
      }
    }

    const EXT_TO_MIME: Record<string, string> = {
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.webp': 'image/webp',
      '.gif': 'image/gif',
      '.avif': 'image/avif',
    };

    if (isServerless && req.file.size <= 1_100_000) {
      try {
        const b64 = fs.readFileSync(finalPath).toString('base64');
        fs.unlinkSync(finalPath);
        const mime = EXT_TO_MIME[detectedExt] || 'image/png';
        return res.json({
          url: `data:${mime};base64,${b64}`,
          filename: finalFilename,
          size: req.file.size,
        });
      } catch {
        // fallback to file URL below
      }
    }

    return res.json({
      url: `/uploads/${finalFilename}`,
      filename: finalFilename,
      size: req.file.size,
    });
  });
});

// Admin: List previously uploaded gallery logos/photos
router.get('/uploaded-logos', requireAdmin, (_req, res) => {
  try {
    if (!fs.existsSync(UPLOAD_DIR)) {
      return res.json({ logos: [] });
    }
    const realUploadDir = fs.realpathSync(UPLOAD_DIR);
    const entries = fs.readdirSync(realUploadDir);
    const logos = entries
      .filter((name) => ALLOWED_GALLERY_EXT_REGEX.test(name))
      .map((name) => {
        const resolved = path.resolve(realUploadDir, name);
        if (!resolved.startsWith(realUploadDir + path.sep)) return null;
        try {
          const stat = fs.lstatSync(resolved);
          if (stat.isSymbolicLink() || !stat.isFile()) return null;
          return {
            filename: name,
            url: `/uploads/${name}`,
            size: stat.size,
            uploadedAt: stat.mtime.toISOString(),
            kind: name.startsWith('photo-') ? ('photo' as const) : ('logo' as const),
          };
        } catch {
          return null;
        }
      })
      .filter((item): item is NonNullable<typeof item> => item !== null)
      .sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());

    return res.json({ logos });
  } catch (err) {
    console.error('Error listing uploaded logos:', err);
    return res.status(500).json({ error: 'আপলোড গ্যালারি লোড করা যায়নি।' });
  }
});

// Admin: Delete an uploaded logo/photo from gallery
router.delete('/uploaded-logos/:filename', requireAdmin, adminMutationLimiter, (req, res) => {
  const safeName = path.basename(String(req.params.filename || '').trim());
  if (!safeName || !ALLOWED_GALLERY_EXT_REGEX.test(safeName)) {
    return res.status(400).json({ error: 'অবৈধ ফাইল নাম।' });
  }

  const realUploadDir = fs.existsSync(UPLOAD_DIR) ? fs.realpathSync(UPLOAD_DIR) : UPLOAD_DIR;
  const targetPath = path.resolve(realUploadDir, safeName);
  if (!targetPath.startsWith(realUploadDir + path.sep)) {
    return res.status(400).json({ error: 'অবৈধ ফাইল পাথ।' });
  }

  try {
    if (!fs.existsSync(targetPath)) {
      return res.status(404).json({ error: 'ফাইলটি পাওয়া যায়নি।' });
    }
    const stat = fs.lstatSync(targetPath);
    if (stat.isSymbolicLink() || !stat.isFile()) {
      return res.status(400).json({ error: 'অবৈধ ফাইল।' });
    }
    fs.unlinkSync(targetPath);
    return res.json({ ok: true, filename: safeName });
  } catch (err) {
    console.error('Error deleting uploaded logo:', err);
    return res.status(500).json({ error: 'ফাইলটি মুছে ফেলা যায়নি।' });
  }
});

// Admin: Create new project
router.post('/showcase-projects', requireAdmin, adminMutationLimiter, (req, res) => {
  const body = req.body || {};
  const cleanName = asTrimmedString(body.name, 120);
  const cleanLogo = sanitizeLogoUrl(body.logoUrl);
  const rawPhoto = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
  const cleanPhoto = rawPhoto ? sanitizeLogoUrl(rawPhoto) : '';
  if (!cleanName || !cleanLogo) {
    return res.status(400).json({ error: 'প্রজেক্টের নাম এবং সঠিক লোগো URL দিতে হবে।' });
  }
  if (rawPhoto && !cleanPhoto) {
    return res.status(400).json({ error: 'প্রজেক্টের ফটো URL-টি সঠিক নয়।' });
  }
  const rawWebsite = typeof body.websiteUrl === 'string' ? body.websiteUrl.trim() : '';
  const cleanWebsite = sanitizeSafeUrl(rawWebsite);
  if (rawWebsite && !cleanWebsite) {
    return res.status(400).json({ error: 'সঠিক ওয়েবসাইট লিংক (https://...) দিন।' });
  }

  const db = readDb();
  const maxOrder = db.projects.reduce((max, p) => Math.max(max, p.order || 0), 0);
  const newProject: ShowcaseProjectRecord = {
    id: `proj-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
    name: cleanName,
    logoUrl: cleanLogo,
    ...(cleanPhoto ? { photoUrl: cleanPhoto } : {}),
    websiteUrl: cleanWebsite,
    category: asTrimmedString(body.category, 60),
    description: asTrimmedString(body.description, 500),
    price: asTrimmedString(body.price, 40),
    status: body.status === 'Inactive' ? 'Inactive' : 'Active',
    order: maxOrder + 1,
    createdAt: new Date().toISOString(),
  };

  db.projects.push(newProject);
  writeDb(db);
  res.status(201).json({ project: newProject, projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Update project
router.put('/showcase-projects/:id', requireAdmin, adminMutationLimiter, (req, res) => {
  const id = String(req.params.id || '').trim();
  const db = readDb();
  const idx = db.projects.findIndex((p) => p.id === id);
  if (idx === -1) {
    return res.status(404).json({ error: 'প্রজেক্ট খুঁজে পাওয়া যায়নি।' });
  }

  const body = req.body || {};
  const existing = db.projects[idx];
  const nextName = body.name !== undefined ? asTrimmedString(body.name, 120) : existing.name;
  if (!nextName) {
    return res.status(400).json({ error: 'প্রজেক্টের নাম অবশ্যই দিতে হবে।' });
  }

  const nextLogoUrl = body.logoUrl !== undefined ? sanitizeLogoUrl(body.logoUrl) : existing.logoUrl;
  if (!nextLogoUrl) {
    return res.status(400).json({ error: 'সঠিক লোগো URL দিতে হবে।' });
  }

  let nextPhotoUrl = existing.photoUrl;
  if (body.photoUrl !== undefined) {
    const rawPhoto = typeof body.photoUrl === 'string' ? body.photoUrl.trim() : '';
    if (!rawPhoto) {
      nextPhotoUrl = '';
    } else {
      const sanitizedPhoto = sanitizeLogoUrl(rawPhoto);
      if (!sanitizedPhoto) {
        return res.status(400).json({ error: 'প্রজেক্টের ফটো URL-টি সঠিক নয়।' });
      }
      nextPhotoUrl = sanitizedPhoto;
    }
  }

  let nextWebsiteUrl = existing.websiteUrl;
  if (body.websiteUrl !== undefined) {
    const rawWebsite = typeof body.websiteUrl === 'string' ? body.websiteUrl.trim() : '';
    if (!rawWebsite) {
      nextWebsiteUrl = '';
    } else {
      const sanitizedWebsite = sanitizeSafeUrl(rawWebsite);
      if (!sanitizedWebsite) {
        return res.status(400).json({ error: 'সঠিক ওয়েবসাইট লিংক (https://...) দিন।' });
      }
      nextWebsiteUrl = sanitizedWebsite;
    }
  }

  const nextOrder =
    typeof body.order === 'number' && Number.isFinite(body.order) && body.order >= 0 && body.order <= 10000
      ? Math.floor(body.order)
      : existing.order;

  const updated: ShowcaseProjectRecord = {
    ...existing,
    name: nextName,
    logoUrl: nextLogoUrl,
    ...(nextPhotoUrl ? { photoUrl: nextPhotoUrl } : { photoUrl: undefined }),
    websiteUrl: nextWebsiteUrl,
    category: body.category !== undefined ? asTrimmedString(body.category, 60) : existing.category,
    description: body.description !== undefined ? asTrimmedString(body.description, 500) : existing.description,
    price: body.price !== undefined ? asTrimmedString(body.price, 40) : existing.price,
    status: body.status === 'Inactive' ? 'Inactive' : body.status === 'Active' ? 'Active' : existing.status,
    order: nextOrder,
  };
  if (!nextPhotoUrl) {
    delete updated.photoUrl;
  }

  db.projects[idx] = updated;
  writeDb(db);
  res.json({ project: updated, projects: db.projects.sort((a, b) => a.order - b.order) });
});

// Admin: Reorder projects
router.post('/showcase-projects/reorder', requireAdmin, adminMutationLimiter, (req, res) => {
  const { projects } = req.body || {};
  if (!Array.isArray(projects) || projects.length > 200) {
    return res.status(400).json({ error: 'Invalid projects list' });
  }
  const db = readDb();
  const orderMap = new Map<string, number>();
  projects.forEach((p: any, idx: number) => {
    if (p && typeof p.id === 'string' && p.id.trim()) {
      orderMap.set(p.id.trim(), idx + 1);
    }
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
router.delete('/showcase-projects/:id', requireAdmin, adminMutationLimiter, (req, res) => {
  const id = String(req.params.id || '').trim();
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
router.post('/project-orders', orderSubmitLimiter, (req, res) => {
  const body = req.body || {};
  const cleanName = asTrimmedString(body.customerName, 120);
  const cleanPhone = asTrimmedString(body.phone, 40);
  const phoneDigits = cleanPhone.replace(/[^\d]/g, '');

  if (cleanName.length < 2) {
    return res.status(400).json({ error: 'অনুগ্রহ করে আপনার সঠিক নাম লিখুন।' });
  }
  if (phoneDigits.length < 8 || phoneDigits.length > 15) {
    return res.status(400).json({ error: 'সঠিক মোবাইল বা WhatsApp নম্বর দিন (৮–১৫ ডিজিট)।' });
  }

  const rawProjectId = asTrimmedString(body.projectId, 64);
  const safeProjectId = rawProjectId && /^[a-z0-9_-]+$/i.test(rawProjectId) ? rawProjectId : undefined;
  const cleanProjectName = asTrimmedString(body.projectName, 140) || 'Custom Website';
  const rawWebsite = typeof body.websiteUrl === 'string' ? body.websiteUrl.trim() : '';
  const cleanWebsite = rawWebsite ? sanitizeSafeUrl(rawWebsite) || undefined : undefined;
  const cleanNote = asTrimmedString(body.note, 1000);

  const db = readDb();
  const newOrder: ProjectOrderRecord = {
    id: `ORD-${Date.now().toString().slice(-6)}-${crypto.randomBytes(2).toString('hex').toUpperCase()}`,
    customerName: cleanName,
    phone: cleanPhone,
    ...(safeProjectId ? { projectId: safeProjectId } : {}),
    projectName: cleanProjectName,
    ...(cleanWebsite ? { websiteUrl: cleanWebsite } : {}),
    note: cleanNote,
    type: body.type === 'custom_talk' ? 'custom_talk' : 'project_order',
    status: 'Pending',
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(newOrder);
  if (db.orders.length > MAX_STORED_ORDERS) {
    db.orders = db.orders.slice(0, MAX_STORED_ORDERS);
  }
  writeDb(db);

  res.status(201).json({
    order: {
      id: newOrder.id,
      projectName: newOrder.projectName,
      type: newOrder.type,
      status: newOrder.status,
      createdAt: newOrder.createdAt,
    },
  });
});

// Admin: Update order status
router.put('/project-orders/:id', requireAdmin, adminMutationLimiter, (req, res) => {
  const id = String(req.params.id || '').trim();
  const { status } = req.body || {};
  const validStatuses = ['Pending', 'In Progress', 'Completed', 'Cancelled'];
  if (typeof status !== 'string' || !validStatuses.includes(status)) {
    return res.status(400).json({ error: 'অবৈধ অর্ডার স্ট্যাটাস।' });
  }

  const db = readDb();
  const idx = db.orders.findIndex((o) => o.id === id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });

  db.orders[idx].status = status as ProjectOrderRecord['status'];
  writeDb(db);
  const sorted = [...db.orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json({ order: db.orders[idx], orders: sorted });
});

// Admin: Delete order
router.delete('/project-orders/:id', requireAdmin, adminMutationLimiter, (req, res) => {
  const id = String(req.params.id || '').trim();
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
router.put('/site-settings', requireAdmin, adminMutationLimiter, async (req, res) => {
  const body = req.body || {};
  const db = readDb();

  let nextHash = db.settings.adminPasswordHash;
  let nextTokenValidAfter = db.settings.tokenValidAfter;
  let refreshedToken: string | undefined;

  const newPass = typeof body.adminPassword === 'string' ? body.adminPassword.trim() : '';
  if (newPass) {
    if (getEnvAdminPassword()) {
      return res.status(400).json({
        error: 'পাসওয়ার্ডটি সার্ভার এনভায়রনমেন্ট সেক্রেট (ADMIN_PASSWORD) থেকে নিয়ন্ত্রিত হচ্ছে। সেখানেই পরিবর্তন করুন।',
      });
    }
    const passwordError = validateStrongPassword(newPass);
    if (passwordError) {
      return res.status(400).json({ error: passwordError });
    }
    nextHash = await bcrypt.hash(newPass, BCRYPT_ROUNDS);
    nextTokenValidAfter = Date.now() - 1000;
    refreshedToken = issueAdminToken();
  }

  const resolveOptionalUrl = (
    rawVal: unknown,
    fallback: string,
    label: string
  ): { value: string; error?: string } => {
    if (rawVal === undefined) return { value: fallback };
    if (typeof rawVal !== 'string') {
      return { value: fallback, error: `${label} লিংকটি সঠিক নয়।` };
    }
    const trimmed = rawVal.trim();
    if (!trimmed) return { value: '' };
    const safe = sanitizeSafeUrl(trimmed);
    if (!safe) {
      return { value: fallback, error: `${label} লিংকটি সঠিক নয় (https://... দিয়ে শুরু করুন)।` };
    }
    return { value: safe };
  };

  const fbResult = resolveOptionalUrl(body.facebookUrl, db.settings.facebookUrl, 'Facebook');
  if (fbResult.error) return res.status(400).json({ error: fbResult.error });
  const ytResult = resolveOptionalUrl(body.youtubeUrl, db.settings.youtubeUrl, 'YouTube');
  if (ytResult.error) return res.status(400).json({ error: ytResult.error });
  const tgResult = resolveOptionalUrl(body.telegramUrl, db.settings.telegramUrl, 'Telegram');
  if (tgResult.error) return res.status(400).json({ error: tgResult.error });

  const cleanWhatsapp =
    body.whatsappNumber !== undefined
      ? typeof body.whatsappNumber === 'string'
        ? body.whatsappNumber.replace(/[^\d]/g, '')
        : ''
      : db.settings.whatsappNumber;
  if (!cleanWhatsapp || cleanWhatsapp.length < 8 || cleanWhatsapp.length > 15) {
    return res.status(400).json({ error: 'সঠিক WhatsApp নম্বর (কান্ট্রি কোডসহ) দিন।' });
  }

  const cleanWhatsappDisplay =
    body.whatsappDisplay !== undefined
      ? asTrimmedString(body.whatsappDisplay, 40)
      : db.settings.whatsappDisplay;

  db.settings = {
    whatsappNumber: cleanWhatsapp,
    whatsappDisplay: cleanWhatsappDisplay,
    facebookUrl: fbResult.value,
    youtubeUrl: ytResult.value,
    telegramUrl: tgResult.value,
    ...(nextHash ? { adminPasswordHash: nextHash } : {}),
    ...(typeof nextTokenValidAfter === 'number' ? { tokenValidAfter: nextTokenValidAfter } : {}),
  };

  writeDb(db);
  res.json({
    settings: toPublicSettings(db.settings),
    ...(refreshedToken ? { token: refreshedToken } : {}),
  });
});

export default router;
