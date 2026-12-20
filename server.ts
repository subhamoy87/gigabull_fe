import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const DEFAULT_BACKEND_URL = 'https://gigabull-be.vercel.app';
const ALLOWED_PROTOCOLS = new Set(['http:', 'https:']);

function resolveBackendBaseUrl(): string {
  const raw = (process.env.BACKEND_URL || DEFAULT_BACKEND_URL).trim();
  const parsed = new URL(raw);
  if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) {
    throw new Error('Invalid BACKEND_URL protocol; expected http or https');
  }
  return raw.replace(/\/+$/, '');
}

const BACKEND_BASE_URL = resolveBackendBaseUrl();

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX_REQUESTS = 10;

const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

function rateLimitEmailRoutes(req: Request, res: Response, next: NextFunction): void {
  const now = Date.now();
  if (rateLimitStore.size > 1000) {
    for (const [key, entry] of rateLimitStore.entries()) {
      if (entry.resetAt <= now) {
        rateLimitStore.delete(key);
      }
    }
  }

  const clientKey = `${req.ip || 'unknown'}:${req.path}`;
  const current = rateLimitStore.get(clientKey);

  if (!current || current.resetAt <= now) {
    rateLimitStore.set(clientKey, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    next();
    return;
  }

  if (current.count >= RATE_LIMIT_MAX_REQUESTS) {
    res.status(429).json({ error: 'Too many submissions. Please try again later.' });
    return;
  }

  current.count += 1;
  next();
}

function asCleanString(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

async function forwardJsonPost(
  upstreamPath: string,
  payload: Record<string, string>,
  res: Response,
  fallbackSuccessMessage: string
): Promise<void> {
  try {
    const upstreamResponse = await fetch(`${BACKEND_BASE_URL}${upstreamPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(15000),
    });

    const contentType = upstreamResponse.headers.get('content-type') || '';
    let parsedBody: Record<string, unknown> | null = null;
    if (contentType.includes('application/json')) {
      try {
        parsedBody = (await upstreamResponse.json()) as Record<string, unknown>;
      } catch {
        parsedBody = null;
      }
    }

    if (upstreamResponse.ok) {
      const message =
        typeof parsedBody?.message === 'string' && parsedBody.message.trim()
          ? parsedBody.message
          : fallbackSuccessMessage;
      res.status(upstreamResponse.status).json({
        success: true,
        message,
      });
      return;
    }

    console.warn(`Upstream POST ${upstreamPath} returned HTTP ${upstreamResponse.status}`);
    const errorMessage =
      typeof parsedBody?.error === 'string' && parsedBody.error.trim()
        ? parsedBody.error
        : 'Unable to send email right now. Please try again later.';
    res.status(upstreamResponse.status >= 400 && upstreamResponse.status < 600 ? upstreamResponse.status : 502).json({
      success: false,
      error: errorMessage,
    });
  } catch (err) {
    console.warn(`Upstream POST ${upstreamPath} failed:`, err instanceof Error ? err.name : 'Error');
    res.status(502).json({
      success: false,
      error: 'Email service is temporarily unavailable. Please try again later.',
    });
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  const jsonParser = express.json({ limit: '100kb' });

  // Health/keep-alive proxy to backend (avoids browser CORS issues)
  app.get('/api/ping', async (_req: Request, res: Response) => {
    try {
      const upstreamResponse = await fetch(`${BACKEND_BASE_URL}/api/ping`, {
        method: 'GET',
        signal: AbortSignal.timeout(8000),
      });
      res.status(upstreamResponse.ok ? 200 : 502).json({
        ok: upstreamResponse.ok,
      });
    } catch {
      res.status(502).json({ ok: false });
    }
  });

  // Contact Us email proxy
  app.post('/api/contact', rateLimitEmailRoutes, jsonParser, async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const name = asCleanString(body.name, 150);
    const email = asCleanString(body.email, 254);
    const subject = asCleanString(body.subject, 200);
    const phone = asCleanString(body.phone, 40);
    const message = asCleanString(body.message, 5000);

    if (!name) {
      res.status(400).json({ error: 'Name is required.' });
      return;
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    await forwardJsonPost(
      '/api/contact',
      { name, email, subject, phone, message },
      res,
      'Thank you! Your message has been sent successfully.'
    );
  });

  // Product Enquiry email proxy
  app.post('/api/enquiries', rateLimitEmailRoutes, jsonParser, async (req: Request, res: Response) => {
    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const productName = asCleanString(body.productName, 200);
    const productSlug = asCleanString(body.productSlug, 200);
    const name = asCleanString(body.name, 150);
    const phone = asCleanString(body.phone, 40);
    const email = asCleanString(body.email, 254);
    const message = asCleanString(body.message, 5000);

    if (!name) {
      res.status(400).json({ error: 'Name is required.' });
      return;
    }
    if (!phone) {
      res.status(400).json({ error: 'Phone number is required.' });
      return;
    }
    if (!email || !EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }

    await forwardJsonPost(
      '/api/enquiries',
      { productName, productSlug, name, phone, email, message },
      res,
      'Thank you! Your enquiry has been sent.'
    );
  });

  // Return clean JSON error if request JSON is malformed
  app.use((err: Error & { status?: number; type?: string }, req: Request, res: Response, next: NextFunction) => {
    if (err.type === 'entity.parse.failed') {
      res.status(400).json({ error: 'Invalid JSON payload.' });
      return;
    }
    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }
    next(err);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
        allowedHosts: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexPath = path.resolve(distDir, 'index.html');

    app.use('/api', (_req: Request, res: Response) => {
      res.status(404).json({ error: 'API route not found.' });
    });

    app.use(express.static(distDir));

    app.use((req: Request, res: Response, next: NextFunction) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        next();
        return;
      }
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT} (${isProduction ? 'production' : 'development'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err instanceof Error ? err.message : err);
  process.exit(1);
});
