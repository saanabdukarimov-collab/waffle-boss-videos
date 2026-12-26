// node src/render.mjs <video> [--stills 1,2.5,...]   Renders videos/<video> to out/<video>.mp4
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
import { spawn, execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url'; import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), [name, flag, list] = process.argv.slice(2);
const out = path.join(root, 'out'); fs.mkdirSync(out, { recursive: true });
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json', '.woff2': 'font/woff2' };
const server = http.createServer((q, r) => {
  const f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
  if (!f.startsWith(root + path.sep) || !fs.existsSync(f) || !fs.statSync(f).isFile()) return r.writeHead(404).end();
  r.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r);
}).listen(0, '127.0.0.1');
await new Promise(r => server.once('listening', r));
const browser = await chromium.launch();
const open = async () => {
  const p = await browser.newPage(); p.on('pageerror', e => { console.error(e); process.exit(1); });
  await p.goto(`http://127.0.0.1:${server.address().port}/src/stage.html?video=${name}`); await p.waitForFunction('window.ready'); return p;
};
const first = await open(), { fps, duration } = await first.evaluate('story');
if (flag === '--stills') {
  for (const t of list.split(',')) fs.writeFileSync(path.join(out, `${name}-${Number(t).toFixed(2).padStart(5, '0')}.jpg`), Buffer.from(await first.evaluate(f => shot(f), Math.round(t * fps)), 'base64'));
} else {
  const total = fps * duration, wav = path.join(out, `${name}.wav`), n = 4;
  execFileSync('python3', [path.join(root, 'videos', name, 'sound.py'), wav], { stdio: 'inherit' });
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'mjpeg', '-framerate', fps, '-i', '-', '-i', wav,
    '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-t', duration, path.join(out, `${name}.mp4`)], { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise(r => ff.on('close', r)), pages = [first, ...await Promise.all(Array.from({ length: n - 1 }, open))];
  for (let f = 0; f < total; f += n) {
    const shots = await Promise.all(pages.map((p, i) => f + i < total ? p.evaluate(k => shot(k), f + i) : null));
    for (const s of shots) if (s && !ff.stdin.write(Buffer.from(s, 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
  }
  ff.stdin.end(); if (await done) process.exit(1); console.log(`out/${name}.mp4`);
}
await browser.close(); server.close();
