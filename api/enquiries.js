/* global process */
const DEFAULT_BACKEND_URL = 'https://gigabull-be.vercel.app';
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function resolveBackendBaseUrl() {
  const raw = (process.env.BACKEND_URL || DEFAULT_BACKEND_URL).trim();
  const parsed = new URL(raw);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Invalid BACKEND_URL protocol');
  }
  return raw.replace(/\/+$/, '');
}

function asCleanString(value, maxLength) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLength);
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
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

  const productName = asCleanString(body.productName, 200);
  const productSlug = asCleanString(body.productSlug, 200);
  const name = asCleanString(body.name, 150);
  const phone = asCleanString(body.phone, 40);
  const email = asCleanString(body.email, 254);
  const message = asCleanString(body.message, 5000);

  if (!name) return res.status(400).json({ error: 'Name is required.' });
  if (!phone) return res.status(400).json({ error: 'Phone number is required.' });
  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!message) return res.status(400).json({ error: 'Message is required.' });

  try {
    const backendBaseUrl = resolveBackendBaseUrl();
    const upstream = await fetch(`${backendBaseUrl}/api/enquiries`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ productName, productSlug, name, phone, email, message }),
      signal: AbortSignal.timeout(15000),
    });

    const contentType = upstream.headers.get('content-type') || '';
    let parsed = null;
    if (contentType.includes('application/json')) {
      try {
        parsed = await upstream.json();
      } catch {
        parsed = null;
      }
    }

    if (upstream.ok) {
      const successMsg =
        typeof parsed?.message === 'string' && parsed.message.trim()
          ? parsed.message
          : 'Thank you! Your enquiry has been sent.';
      return res.status(upstream.status).json({ success: true, message: successMsg });
    }

    const errorMsg =
      typeof parsed?.error === 'string' && parsed.error.trim()
        ? parsed.error
        : 'Unable to send enquiry right now. Please try again later.';
    return res
      .status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502)
      .json({ success: false, error: errorMsg });
  } catch (err) {
    console.warn('Enquiry proxy error:', err instanceof Error ? err.name : 'Error');
    return res.status(502).json({
      success: false,
      error: 'Email service is temporarily unavailable. Please try again later.',
    });
  }
}
