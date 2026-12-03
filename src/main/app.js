import http from 'node:http';
import { readFile } from 'node:fs/promises';

const BASE = '/api/v1/pengajuan-beasiswa';

const STATIC_FILES = new Map([
  ['/', { url: new URL('../../public/index.html', import.meta.url), type: 'text/html; charset=utf-8' }],
  ['/styles.css', { url: new URL('../../public/styles.css', import.meta.url), type: 'text/css; charset=utf-8' }],
  ['/client.js', { url: new URL('../../public/client.js', import.meta.url), type: 'text/javascript; charset=utf-8' }],
]);

function sendJson(res, code, body) {
  const payload = JSON.stringify(body);
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(payload);
}

function readJson(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) reject(new Error('PAYLOAD_TOO_LARGE'));
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });
    req.on('error', reject);
  });
}

/** Membuat HTTP server (controller). Logika bisnis ada di service. */
export function createApp(service) {
  return http.createServer(async (req, res) => {
    const { pathname } = new URL(req.url, 'http://localhost');

    try {
      const staticAsset = req.method === 'GET' ? STATIC_FILES.get(pathname) : null;
      if (staticAsset) {
        const content = await readFile(staticAsset.url);
        res.writeHead(200, { 'Content-Type': staticAsset.type, 'Cache-Control': 'no-cache' });
        return res.end(content);
      }

      if (req.method === 'GET' && pathname === `${BASE}/form`) {
        return sendJson(res, 200, service.getForm());
      }

      if (req.method === 'POST' && pathname === BASE) {
        const body = await readJson(req);
        const result = service.submit(body);
        if (result.status === 'OK') return sendJson(res, 201, result.pengajuan);
        if (result.status === 'DUPLICATE') {
          return sendJson(res, 409, { message: 'Pengajuan duplikat', errors: result.errors });
        }
        return sendJson(res, 422, { message: 'Validasi gagal', errors: result.errors });
      }

      const match = pathname.match(new RegExp(`^${BASE}/([^/]+)$`));
      if (req.method === 'GET' && match && match[1] !== 'form') {
        const found = service.getById(match[1]);
        return found
          ? sendJson(res, 200, found)
          : sendJson(res, 404, { message: 'Pengajuan tidak ditemukan' });
      }

      return sendJson(res, 404, { message: 'Endpoint tidak ditemukan' });
    } catch (err) {
      if (err.message === 'INVALID_JSON') return sendJson(res, 400, { message: 'Body bukan JSON valid' });
      if (err.message === 'PAYLOAD_TOO_LARGE') return sendJson(res, 413, { message: 'Payload terlalu besar' });
      // Pesan aman: detail error tidak dibocorkan ke klien.
      console.error(JSON.stringify({ level: 'error', msg: err.message }));
      return sendJson(res, 500, { message: 'Terjadi kesalahan pada server' });
    }
  });
}
