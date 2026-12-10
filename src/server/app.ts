import 'dotenv/config';
import express from 'express';
import path from 'path';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import showcaseProjectsRoutes, { getUploadDir } from './routes/showcaseProjects';

const isProd = process.env.NODE_ENV === 'production';
const isServerless = Boolean(process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME);

export async function createApp() {
  const app = express();

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  app.use(
    helmet({
      contentSecurityPolicy: isProd
        ? {
            useDefaults: true,
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
              fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
              imgSrc: ["'self'", 'https:', 'data:', 'blob:'],
              mediaSrc: ["'self'", 'blob:'],
              connectSrc: ["'self'"],
              objectSrc: ["'none'"],
              baseUri: ["'self'"],
              formAction: ["'self'"],
              frameAncestors: null,
            },
          }
        : false,
      frameguard: false,
      originAgentCluster: false,
      referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
      crossOriginOpenerPolicy: false,
      crossOriginResourcePolicy: { policy: 'cross-origin' },
      hsts: isProd ? { maxAge: 31536000, includeSubDomains: true } : false,
    })
  );

  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    res.setHeader('X-Permitted-Cross-Domain-Policies', 'none');
    next();
  });

  const vercelOrigin = process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '';
  const vercelProdOrigin = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : '';
  const allowedOrigins = new Set(
    [
      process.env.APP_URL,
      vercelOrigin,
      vercelProdOrigin,
      'http://localhost:3000',
      'http://127.0.0.1:3000',
    ]
      .filter((v): v is string => Boolean(v && v.trim()))
      .map((v) => v.replace(/\/+$/, ''))
  );

  app.use(
    cors({
      origin: (origin, callback) => {
        if (!origin) return callback(null, true);
        const normalized = origin.replace(/\/+$/, '');
        if (
          allowedOrigins.has(normalized) ||
          /^https:\/\/ais-(dev|pre)-[a-z0-9-]+\.[a-z0-9.-]+$/i.test(normalized)
        ) {
          return callback(null, true);
        }
        return callback(null, false);
      },
      credentials: false,
    })
  );

  app.use(express.json({ limit: '3mb' }));
  app.use(express.urlencoded({ extended: true, limit: '3mb' }));
  app.use(cookieParser());

  // Serve uploaded project logos & static assets with strict sandbox headers
  app.use(
    '/uploads',
    express.static(getUploadDir(), {
      maxAge: '7d',
      dotfiles: 'deny',
      setHeaders: (res) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
      },
    })
  );

  // Prevent search engines from indexing API responses & apply global API rate limit
  const apiGlobalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: 150,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'অতিরিক্ত রিকোয়েস্ট পাঠানো হয়েছে। অনুগ্রহ করে কিছুক্ষণ পর আবার চেষ্টা করুন।' },
  });

  app.use('/api', apiGlobalLimiter, (_req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Clean API Routes
  app.use('/api', showcaseProjectsRoutes);

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  if (!isServerless) {
    if (!isProd) {
      process.env.DISABLE_HMR = 'true';
      const { createServer: createViteServer } = await import('vite');
      const vite = await createViteServer({
        server: { middlewareMode: true, hmr: false, watch: null },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use((req, res, next) => {
        if (/\.(cjs|map)$/i.test(req.path) || req.path.split('/').some((seg) => seg.startsWith('.'))) {
          return res.status(404).end();
        }
        next();
      });
      app.use(
        express.static(distPath, {
          maxAge: '7d',
          dotfiles: 'deny',
          setHeaders: (res, filePath) => {
            if (filePath.endsWith('index.html')) {
              res.setHeader('Cache-Control', 'no-cache');
            }
          },
        })
      );
      app.get('*', (req, res) => {
        if (req.originalUrl.startsWith('/api')) {
          return res.status(404).json({ error: 'API endpoint not found' });
        }
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err?.stack || err);
    if (err?.type === 'entity.too.large') {
      return res.status(413).json({ error: 'অনুরোধের ডেটা আকার সীমা ছাড়িয়েছে।' });
    }
    if (err instanceof SyntaxError && 'body' in err) {
      return res.status(400).json({ error: 'অবৈধ JSON অনুরোধ।' });
    }
    res.status(500).json({
      error: isProd ? 'সার্ভারে একটি ত্রুটি ঘটেছে। পরে আবার চেষ্টা করুন।' : err?.message || 'Internal Server Error',
    });
  });

  return app;
}
