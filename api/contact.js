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

  const name = asCleanString(body.name, 150);
  const email = asCleanString(body.email, 254);
  const subject = asCleanString(body.subject, 200);
  const phone = asCleanString(body.phone, 40);
  const message = asCleanString(body.message, 5000);

  if (!name) return res.status(400).json({ error: 'Name is required.' });
  if (!email || !EMAIL_REGEX.test(email)) {
    return res.status(400).json({ error: 'A valid email address is required.' });
  }
  if (!message) return res.status(400).json({ error: 'Message is required.' });

  try {
    const backendBaseUrl = resolveBackendBaseUrl();
    const upstream = await fetch(`${backendBaseUrl}/api/contact`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({ name, email, subject, phone, message }),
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
          : 'Thank you! Your message has been sent successfully.';
      return res.status(upstream.status).json({ success: true, message: successMsg });
    }

    const errorMsg =
      typeof parsed?.error === 'string' && parsed.error.trim()
        ? parsed.error
        : 'Unable to send email right now. Please try again later.';
    return res
      .status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502)
      .json({ success: false, error: errorMsg });
  } catch (err) {
    console.warn('Contact proxy error:', err instanceof Error ? err.name : 'Error');
    return res.status(502).json({
      success: false,
      error: 'Email service is temporarily unavailable. Please try again later.',
    });
  }
}
