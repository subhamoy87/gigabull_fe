/* global process */
const DEFAULT_BACKEND_URL = 'https://gigabull-be.vercel.app';

function resolveBackendBaseUrl() {
  const raw = (process.env.BACKEND_URL || DEFAULT_BACKEND_URL).trim();
  const parsed = new URL(raw);
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Invalid BACKEND_URL protocol');
  }
  return raw.replace(/\/+$/, '');
}

export default async function handler(req, res) {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  try {
    const backendBaseUrl = resolveBackendBaseUrl();
    const upstream = await fetch(`${backendBaseUrl}/api/ping`, {
      method: 'GET',
      signal: AbortSignal.timeout(8000),
    });
    return res.status(upstream.ok ? 200 : 502).json({ ok: upstream.ok });
  } catch {
    return res.status(502).json({ ok: false });
  }
}
