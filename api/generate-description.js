/* global process */
import { GoogleGenAI } from '@google/genai';

const TONE_GUIDES = {
  luxury:
    'Refined Luxury & Everyday Carry: evocative, tactile, confident, and warm editorial voice that highlights genuine leather texture, skilled craftsmanship, and timeless everyday elegance without sounding exaggerated or salesy.',
  concise:
    'Crisp & Modern: tight, punchy, mobile-friendly product copy focused directly on standout craft and daily convenience. Keep total length between 65 and 95 words.',
  b2b:
    'Wholesale & Export Buyer: polished, trustworthy, business-ready copy emphasizing material consistency, lasting construction, retail shelf appeal, gifting potential, and OEM/bulk order readiness.',
};

const SYSTEM_INSTRUCTION = `You are the senior copywriter for Gigabull India (crafted by Shivansh International), a heritage brand specializing in handcrafted genuine leather goods for both discerning retail shoppers and international wholesale/export buyers.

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

function asCleanString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

function buildUserPrompt({ mode, tone, instruction, product, existingDescription }) {
  const toneGuide = TONE_GUIDES[tone] || TONE_GUIDES.luxury;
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

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const rawKey = (process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || '').trim();
  const apiKey = rawKey.replace(/^["']|["']$/g, '').trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return res.status(503).json({
      error:
        'AI assistant needs GEMINI_API_KEY added in your hosting Environment Variables (e.g., Vercel → Project Settings → Environment Variables, then Redeploy).',
    });
  }

  let body = req.body;
  if (typeof body === 'string') {
    try {
      body = JSON.parse(body);
    } catch {
      return res.status(400).json({ error: 'Invalid JSON payload.' });
    }
  }
  body = body && typeof body === 'object' ? body : {};

  const mode = body.mode === 'polish' ? 'polish' : 'generate';
  const tone = ['luxury', 'concise', 'b2b'].includes(body.tone) ? body.tone : 'luxury';
  const instruction = asCleanString(body.instruction, 400);
  const existingDescription = asCleanString(body.existingDescription, 4000);

  const rawProduct = body.product && typeof body.product === 'object' ? body.product : {};
  const product = {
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
    return res.status(400).json({
      error: 'Please enter an existing description first before polishing.',
    });
  }

  if (mode === 'generate' && !product.name) {
    return res.status(400).json({
      error: 'Please enter a product name first so the AI assistant can tailor the description.',
    });
  }

  const promptInput = buildUserPrompt({ mode, tone, instruction, product, existingDescription });
  const ai = new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });

  const attemptCreate = async (includeThinkingLevel) =>
    ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: SYSTEM_INSTRUCTION,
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
        const status = err?.statusCode ?? err?.status;
        const bodyStr = typeof err?.body === 'string' ? err.body : '';
        const combined = `${status || ''} ${bodyStr} ${err?.message || ''}`;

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
      return res.status(502).json({
        error: 'The AI assistant returned an empty response. Please try again.',
      });
    }

    return res.status(200).json({ success: true, description });
  } catch (err) {
    const status = err?.statusCode ?? err?.status;
    const bodyStr = typeof err?.body === 'string' ? err.body : '';
    const detail = bodyStr || (err instanceof Error ? err.message : 'Unexpected error');
    console.warn(`AI description generation failed (${status || 'unknown'}):`, detail);

    if (
      status === 403 ||
      detail.includes('API_KEY_INVALID') ||
      detail.includes('PERMISSION_DENIED')
    ) {
      return res.status(502).json({
        error: 'Your GEMINI_API_KEY was rejected. Verify it in your hosting Environment Variables (e.g., Vercel → Project Settings → Environment Variables) and Redeploy.',
      });
    }
    if (status === 429 || detail.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'AI request quota reached temporarily. Please wait a moment and try again.',
      });
    }
    if (status === 503 || detail.includes('service_unavailable')) {
      return res.status(503).json({
        error: 'The AI service is temporarily busy. Please try again in a few seconds.',
      });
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
      return res.status(400).json({
        error: apiMsg || 'Unable to process this product description request. Please review your fields and try again.',
      });
    }

    return res.status(502).json({
      error: 'Could not generate product description right now. Please try again.',
    });
  }
}
