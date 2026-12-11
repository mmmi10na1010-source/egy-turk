import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import worker from '../worker.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let cachedShellHtml = null;
let cachedFallbackSitemap = null;

function readFirstExisting(candidates) {
  for (const p of candidates) {
    try {
      if (fs.existsSync(p)) {
        return fs.readFileSync(p, 'utf8');
      }
    } catch {
      // try next
    }
  }
  return null;
}

function getShellHtml() {
  if (cachedShellHtml) return cachedShellHtml;
  const loaded = readFirstExisting([
    path.join(__dirname, '_shell.html'),
    path.join(process.cwd(), 'dist', '_shell.html'),
    path.join(process.cwd(), 'dist', 'index.html'),
    path.join(process.cwd(), 'index.html')
  ]);
  if (loaded) {
    cachedShellHtml = loaded;
    return cachedShellHtml;
  }
  return '<!doctype html><html><head><title>EGY TURK</title></head><body><div id="root"></div></body></html>';
}

function getFallbackSitemap() {
  if (cachedFallbackSitemap) return cachedFallbackSitemap;
  const loaded = readFirstExisting([
    path.join(__dirname, '_fallback_sitemap.xml'),
    path.join(process.cwd(), 'public', 'sitemap.xml')
  ]);
  if (loaded) cachedFallbackSitemap = loaded;
  return cachedFallbackSitemap;
}

export default async function handler(req, res) {
  try {
    const rawHost = String(req.headers['x-forwarded-host'] || req.headers.host || 'localhost')
      .split(',')[0]
      .trim();
    const proto =
      String(req.headers['x-forwarded-proto'] || 'https')
        .split(',')[0]
        .trim() || 'https';
    const origin = `${proto}://${rawHost}`;

    const incomingUrl = new URL(req.url || '/', origin);
    const vpathRaw = incomingUrl.searchParams.get('__vpath');
    let targetPath = '/';
    if (vpathRaw !== null) {
      targetPath = vpathRaw.startsWith('/') ? vpathRaw : `/${vpathRaw}`;
    } else if (!incomingUrl.pathname.startsWith('/api/ssr')) {
      targetPath = incomingUrl.pathname || '/';
    }

    const cleanParams = new URLSearchParams(incomingUrl.search);
    cleanParams.delete('__vpath');
    cleanParams.delete('vpath');
    const qs = cleanParams.toString();
    const targetUrl = `${origin}${targetPath}${qs ? `?${qs}` : ''}`;

    const headers = new Headers();
    for (const [k, v] of Object.entries(req.headers || {})) {
      if (v === undefined) continue;
      if (Array.isArray(v)) {
        for (const item of v) headers.append(k, item);
      } else {
        headers.set(k, String(v));
      }
    }

    const method = (req.method || 'GET').toUpperCase();
    const webReq = new Request(targetUrl, {
      method: method === 'HEAD' ? 'GET' : method,
      headers
    });

    const env = {
      ASSETS: {
        async fetch(assetReq) {
          const assetUrl = new URL(typeof assetReq === 'string' ? assetReq : assetReq.url, origin);
          if (assetUrl.pathname === '/sitemap.xml') {
            const fallbackXml = getFallbackSitemap();
            if (fallbackXml) {
              return new Response(fallbackXml, {
                status: 200,
                headers: { 'content-type': 'application/xml; charset=utf-8' }
              });
            }
          }
          if (assetUrl.pathname === '/index.html' || !path.extname(assetUrl.pathname)) {
            return new Response(getShellHtml(), {
              status: 200,
              headers: { 'content-type': 'text/html; charset=utf-8' }
            });
          }
          return new Response('Not Found', {
            status: 404,
            headers: { 'content-type': 'text/plain; charset=utf-8' }
          });
        }
      }
    };

    const webRes = await worker.fetch(webReq, env);

    res.statusCode = webRes.status;
    webRes.headers.forEach((value, key) => {
      const lower = key.toLowerCase();
      if (lower === 'content-encoding' || lower === 'content-length') return;
      res.setHeader(key, value);
    });

    if (method === 'HEAD') {
      res.end();
      return;
    }

    const buf = Buffer.from(await webRes.arrayBuffer());
    res.end(buf);
  } catch (err) {
    console.error('Vercel SSR error:', err);
    res.statusCode = 200;
    res.setHeader('content-type', 'text/html; charset=utf-8');
    res.end(getShellHtml());
  }
}
