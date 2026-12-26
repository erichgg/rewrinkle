// A small file server for tests. It puts a folder at the same kind of address GitHub does.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const KINDS = { html: 'text/html; charset=utf-8', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', txt: 'text/plain', png: 'image/png', jpg: 'image/jpeg', ico: 'image/x-icon', svg: 'image/svg+xml', woff2: 'font/woff2' };
export const serve = (folder, port, base = '/') => new Promise(ready => {
  const server = http.createServer((ask, answer) => {
    let at = decodeURIComponent(ask.url.split('?')[0]);
    if (!at.startsWith(base)) at = null; else at = path.join(path.resolve(folder), at.slice(base.length), at.endsWith('/') ? 'index.html' : '');
    if (!at?.startsWith(path.resolve(folder)) || !fs.existsSync(at) || fs.statSync(at).isDirectory()) { answer.writeHead(404); return answer.end(); }
    answer.writeHead(200, { 'Content-Type': KINDS[path.extname(at).slice(1)] || 'application/octet-stream' }); fs.createReadStream(at).pipe(answer);
  });
  server.listen(port, '127.0.0.1', () => ready({ kill: () => { server.closeAllConnections(); server.close(); } }));
});
