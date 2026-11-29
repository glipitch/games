import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { resolve, extname, sep } from 'node:path';
const root = resolve(import.meta.dirname, '../_site');
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.ico':'image/x-icon', '.png':'image/png', '.xml':'application/xml; charset=utf-8', '.ttf':'font/ttf', '.gz':'application/gzip', '.wasm':'application/wasm' };
http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    let pathname = decodeURIComponent(url.pathname);
    const assets = root;
    if (pathname.startsWith('/games/')) pathname = pathname.slice(6);
    const file = resolve(assets, '.' + pathname.replace(/\/$/, '/index.html'));
    if (!file.startsWith(assets + sep)) { res.writeHead(403).end(); return; }
    const body = await readFile(file);
    res.writeHead(200, { 'Content-Type': types[extname(file)] || 'application/octet-stream', 'Cache-Control': 'no-cache' }).end(body);
  } catch { res.writeHead(404).end('Not found'); }
}).listen(Number(process.env.PORT || 4173), '127.0.0.1', function () { console.log('Local: http://127.0.0.1:' + this.address().port + '/games/'); });
