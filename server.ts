import 'dotenv/config';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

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

const DESCRIPTION_TONE_GUIDES: Record<string, string> = {
  luxury:
    'Refined Luxury & Everyday Carry: evocative, tactile, confident, and warm editorial voice that highlights genuine leather texture, skilled craftsmanship, and timeless everyday elegance without sounding exaggerated or salesy.',
  concise:
    'Crisp & Modern: tight, punchy, mobile-friendly product copy focused directly on standout craft and daily convenience. Keep total length between 65 and 95 words.',
  b2b:
    'Wholesale & Export Buyer: polished, trustworthy, business-ready copy emphasizing material consistency, lasting construction, retail shelf appeal, gifting potential, and OEM/bulk order readiness.',
};

const DESCRIPTION_SYSTEM_INSTRUCTION = `You are the senior copywriter for Gigabull India (crafted by Shivansh International), a heritage brand specializing in handcrafted genuine leather goods for both discerning retail shoppers and international wholesale/export buyers.

Strict formatting and quality rules:
- Write in PLAIN TEXT ONLY. Never use Markdown syntax (no **bold**, no *italics*, no # headings, no backticks) and never use HTML tags.
- Structure clearly for high readability:
  1. An inviting 2-to-3 sentence opening paragraph that hooks customer attention immediately through sensory craftsmanship and real-life benefit.
  2. A short section titled "Key Highlights:" followed by 3 to 5 concise bullets starting with "• " drawn STRICTLY from the supplied product details.
  3. A calm, confident 1-sentence closing line reinforcing everyday durability or gifting appeal.
- For "concise" tone, use 1 tight opening paragraph plus 3 crisp "• " bullets (65–95 words total).
- Never invent dimensions, prices, certifications, warranties, RFID claims, or materials that are not mentioned in the provided product details or existing description.
- Avoid clichéd filler words ("elevate your game", "unleash", "delve", "ultimate", "game-changer", ALL CAPS shouting, or emojis).
- Return ONLY the finished product description text—no preamble, no explanations, no surrounding quotation marks.`;

interface DescriptionProductInput {
  name: string;
  category: string;
  modelNo: string;
  material: string;
  color: string;
  pattern: string;
  cardSlots: string;
  cashCompartments: string;
  features: string;
  tags: string;
}

