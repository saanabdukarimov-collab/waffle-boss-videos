// node brand/render.mjs   Renders the banner and every profile picture to out/
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), out = path.join(root, 'out'); fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await chromium.launch(), p = await browser.newPage();
p.on('pageerror', e => { console.error(e); process.exit(1); });
await p.goto(`http://127.0.0.1:${server.address().port}/brand/brand.html`); await p.waitForFunction('window.ready');
const jobs = [['youtube-banner', 'banner'], ...(await p.evaluate('backdrops')).map(b => [`youtube-profile-${b}`, 'avatar', b])];
for (const [name, fn, arg] of jobs) {
  const data = await p.evaluate(([k, a]) => art[k](a).toDataURL('image/png').split(',')[1], [fn, arg]);
  fs.writeFileSync(path.join(out, `${name}.png`), Buffer.from(data, 'base64')); console.log(`out/${name}.png`);
}
await browser.close(); server.close();
