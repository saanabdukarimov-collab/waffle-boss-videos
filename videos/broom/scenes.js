// A stadium by day and by night: the cleaner nobody watches is the one doing the laps.
import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, prog, move, ease, lerp, clamp, outBack, person, walk, stand, mix, caption, bubble, box, dot, rng, makeCanvas } = E;

const BEAT = 60 / 95.2, LANE = [1285, 1345, 1415, 1500], SIZE = [0.9, 0.97, 1.05, 1.15]; // back to front; he runs in the front lane
const HERO = { hat: '#7b6550', top: '#a08870', topShade: '#7d6957', pants: '#5b5464', patches: true, s: SIZE[3], y: LANE[3] };
const RIVALS = [{ hair: '#3a2f45', top: '#ff5d4d', topShade: '#c93f35', pants: '#7a2a30' }, { hair: '#e0a83f', top: '#3f8cff', topShade: '#2b63c0', pants: '#23407a' }, { hair: '#8a4a2f', top: '#35b98a', topShade: '#238463', pants: '#1f5a4a' }];
const COLS = ['#ffc53d', '#ff5d4d', '#3f8cff', '#35b98a', '#f4efe4', '#a68cff'];

// ---------- the stadium ----------
const wrap = (v, m) => ((v % m) + m) % m;
function stadium(g, scroll, t, { crowd = 1, cheer = 0 }) {
  const f = g.createLinearGradient(0, 0, 0, 900); f.addColorStop(0, '#4fb0ef'); f.addColorStop(1, '#d6f0ff'); g.fillStyle = f; g.fillRect(-200, -300, W + 400, 1300);
  const s1 = scroll * 0.3, s2 = scroll * 0.5; g.fillStyle = 'rgba(255,255,255,.85)'; for (let i = 0; i < 4; i++) { const x = wrap(i * 420 - scroll * 0.06, 1680) - 300, y = 470 + (i % 2) * 90; for (const [a, b, r] of [[0, 0, 44], [46, -20, 56], [104, 0, 42]]) dot(g, [x + a, y + b], r); }
  for (let i = -1; i < 4; i++) { const x = i * 640 - wrap(s1, 640) + 200; g.strokeStyle = INK; g.lineCap = 'round'; g.lineWidth = 26; g.beginPath(); g.moveTo(x, 900); g.lineTo(x, 560); g.stroke(); g.strokeStyle = '#9aa3bd'; g.lineWidth = 13; g.stroke(); box(g, x - 92, 480, 184, 104, 12, '#525a78', INK, 8); for (let k = 0; k < 8; k++) { g.fillStyle = '#fffbe6'; dot(g, [x - 66 + (k % 4) * 44, 508 + (k >> 2) * 46], 15); } }
  box(g, -260, 700, W + 520, 30, 2, '#eef1f8', INK, 8); g.fillStyle = '#41496b'; g.fillRect(-260, 730, W + 520, 440);
  for (let row = 0; row < 6; row++) { // seats and people
    const y = 778 + row * 62; g.fillStyle = row % 2 ? '#4b5479' : '#465074'; g.fillRect(-260, y + 12, W + 520, 40); const n0 = Math.floor(s2 / 58) - 5;
    for (let n = n0; n < n0 + 30; n++) { const x = n * 58 - s2 + (row % 2) * 29, r = rng(Math.abs(n * 7919 + row * 104729) + 5), a = (r(), r(), r()), b = r(), c = r(); g.fillStyle = '#39415f'; g.fillRect(x - 20, y + 2, 40, 34); if (a < 0.9 * crowd) { const up = cheer * (14 + 20 * b) * Math.abs(Math.sin(t * (7 + 3 * c) + b * 9)); g.fillStyle = COLS[Math.floor(b * 6)]; E.rr(g, x - 17, y - 4 - up, 34, 44, 12); g.fill(); g.fillStyle = '#fff'; dot(g, [x, y - 18 - up], 15); if (cheer > 0.4 && c < 0.5) { g.strokeStyle = '#fff'; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 14, y - up); g.lineTo(x - 24, y - 34 - up); g.moveTo(x + 14, y - up); g.lineTo(x + 24, y - 34 - up); g.stroke(); } } }
  }
  g.fillStyle = '#5dbb63'; g.fillRect(-260, 1160, W + 520, 80);
  for (let i = -1; i < 5; i++) { const x = i * 420 - wrap(scroll * 0.8, 420 * 6) + (i < 0 ? 0 : 0); for (const o of [0, 2520]) { const X = x + o; if (X < -640 || X > W + 260) continue; box(g, X, 1118, 396, 74, 6, COLS[(i + 6) % 6], INK, 7); g.fillStyle = 'rgba(255,255,255,.75)'; E.rr(g, X + 40, 1143, 316, 24, 12); g.fill(); } }
  const tr = g.createLinearGradient(0, 1225, 0, 1640); tr.addColorStop(0, '#c4573f'); tr.addColorStop(1, '#df6f4c'); g.fillStyle = tr; g.fillRect(-260, 1225, W + 520, 420); g.fillStyle = INK; g.fillRect(-260, 1221, W + 520, 7);
  g.fillStyle = '#fff5e8'; for (const y of [1236, 1300, 1364, 1438, 1528, 1632]) g.fillRect(-260, y, W + 520, 4 + (y - 1200) / 90);
  g.fillStyle = 'rgba(120,40,30,.35)'; const r = rng(4); for (let i = 0; i < 46; i++) { const y = 1245 + r() * 380, x = wrap(r() * 1700 - scroll, 1700) - 300; g.fillRect(x, y, 20 + (y - 1200) * 0.12, 4); }
  g.fillStyle = '#4fa957'; g.fillRect(-260, 1645, W + 520, 900); g.fillStyle = '#46994e'; for (let i = -1; i < 8; i++) { const x = i * 300 - wrap(scroll * 1.15, 300); g.beginPath(); g.moveTo(x, 1645); g.lineTo(x + 150, 1645); g.lineTo(x + 90, 2600); g.lineTo(x - 60, 2600); g.fill(); }
}
function line(g, x, color = '#fff') { g.fillStyle = color; g.beginPath(); g.moveTo(x + 26, 1228); g.lineTo(x + 44, 1228); g.lineTo(x - 10, 1642); g.lineTo(x - 40, 1642); g.fill(); }
function board(g, T, n) { g.save(); g.translate(0, 190); box(g, 300, 560, 480, 190, 18, '#0b0c18', INK, 11); E.glow(g, 540, 655, 330, 'rgba(255,180,60,.35)'); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffe3a0'; g.font = E.font(46); g.fillText(T.laps, 540, 602); g.fillStyle = '#ffc53d'; g.shadowColor = '#ff9d2e'; g.shadowBlur = 26; g.font = E.font(104); g.fillText(n.toLocaleString('en-US'), 540, 690); g.restore(); }

// ---------- broom, medal, podium ----------
function broom(g, a, x, y, wear = 0, dir = 1) { // from the hands to the floor in front of him
  g.lineCap = 'round'; for (const [w, c] of [[19, INK], [10, '#d9a566']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(a[0] - 34 * dir, a[1] - 42); g.lineTo(x, y - 50); g.stroke(); }
  const h = lerp(46, 15, wear); g.save(); g.translate(x, y - h); g.fillStyle = '#e9c46a'; g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.beginPath(); g.moveTo(-50, -8); g.lineTo(50, -8); g.lineTo(62 + 6 * dir, h); g.lineTo(-62 + 6 * dir, h); g.closePath(); g.fill(); g.stroke(); g.lineWidth = 4; for (let i = -2; i < 3; i++) { g.beginPath(); g.moveTo(i * 20, 2); g.lineTo(i * 25, h - 5); g.stroke(); } box(g, -56, -26, 112, 24, 6, '#b8443a', INK, 7); g.restore();
}
function flatBroom(g, x, y) { g.save(); g.translate(x, y); g.rotate(-0.04); g.lineCap = 'round'; for (const [w, c] of [[19, INK], [10, '#d9a566']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(-150, 0); g.lineTo(70, 0); g.stroke(); } box(g, 66, -46, 24, 92, 6, '#b8443a', INK, 7); box(g, 90, -48, 18, 96, 4, '#e9c46a', INK, 6); g.restore(); }
function medal(g, h, s, c, t = 0) { const x = h.head[0] + Math.sin(t * 5) * 4, y = h.head[1] + 118 * s; g.strokeStyle = INK; g.lineWidth = 15 * s; g.lineJoin = 'round'; for (const [w, k] of [[17 * s, INK], [9 * s, '#e23b4e']]) { g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.moveTo(h.head[0] - 17 * s, h.head[1] + 50 * s); g.lineTo(x, y - 10); g.lineTo(h.head[0] + 17 * s, h.head[1] + 50 * s); g.stroke(); } g.fillStyle = INK; dot(g, [x, y], 26 * s); g.fillStyle = c; dot(g, [x, y], 19 * s); g.fillStyle = 'rgba(255,255,255,.6)'; dot(g, [x - 5 * s, y - 6 * s], 6 * s); }
const PLACE = [[540, 200, '#ffc53d', '1'], [315, 140, '#d5dbe8', '2'], [765, 105, '#d98a4e', '3']], PY = 1330;
function podium(g) { for (const [x, h, c, n] of [PLACE[1], PLACE[2], PLACE[0]]) { box(g, x - 112, PY - h, 224, h, 8, '#f3f0ea', INK, 9); g.fillStyle = c; g.fillRect(x - 107, PY - h + 5, 214, 24); g.fillStyle = '#3b3f58'; g.font = E.font(84); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(n, x, PY - h / 2 + 18); } }
const joy = (t, o) => { const k = Math.abs(Math.sin(t * 5 + o)); return { up: k * 26, pose: mix(stand(t), { legs: [[0.25, 0.1], [-0.25, -0.3]], arms: [[2.6, 2.9], [-2.5, -2.8]], lean: 0, head: -0.08 }, 0.75 + 0.25 * k) }; };

const PUSH = [[0.95, 1.3], [0.7, 1.05]];
function sweeping(g, x, t, o = {}) { // slow sweeps on the spot
  const q = Math.sin(t * Math.PI / BEAT), dir = o.dir || 1, p = stand(t); p.arms = [[0.8 + 0.28 * q, 1.15 + 0.2 * q], [0.55 + 0.28 * q, 0.95 + 0.2 * q]]; p.lean = 0.22 + 0.08 * q; p.head = o.head ?? 0.22; p.legs = [[0.32, 0.12], [-0.26, -0.42]];
  const s = o.s || HERO.s, y = o.y || HERO.y, h = person(g, { ...HERO, ...o, x, pose: p }); g.save(); g.translate(x + (150 + 46 * q) * dir * s, y + 6); g.scale(s * 0.9, s * 0.9); g.translate(-(x + (150 + 46 * q) * dir * s), -(y + 6)); broom(g, h.hand, x + (150 + 46 * q) * dir * s, y + 6, o.wear || 0, dir); g.restore();
  for (let i = 0; i < 6; i++) { const k = wrap(t / BEAT / 2 + 0.1 * i, 1); if (k < 0.45) { g.fillStyle = COLS[i % 6]; g.save(); g.translate(x + (200 + k * 260 + i * 9) * dir * s, y - 10 - Math.sin(k * 7) * (30 + i * 12)); g.rotate(k * 12 + i); g.fillRect(-9, -6, 18, 12); g.restore(); } }
  return h;
}
function litter(g, a, seed = 3) { const r = rng(seed); g.globalAlpha = a; for (let i = 0; i < 90; i++) { const x = r() * 1200 - 60, y = 1345 + r() * 290; g.save(); g.translate(x, y); g.rotate(r() * 6); g.fillStyle = COLS[i % 6]; g.fillRect(-10, -5, 20, 10); g.restore(); } g.globalAlpha = 1; }

// ---------- scenes: each draws the world, returns text to put on top ----------
const pt = (cam, p) => [W / 2 + (p[0] - W / 2 - cam.x) * cam.z, GROUND - 200 + (p[1] - (GROUND - 200) - cam.y) * cam.z];
function medals(g, t, T) {
  const cam = { x: 0, y: -30, z: lerp(1.0, 1.08, ease(prog(t, 0, 3.6))) };
  E.layer(g, cam, 1, q => { stadium(q, 0, t, { cheer: 1 }); podium(q); PLACE.forEach(([x, h, c], i) => { const j = joy(t, i * 2), p = person(q, { ...RIVALS[i], x, y: PY - h - j.up, s: 0.86, dir: i === 2 ? -1 : 1, pose: j.pose }); medal(q, p, 0.86, c, t); }); litter(q, 1); sweeping(q, 285, t + 0.2); });
  E.confetti(g, t + 3, 0); E.confetti(g, t + 1.2, 0); return { vignette: 0.35, over: () => caption(g, [{ text: T.hook1, size: 112, gap: 14 }, { text: T.hook2, size: 126, color: '#ffc53d' }], t, 0, 3.55, 290) };
}

let mapC;
const N0 = 3.6, N1 = 13.3, dist = u => 170 * u + 38 * u * u; // px scrolled after u seconds: a walk that turns into a run
function nights(g, t, T) {
  const u = t - 0, k = u / (N1 - N0), x = dist(u), v = 170 + 76 * u, night = Math.min(1000, Math.max(1, Math.round(Math.pow(1000, Math.min(1, k * 1.06))))), run = ease(prog(k, 0.15, 0.75));
  const cam = { x: 20, y: lerp(-20, 30, k), z: lerp(1.02, 1.16, ease(k)) }; let h; const ph = x * Math.PI / 195;
  E.layer(g, cam, 1, q => {
    stadium(q, x, t, { crowd: 0 }); const p = walk(ph, lerp(0.62, 1.3, run)); p.arms = PUSH.map(a => [a[0] + 0.05 * Math.sin(ph), a[1]]); p.lean = lerp(0.18, 0.36, run); p.head = 0.05;
    for (let i = 0; i < 9; i++) { const m = wrap(t * 2.1 + i / 9, 1); q.fillStyle = `rgba(255,230,205,${0.55 * (1 - m) * (0.4 + run)})`; dot(q, [620 - m * (160 + v * 0.45), HERO.y - m * 46 + (i % 3) * 7], 9 + m * 26); }
    h = person(q, { ...HERO, x: 430, y: HERO.y - Math.abs(Math.sin(ph)) * 15 * run, pose: p }); broom(q, h.hand, 655, HERO.y + 6 + Math.sin(ph * 2) * 2, k);
    for (let i = 0; i < 4 && run > 0.5; i++) { const m = wrap(t * 2.6 + i / 4, 1); q.fillStyle = `rgba(200,230,255,${0.9 * (1 - m)})`; dot(q, [h.head[0] - 40 - m * 90, h.head[1] - 16 + i * 10 + m * 20], 6); }
  });
  const wet = prog(k, 0.36, 0.44) * (1 - prog(k, 0.66, 0.74)); mapC ||= makeCanvas(W, H); const m = mapC.getContext('2d'), on = prog(t, 0, 0.12);
  m.globalCompositeOperation = 'source-over'; const a = m.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#26306c'); a.addColorStop(0.62, '#4a579c'); a.addColorStop(1, '#2c3670'); m.fillStyle = a; m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'lighter';
  E.layer(m, cam, 1, q => { E.glow(q, 520, 1370, 520, 'rgba(255,226,170,1)', 1); E.glow(q, 540, 845, 330, 'rgba(255,214,140,1)', 0.6); }); g.globalCompositeOperation = 'multiply'; g.drawImage(mapC, 0, 0); g.globalCompositeOperation = 'source-over'; E.layer(g, cam, 1, q => board(q, T, night * 10));
  g.save(); g.globalCompositeOperation = 'lighter'; const b = g.createLinearGradient(900, 420, 480, 1500); b.addColorStop(0, 'rgba(255,240,200,.42)'); b.addColorStop(1, 'rgba(255,230,170,.05)'); g.fillStyle = b; g.beginPath(); g.moveTo(930, 380); g.lineTo(1010, 420); g.lineTo(880, 1560); g.lineTo(130, 1560); g.fill(); g.restore(); E.glow(g, 970, 400, 190, 'rgba(255,244,210,.95)');
  const s = rng(6); g.fillStyle = '#fff'; for (let i = 0; i < 60; i++) { g.globalAlpha = 0.2 + 0.5 * Math.abs(Math.sin(t + i)); dot(g, [s() * W, s() * 520], 1 + s() * 2); } g.globalAlpha = 1;
  if (wet > 0) { g.globalAlpha = wet; E.rain(g, t, 190, 0.18); g.globalAlpha = 1; }
  if (v > 500) streaks(g, t, prog(v, 500, 900) * 0.45);
  if (on < 1) { g.fillStyle = `rgba(6,8,30,${1 - on})`; g.fillRect(0, 0, W, H); }
  return { vignette: 0.6, over: () => caption(g, [{ text: `${T.night} ${night.toLocaleString('en-US')}`, size: 150, gap: 8 }, { text: T.alone, size: 78, color: '#ffc53d' }], t, 0.05, N1 - N0 - 0.02, 290) };
}
function streaks(g, t, a) { const r = rng(2); g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 26; i++) { const y = 700 + r() * 1000, sp = 2200 + r() * 1600, x = W + 300 - (r() * 1700 + t * sp) % 1700; g.globalAlpha = a * (0.25 + 0.6 * r()); g.lineWidth = 3 + r() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 130 + r() * 160, y); g.stroke(); } g.globalAlpha = 1; }

const SET = { legs: [[1.15, -0.55], [0.15, -1.35]], arms: [[-0.25, 0.1], [-0.1, 0.2]], lean: 1.12, head: -0.25 };
function start(g, t, T) {
  const cam = { x: move(t, 0.9, 2.2, 0, 20), y: move(t, 0.9, 2.2, -20, 40), z: lerp(1.02, 1.16, ease(prog(t, 0.9, 2.2))) }; let h;
  E.layer(g, cam, 1, q => {
    stadium(q, 0, t, { cheer: 0.15 }); [[1236, 1300, 905], [1300, 1364, 795], [1364, 1438, 685], [1438, 1632, 560]].forEach(([a, b, x]) => { q.fillStyle = '#fff'; q.beginPath(); q.moveTo(x + 8, a); q.lineTo(x + 24, a); q.lineTo(x + 24 - (b - a) * 0.15, b); q.lineTo(x + 6 - (b - a) * 0.15, b); q.fill(); }); for (const i of [0, 1, 2]) { const k = ease(prog(t, 1.9 + i * 0.05, 2.2)), y = LANE[i]; box(q, 530 + (2 - i) * 110, y - 22, 44, 24, 4, '#f4efe4', INK, 6); person(q, { ...RIVALS[i], x: 600 + (2 - i) * 110, y, s: SIZE[i], pose: mix({ ...stand(t + i), arms: [[0.2 + 0.3 * Math.sin(t * 6 + i), 0.5], [-0.3, 0]] }, SET, k) }); }
    const x = move(t, 0, 0.95, -160, 330), down = ease(prog(t, 1.7, 1.95)), k = ease(prog(t, 2.0, 2.3)), w = walk(x / 60, 0.8); w.arms = PUSH; let p = mix(w, { ...stand(t), arms: PUSH }, prog(t, 0.85, 1)); p = mix(p, { ...stand(t) }, down);
    if (down > 0.6) flatBroom(q, x - 40, HERO.y + 58); h = person(q, { ...HERO, x: lerp(x, 450, k), pose: mix(p, SET, k) }); if (down <= 0.6) broom(q, h.hand, x + 215, HERO.y + 6, 1);
  });
  return { vignette: 0.45, over: () => { caption(g, [{ text: T.lane1, size: 104, gap: 10 }, { text: T.lane2, size: 116, color: '#ffc53d' }], t, 0.02, 2.66, 290); const p = pt(cam, h.head); bubble(g, T.ask, t, 1.05, 1.98, 430, p[1] - 300, [p[0], p[1] - 95], { size: 88 }); } };
}

const RACE = 5.2, FIN = 4.15;
function race(g, t, T) {
  const v = 1050, x = v * (t < FIN + 0.2 ? t : FIN + 0.2 + (1 - Math.exp(-(t - FIN - 0.2) * 1.6)) / 1.6) * 1, cam = { x: 0, y: lerp(10, 50, prog(t, 0, 3)), z: lerp(1.08, 1.0, ease(prog(t, 0, 1))) + 0.14 * ease(prog(t, 3, FIN)) }; const jolt = 14 * Math.exp(-t * 6); cam.x = Math.sin(t * 70) * jolt;
  const passed = [1.5, 2.35, 3.2], hx = lerp(150, 720, ease(prog(t, 0.6, FIN))), spd = clamp(1 - Math.max(0, t - FIN - 0.2) * 0.75, 0.25, 1);
  const px = [0, 1, 2].map(i => { const j = 2 - i, at = lerp(150, 720, ease(prog(passed[j], 0.6, FIN))); return at + (passed[j] - t) * (t < passed[j] ? 125 : 170); });
  E.layer(g, cam, 1, q => {
    stadium(q, x, t, { cheer: 0.35 + 0.65 * prog(t, 1.5, 3.2) }); const fx = 720 + 90 + (FIN - t) * v; if (fx < W + 400 && fx > -400) { line(q, fx); if (t < FIN) { q.lineCap = 'round'; for (const [w, c] of [[17, INK], [9, '#fff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(fx + 30, 1120); q.lineTo(fx - 30, 1330); q.stroke(); } } for (const y of [1230, 1630]) { const X = fx + (y < 1300 ? 34 : -30); box(q, X - 11, y - 330, 22, 330, 4, '#e23b4e', INK, 7); } }
    for (const i of [0, 1, 2]) { const ph = x * Math.PI / 200 + i * 1.7, p = walk(ph, 1.3); p.lean = 0.24; person(q, { ...RIVALS[i], x: px[i], y: LANE[i] - Math.abs(Math.sin(ph)) * 16, s: SIZE[i], pose: p }); }
    const ph = x * Math.PI / 215, p = walk(ph, 1.42 * lerp(0.7, 1, spd)); p.lean = 0.3 * spd; if (t > FIN) p.arms = p.arms.map((a, i) => { const k = ease(prog(t, FIN, FIN + 0.2)); return [lerp(a[0], i ? -2.5 : 2.6, k), lerp(a[1], i ? -2.8 : 2.9, k)]; });
    for (let i = 0; i < 8; i++) { const m = wrap(t * 2.8 + i / 8, 1); q.fillStyle = `rgba(255,224,200,${0.6 * (1 - m) * spd})`; dot(q, [hx - 40 - m * 330, HERO.y - m * 40 + (i % 3) * 7], 9 + m * 28); }
    const h = person(q, { ...HERO, x: hx, y: HERO.y - Math.abs(Math.sin(ph)) * 20, pose: p }); if (t >= FIN) { q.lineCap = 'round'; for (const [w, c] of [[17, INK], [9, '#fff']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(h.head[0] - 190, h.head[1] + 70 + 26 * Math.sin(t * 19)); q.quadraticCurveTo(h.head[0] - 70, h.head[1] + 150, h.head[0] + 16, h.head[1] + 118); q.quadraticCurveTo(h.head[0] - 60, h.head[1] + 170, h.head[0] - 170, h.head[1] + 180 + 22 * Math.cos(t * 17)); q.stroke(); } }
  });
  streaks(g, t, 0.75 * spd); E.confetti(g, t, FIN); if (t < 0.3) { g.fillStyle = `rgba(255,240,205,${0.9 * (1 - t / 0.3) ** 2})`; g.fillRect(0, 0, W, H); }
  return { vignette: 0.35, over: () => caption(g, [{ text: T.saw1, size: 122, gap: 14 }, { text: T.saw2, size: 176, color: '#ffc53d' }], t, BEAT, RACE - 0.05, 280) };
}

function champion(g, t, T) {
  const cam = { x: 0, y: -30, z: lerp(1.1, 1.0, ease(prog(t, 1, 3))) };
  E.layer(g, cam, 1, q => {
    stadium(q, 0, t, { cheer: 1 }); podium(q); litter(q, prog(t, 0.2, 1.4)); const go = 1.55, down = ease(prog(t, go, go + 0.45)), got = t > 2.75, sw = t - 2.75, help = i => ease(prog(t, 3.5 + i * 0.35, 4.0 + i * 0.35));
    [0, 1, 2].forEach(i => { if (i === 0) return; const [px, ph, c] = PLACE[i], j = joy(t, i * 2), k = help(i), y = PY - ph; if (k === 0) { const look = prog(t, 2.6, 2.9), p = person(q, { ...RIVALS[i], x: px, y: y - j.up * (1 - look), s: 0.86, dir: i === 2 ? -1 : 1, pose: mix(j.pose, { ...stand(t), head: 0.3 }, look) }); medal(q, p, 0.86, c, t); } });
    if (t < go) { const j = joy(t, 1), p = person(q, { ...HERO, x: 540, y: PY - 200 - j.up, s: 0.9, pose: j.pose }); medal(q, p, 0.9, '#ffc53d', t); }
    [1, 2].forEach(i => { const k = help(i); if (k > 0) { const [px, ph] = PLACE[i], tx = [0, 610, 890][i], ty = [0, 1395, 1440][i], x = lerp(px, tx, k), y = lerp(PY - ph, ty, k) - Math.sin(Math.PI * k) * 90; if (k < 1) person(q, { ...RIVALS[i], hat: undefined, patches: false, x, y, s: lerp(0.86, 1, k), pose: walk(k * 5, 0.8) }); else sweeping(q, tx, t + i * BEAT, { ...RIVALS[i], hat: undefined, patches: false, y: ty, s: 1, dir: i === 2 ? -1 : 1 }); } });
    if (!got) flatBroom(q, 330, HERO.y + 50);
    if (t >= go && !got) { const w = ease(prog(t, go + 0.45, go + 1.0)), x = lerp(lerp(540, 470, down), 285, w), y = lerp(PY - 200, HERO.y, down) - Math.sin(Math.PI * down) * 120, bend = Math.sin(Math.PI * prog(t, go + 0.95, 2.78)); const p = mix(down < 1 ? { legs: [[0.9, 0.2], [-0.4, -1]], arms: [[1.8, 2.2], [-1.6, -2]], lean: 0.1, head: 0 } : w < 1 ? walk(x / 45, 0.8) : stand(t), { ...stand(t), legs: [[0.7, -0.5], [0.1, -0.9]], arms: [[0.3, 0.4], [0.1, 0.2]], lean: 0.95, head: 0.1 }, bend); medal(q, person(q, { ...HERO, x, y, s: lerp(0.9, HERO.s, down), dir: down < 1 || w >= 1 ? 1 : -1, pose: p }), 1.05, '#ffc53d', t); }
    if (got) medal(q, sweeping(q, 285, t + 0.2, { wear: 0.9 }), HERO.s, '#ffc53d', t);
  });
  E.confetti(g, t + 1, 0); E.confetti(g, t, 0.6); if (t > 2) { E.confetti(g, t - 2, 0); E.confetti(g, t - 3.6, 0); }
  return { vignette: 0.35, over: () => caption(g, [{ text: T.end1, size: 122, gap: 12 }, { text: T.end2, size: 134, color: '#ffc53d' }], t, 2.85, 99, 290) };
}

export const SCENES = [[0, medals], [N0, nights], [N1, start], [16, race], [16 + RACE, champion]];
export function draw(g, frame, story) {
  const t = frame / story.fps; let i = SCENES.length - 1; while (SCENES[i][0] > t + 1e-6) i--;
  const [t0, scene] = SCENES[i], u = t - t0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const look = scene(g, u, story.text); if ((i === 2 || i === 4) && u < 0.2) { g.fillStyle = `rgba(255,250,235,${0.8 * (1 - u / 0.2)})`; g.fillRect(0, 0, W, H); }
  E.finish(g, frame, { ...look, handle: story.handle }); look.over();
}