function buildDescriptionPrompt(params: {
  mode: 'generate' | 'polish';
  tone: string;
  instruction: string;
  product: DescriptionProductInput;
  existingDescription: string;
}): string {
  const { mode, tone, instruction, product, existingDescription } = params;
  const toneGuide = DESCRIPTION_TONE_GUIDES[tone] || DESCRIPTION_TONE_GUIDES.luxury;
  const specLines = [
    product.name && `Product Name: ${product.name}`,
    product.category && `Collection: ${product.category}`,
    product.modelNo && `Model / SKU: ${product.modelNo}`,
    product.material && `Material: ${product.material}`,
    product.color && `Color / Finish: ${product.color}`,
    product.pattern && `Pattern / Texture: ${product.pattern}`,
    product.cardSlots && `Card Slots: ${product.cardSlots}`,
    product.cashCompartments && `Cash Compartments: ${product.cashCompartments}`,
    product.features && `Key Features: ${product.features}`,
    product.tags && `Tags: ${product.tags}`,
  ].filter(Boolean);

  const taskBlock =
    mode === 'polish'
      ? `Task: POLISH AND UPGRADE the existing product description below. Keep every accurate factual detail, eliminate awkward phrasing or repetition, sharpen the opening hook, and format it cleanly.\n\nExisting Description:\n${existingDescription}`
      : 'Task: GENERATE a compelling, customer-ready product description from scratch using the verified specifications below.';

  return [
    taskBlock,
    `Target Tone: ${toneGuide}`,
    specLines.length > 0 ? `\nVerified Product Details:\n${specLines.join('\n')}` : '',
    instruction ? `\nAdditional Guidance from Admin:\n${instruction}` : '',
  ]
    .filter(Boolean)
    .join('\n');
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

  // AI Product Description Generator & Polisher (server-side Gemini API)
  app.post('/api/generate-description', rateLimitEmailRoutes, jsonParser, async (req: Request, res: Response) => {
    const rawKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
    const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();
    if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
      res.status(503).json({
        error:
          'AI assistant needs GEMINI_API_KEY added in Settings > Secrets (or your hosting Environment Variables, then Redeploy).',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? (req.body as Record<string, unknown>) : {};
    const mode = body.mode === 'polish' ? 'polish' : 'generate';
    const tone =
      typeof body.tone === 'string' && body.tone in DESCRIPTION_TONE_GUIDES
        ? body.tone
        : 'luxury';
    const instruction = asCleanString(body.instruction, 400);
    const existingDescription = asCleanString(body.existingDescription, 4000);

    const rawProduct =
      body.product && typeof body.product === 'object'
        ? (body.product as Record<string, unknown>)
        : {};
    const product: DescriptionProductInput = {
      name: asCleanString(rawProduct.name, 200),
      category: asCleanString(rawProduct.category, 100),
      modelNo: asCleanString(rawProduct.modelNo, 80),
      material: asCleanString(rawProduct.material, 120),
      color: asCleanString(rawProduct.color, 100),
      pattern: asCleanString(rawProduct.pattern, 100),
      cardSlots: asCleanString(String(rawProduct.cardSlots ?? ''), 40),
      cashCompartments: asCleanString(String(rawProduct.cashCompartments ?? ''), 40),
      features: asCleanString(rawProduct.features, 400),
      tags: asCleanString(rawProduct.tags, 300),
    };

    if (mode === 'polish' && !existingDescription) {
      res.status(400).json({
        error: 'Please enter an existing description first before polishing.',
      });
      return;
    }

    if (mode === 'generate' && !product.name) {
      res.status(400).json({
        error: 'Please enter a product name first so the AI assistant can tailor the description.',
      });
      return;
    }

    const promptInput = buildDescriptionPrompt({
      mode,
      tone,
      instruction,
      product,
      existingDescription,
    });

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const attemptCreate = async (includeThinkingLevel: boolean) =>
      ai.interactions.create({
        model: 'gemini-helium',
        system_instruction: DESCRIPTION_SYSTEM_INSTRUCTION,
        input: promptInput,
        ...(includeThinkingLevel ? { generation_config: { thinking_level: 'low' } } : {}),
        store: false,
      });

    try {
      let interaction;
      const maxAttempts = 2;
      let includeThinkingLevel = true;

      for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
        try {
          interaction = await attemptCreate(includeThinkingLevel);
          break;
        } catch (err) {
          const e = err as { statusCode?: number; status?: number; body?: string; message?: string };
          const status = e?.statusCode ?? e?.status;
          const bodyStr = typeof e?.body === 'string' ? e.body : '';
          const combined = `${status || ''} ${bodyStr} ${e?.message || ''}`;

          if (
            attempt < maxAttempts &&
            status === 400 &&
            includeThinkingLevel &&
            /thinking_level|generation_config/i.test(combined)
          ) {
            includeThinkingLevel = false;
            continue;
          }
          if (attempt < maxAttempts && (status === 503 || status === 504 || status === 502)) {
            await new Promise((resolve) => setTimeout(resolve, 900 * attempt));
            continue;
          }
          throw err;
        }
      }

      const description = (interaction?.output_text || '').trim();
      if (!description) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try again.',
        });
        return;
      }

      res.status(200).json({ success: true, description });
    } catch (err) {
      const e = err as { statusCode?: number; status?: number; body?: string; message?: string };
      const status = e?.statusCode ?? e?.status;
      const bodyStr = typeof e?.body === 'string' ? e.body : '';
      const rawMessage = e?.message || 'Unexpected error';
      const detail = bodyStr || rawMessage;
      console.warn(`AI description generation failed (${status || 'unknown'}):`, detail);

      if (
        status === 403 ||
        detail.includes('API_KEY_INVALID') ||
        detail.includes('PERMISSION_DENIED')
      ) {
        res.status(502).json({
          error: 'Your GEMINI_API_KEY was rejected. Verify it in Settings > Secrets (or your hosting Environment Variables) and Redeploy.',
        });
        return;
      }
      if (status === 429 || detail.includes('RESOURCE_EXHAUSTED')) {
        res.status(429).json({
          error: 'AI request quota reached temporarily. Please wait a moment and try again.',
        });
        return;
      }
      if (status === 503 || detail.includes('service_unavailable')) {
        res.status(503).json({
          error: 'The AI service is temporarily busy. Please try again in a few seconds.',
        });
        return;
      }
      if (status === 400) {
        let apiMsg = '';
        try {
          const parsed = JSON.parse(bodyStr);
          if (typeof parsed?.error?.message === 'string') {
            apiMsg = parsed.error.message;
          }
        } catch {
          apiMsg = '';
        }
        res.status(400).json({
          error: apiMsg || 'Unable to process this product description request. Please review your fields and try again.',
        });
        return;
      }

      res.status(502).json({
        error: 'Could not generate product description right now. Please try again.',
      });
    }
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
