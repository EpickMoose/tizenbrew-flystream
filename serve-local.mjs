import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT || 8081);

const MIME = {
  '.json': 'application/json; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.html': 'text/html; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.txt': 'text/plain; charset=utf-8'
};

function getLocalIp() {
  const ifaces = os.networkInterfaces();
  let fallback = '127.0.0.1';
  for (const name of Object.keys(ifaces)) {
    for (const addr of ifaces[name] || []) {
      if (addr.family === 'IPv4' && !addr.internal) {
        if (addr.address.startsWith('10.0.0.')) return addr.address;
        fallback = addr.address;
      }
    }
  }
  return fallback;
}

const server = http.createServer((req, res) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, HEAD, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', '*');
  res.setHeader('Cache-Control', 'no-store');

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  const reqUrl = new URL(req.url || '/', `http://localhost:${PORT}`);
  let relPath = decodeURIComponent(reqUrl.pathname).replace(/^\/+/, '');
  if (!relPath) relPath = 'package.json';

  const filePath = path.normalize(path.join(__dirname, relPath));
  if (!filePath.startsWith(__dirname)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Forbidden');
    return;
  }

  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
    console.log(`[404] ${req.method} ${reqUrl.pathname}`);
    return;
  }

  const ext = path.extname(filePath).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  if (req.method === 'HEAD') {
    res.end();
  } else {
    fs.createReadStream(filePath).pipe(res);
  }
  console.log(`[200] ${req.method} ${reqUrl.pathname}`);
});

server.listen(PORT, '0.0.0.0', () => {
  const ip = getLocalIp();
  console.log('=====================================================');
  console.log(' FlyStream TV - TizenBrew Local Module Server');
  console.log(` Listening : http://0.0.0.0:${PORT}`);
  console.log(` TV URL    : http://${ip}:${PORT}`);
  console.log(` Manifest  : http://${ip}:${PORT}/package.json`);
  console.log(` UserScript: http://${ip}:${PORT}/dist/userScript.js`);
  console.log('=====================================================');
});
