import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import os from 'node:os';
import path from 'node:path';
import QRCode from 'qrcode';

const VIDEOS = new Map();
let server = null;
let serverPort = 0;

function detectLanIp() {
  const ifaces = os.networkInterfaces();
  for (const list of Object.values(ifaces)) {
    for (const info of list || []) {
      if (info && info.family === 'IPv4' && !info.internal && !info.address.startsWith('127.')) {
        return info.address;
      }
    }
  }
  return '127.0.0.1';
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function handleRequest(req, res) {
  const reqPath = (req.url || '/').split('?')[0];

  const mPage = reqPath.match(/^\/p\/([A-Za-z0-9_-]+)$/);
  if (mPage) {
    const tok = mPage[1];
    const info = VIDEOS.get(tok);
    if (!info || !fs.existsSync(info.path)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Video not found');
      return;
    }
    const stat = fs.statSync(info.path);
    const sizeMb = (stat.size / (1024 * 1024)).toFixed(1);
    const title = escapeHtml(info.title || path.basename(info.path, '.mp4'));
    const filename = escapeHtml(path.basename(info.path));
    const html = `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title} · Trợ Lý Dựng Video</title>
<style>
  *{box-sizing:border-box;margin:0;padding:0}
  body{background:#0d0f12;color:#f1f5f9;font-family:'Segoe UI',system-ui,sans-serif;min-height:100vh;padding:18px 14px;display:flex;justify-content:center;align-items:flex-start}
  .wrap{width:100%;max-width:720px;background:#14171c;border:1px solid #262b36;border-radius:16px;padding:16px;display:flex;flex-direction:column;gap:14px}
  .brand{display:flex;align-items:center;gap:10px;font-size:13px;font-weight:700;color:#f97316;text-transform:uppercase;letter-spacing:.6px}
  .dot{width:8px;height:8px;border-radius:50%;background:#14b8a6}
  h1{font-size:19px;font-weight:800;line-height:1.3}
  video{width:100%;border-radius:12px;background:#000;max-height:62vh}
  .meta{font-size:12.5px;color:#94a3b8}
  .actions{display:flex;gap:10px;flex-wrap:wrap}
  .btn{flex:1;min-width:140px;min-height:46px;padding:10px 14px;border-radius:11px;border:1px solid #262b36;background:#1b1f27;color:#f8fafc;font-size:14px;font-weight:700;text-decoration:none;display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer}
  .btn-primary{background:#f97316;border-color:#f97316;color:#fff}
  .btn-teal{background:#14b8a6;border-color:#14b8a6;color:#fff}
</style>
</head>
<body>
<div class="wrap">
  <div class="brand"><span class="dot"></span> Trợ Lý Dựng Video · MP4</div>
  <h1>${title}</h1>
  <video controls playsinline preload="metadata" src="/v/${tok}.mp4"></video>
  <div class="meta">Định dạng MP4 HD · Dung lượng ${sizeMb} MB</div>
  <div class="actions">
    <a class="btn btn-primary" href="/d/${tok}.mp4" download="${filename}">Tải video về máy</a>
    <button class="btn btn-teal" id="share-btn">Chia sẻ</button>
  </div>
</div>
<script>
document.getElementById('share-btn').onclick = async () => {
  const url = location.href;
  if (navigator.share) {
    try { await navigator.share({ title: ${JSON.stringify(info.title || filename)}, url }); return; } catch {}
  }
  try { await navigator.clipboard.writeText(url); alert('Đã sao chép liên kết video!'); } catch { prompt('Sao chép liên kết:', url); }
};
</script>
</body>
</html>`;
    const body = Buffer.from(html, 'utf8');
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=utf-8',
      'Content-Length': body.length,
    });
    res.end(body);
    return;
  }

  const mVid = reqPath.match(/^\/(v|d)\/([A-Za-z0-9_-]+)\.mp4$/);
  if (mVid) {
    const [, mode, tok] = mVid;
    const info = VIDEOS.get(tok);
    if (!info || !fs.existsSync(info.path)) {
      res.writeHead(404);
      res.end('Video not found');
      return;
    }
    const stat = fs.statSync(info.path);
    const total = stat.size;
    let start = 0;
    let end = total - 1;
    let status = 200;

    const range = req.headers.range;
    if (range) {
      const m = range.match(/bytes=(\d*)-(\d*)/);
      if (m) {
        start = m[1] ? Number(m[1]) : 0;
        end = m[2] ? Math.min(Number(m[2]), total - 1) : total - 1;
        if (start > end || start >= total) {
          res.writeHead(416);
          res.end();
          return;
        }
        status = 206;
      }
    }

    const headers = {
      'Content-Type': 'video/mp4',
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
    };
    if (status === 206) {
      headers['Content-Range'] = `bytes ${start}-${end}/${total}`;
    }
    if (mode === 'd') {
      headers['Content-Disposition'] = `attachment; filename*=UTF-8''${encodeURIComponent(path.basename(info.path))}`;
    }
    res.writeHead(status, headers);
    fs.createReadStream(info.path, { start, end }).pipe(res);
    return;
  }

  res.writeHead(404);
  res.end('Not found');
}

async function ensureServer() {
  if (server && serverPort) return serverPort;
  server = http.createServer(handleRequest);
  await new Promise((resolve) => {
    server.listen(0, '0.0.0.0', () => {
      serverPort = server.address().port;
      resolve();
    });
  });
  server.unref();
  return serverPort;
}

export async function registerVideo(mp4Path, title = '') {
  const resolved = path.resolve(mp4Path);
  if (!fs.existsSync(resolved)) {
    throw new Error(`Không tìm thấy video: ${resolved}`);
  }
  const port = await ensureServer();
  let tok = null;
  for (const [k, v] of VIDEOS.entries()) {
    if (v.path === resolved) {
      tok = k;
      break;
    }
  }
  if (!tok) {
    tok = crypto.randomBytes(6).toString('base64url');
  }
  VIDEOS.set(tok, { path: resolved, title: title || path.basename(resolved, '.mp4') });

  const lanIp = detectLanIp();
  const shareUrl = `http://${lanIp}:${port}/p/${tok}`;
  const localUrl = `http://127.0.0.1:${port}/p/${tok}`;
  const downloadUrl = `http://${lanIp}:${port}/d/${tok}.mp4`;
  let qrSvg = '';
  try {
    qrSvg = await QRCode.toString(shareUrl, {
      type: 'svg',
      margin: 2,
      color: { dark: '#F8FAFC', light: '#14171C' },
    });
  } catch {
    qrSvg = '';
  }

  return {
    token: tok,
    shareUrl,
    localUrl,
    downloadUrl,
    qrSvg,
    filename: path.basename(resolved),
    sizeBytes: fs.statSync(resolved).size,
  };
}
