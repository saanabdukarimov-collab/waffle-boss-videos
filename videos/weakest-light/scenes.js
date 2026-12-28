// One continuous night shot: three people crank three generators; only one light is going anywhere.
import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, prog, move, ease, lerp, clamp, outBack, person, walk, stand, mix, caption, bubble, box, dot, rng, makeCanvas } = E;

const BEAT = 60 / 95.2, FLOOR = GROUND + 20, CX = [190, 540, 890], S = 0.96;
const HUE = [[255, 104, 84], [255, 196, 92], [168, 140, 255]], AMBER = HUE[1];
const rgba = (c, a) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, blend = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const LOOK = [
  { hat: '#ff5d4d', top: '#ff5d4d', topShade: '#c93f35', pants: '#8a2f35' },
  { hat: '#7b6550', top: '#a08870', topShade: '#7d6957', pants: '#5b5464', patches: true },
  { hat: '#4a3fb0', top: '#6d5cf0', topShade: '#4a3fb0', pants: '#34305c' },
];
// Story beats, in seconds
const QUIT = 3.4, BURST = 13.8, DROP = 16, PLUG_R = 22.5, PLUG_L = 23.3, TOGETHER = 24.3;

const along = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], prog(t, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };
const DAY = t => Math.floor(along(t, [[0, 1], [2.4, 1], [3.4, 3], [5, 6], [9, 120], [13.6, 200], [14.3, 201], [15.8, 365], [21, 365], [21.4, 366], [28, 372]]));
const steady = 2 * Math.PI / BEAT / 1.0;
const SPEED = [
  t => t < TOGETHER ? 24 * (1 - prog(t, 2.6, QUIT + 0.3)) : steady,
  t => t > 21 && t < TOGETHER ? 0 : steady,
  t => t < BURST ? 13 + 20 * prog(t, 3, 13) : t < TOGETHER ? 0 : steady,
];
const phase = (i, t) => { let p = 0; const d = 1 / 60; for (let u = 0; u < t; u += d) p += SPEED[i](u) * d; return p; };
const flick = (t, n) => 0.94 + 0.06 * Math.sin(t * 31 + n) * Math.sin(t * 17.3 + n * 2);
const LIGHT = [
  t => t < TOGETHER - 0.8 ? 1.05 * (1 - prog(t, 2.8, QUIT + 0.4)) * flick(t, 1) : 0.62 * outBack(prog(t, PLUG_L + 0.2, PLUG_L + 0.6)),
  t => (0.36 + 0.5 * ease(prog(t, DROP, DROP + 0.4)) - 0.2 * ease(prog(t, 21, 22))) * flick(t, 2),
  t => t < BURST ? lerp(0.95, 1.75, prog(t, 3, 13.5)) * (t > 11.5 ? 0.8 + 0.3 * Math.abs(Math.sin(t * 23)) : flick(t, 3)) : 0.62 * outBack(prog(t, PLUG_R, PLUG_R + 0.4)),
];
const WATTS = [t => t < 20 ? Math.round(900 * (1 - prog(t, 2.8, QUIT + 0.4))) : t > PLUG_L + 0.3 ? 12 : 0, () => 12, t => t < BURST ? Math.min(9999, Math.round(1000 + 8999 * prog(t, 3, 13.2) ** 1.4)) : t > PLUG_R ? 12 : 0];

// ---------- the city on the hill behind them ----------
const CX0 = -1300, CY0 = -2700, CW = 3700, CH = 4100, Q = 0.5, ROWS = 7;
let city;
function buildCity() {
  const r = rng(12); city = [];
  for (let i = ROWS - 1; i >= 0; i--) {
    const dark = makeCanvas(CW * Q, CH * Q), lit = makeCanvas(CW * Q, CH * Q), a = dark.getContext('2d'), b = lit.getContext('2d');
    for (const g of [a, b]) { g.scale(Q, Q); g.translate(-CX0, -CY0); }
    const base = 1330 - i * 330, far = i / (ROWS - 1), body = `rgb(${lerp(15, 38, far)},${lerp(18, 44, far)},${lerp(42, 84, far)})`;
    a.fillStyle = body; a.fillRect(CX0, base - 40, CW, 420);
    for (let x = CX0 - 40; x < CX0 + CW;) {
      const w = 120 + r() * 130, h = 230 + r() * 330 + (r() < 0.14 ? 220 : 0), y = base - h; a.fillStyle = body; a.fillRect(x, y, w, h + 60);
      a.fillStyle = 'rgba(160,180,255,.09)'; a.fillRect(x, y, w, 6); a.fillRect(x, y, 5, h); if (r() < 0.4) { a.fillStyle = body; a.fillRect(x + w * 0.3, y - 50, 8, 52); a.fillRect(x + w * 0.55, y - 26, 44, 28); }
      for (let wy = y + 26; wy < base - 20; wy += 46) for (let wx = x + 18; wx < x + w - 26; wx += 38) {
        a.fillStyle = 'rgba(4,6,24,.55)'; a.fillRect(wx, wy, 20, 27);
        if (r() < 0.74) { b.fillStyle = 'rgba(255,170,60,.22)'; b.fillRect(wx - 7, wy - 7, 34, 41); b.fillStyle = r() < 0.2 ? '#fff0c8' : r() < 0.5 ? '#ffd27a' : '#ffbf5c'; b.fillRect(wx, wy, 20, 27); }
      }
      x += w + (r() < 0.3 ? 26 : 4);
    }
    city.push({ i, dark, lit });
  }
}
const cityOn = (t, i) => ease(prog(t, DROP + i * BEAT / 2, DROP + i * BEAT / 2 + 0.2));
function drawCity(g, t) {
  if (!city) buildCity();
  for (const c of city) {
    const on = cityOn(t, c.i); g.drawImage(c.dark, CX0, CY0, CW, CH);
    if (on > 0) { g.globalAlpha = on; g.drawImage(c.lit, CX0, CY0, CW, CH); g.globalAlpha = 1; E.glow(g, 540, 1130 - c.i * 330, 1300, 'rgba(255,170,70,.5)', 0.24 * on); }
  }
}

// ---------- the cable: from his machine, across the ground, up the hill ----------
const CABLE = [[640, FLOOR - 14], [716, FLOOR + 40], [724, FLOOR - 40], [708, 1290], [722, 1130], [640, 800], [700, 470], [560, 140], [620, -190], [540, -520], [560, -900]];
const seg = CABLE.slice(1).map((p, i) => Math.hypot(p[0] - CABLE[i][0], p[1] - CABLE[i][1])), LEN = seg.reduce((a, b) => a + b);
const cableAt = d => { let i = 0; while (i < seg.length - 1 && d > seg[i]) d -= seg[i++]; const k = clamp(d / seg[i]); return [lerp(CABLE[i][0], CABLE[i + 1][0], k), lerp(CABLE[i][1], CABLE[i + 1][1], k)]; };
function smooth(g, pts) { g.beginPath(); g.moveTo(...pts[0]); for (let i = 1; i < pts.length - 1; i++) g.quadraticCurveTo(...pts[i], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); g.lineTo(...pts[pts.length - 1]); g.stroke(); }
function cable(g, t) {
  const hot = ease(prog(t, DROP - 0.1, DROP + 0.3)); g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = '#05060f'; g.lineWidth = 17; smooth(g, CABLE); g.strokeStyle = hot ? rgba(blend([54, 52, 74], AMBER, hot), 1) : '#36344a'; g.lineWidth = 8 + 5 * hot; smooth(g, CABLE);
  const gap = 150, v = 250 + 900 * hot, off = (t < DROP ? t * 250 : DROP * 250 + (t - DROP) * v) % gap;
  for (let d = off; d < LEN; d += gap) { const p = cableAt(d), a = d < 560 || hot ? 1 : clamp(1 - (d - 560) / 300); if (a <= 0) break; E.glow(g, p[0], p[1], 34 + 22 * hot, rgba(AMBER, 0.75), a); g.globalAlpha = a; g.fillStyle = '#fff1c4'; dot(g, p, 7 + 4 * hot); g.globalAlpha = 1; }
}

// ---------- stations ----------
const wheel = i => [CX[i] + 58, FLOOR - 196], grip = (i, p) => { const [x, y] = wheel(i); return [x + Math.cos(p) * 32, y + Math.sin(p) * 32]; };
function station(g, i, p, t) {
  const x = CX[i], [wx, wy] = wheel(i), hot = i === 2 ? prog(t, 9, 13.5) * (t < BURST ? 1 : 1 - prog(t, BURST, 17)) : 0, jx = hot && t < BURST ? Math.sin(t * 90) * 5 * hot : 0;
  g.save(); g.translate(jx, 0);
  g.lineCap = 'round'; for (const [w, c] of [[22, INK], [11, '#6c7086']]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(x + 128, FLOOR); g.lineTo(x + 128, FLOOR - 590); g.quadraticCurveTo(x + 128, FLOOR - 640, x + 80, FLOOR - 640); g.lineTo(x + 6, FLOOR - 640); g.lineTo(x + 6, FLOOR - 600); g.stroke(); }
  box(g, x + 36, FLOOR - 158, 104, 158, 12, rgba(blend([92, 98, 124], [255, 70, 40], hot * 0.8), 1), INK, 8); g.fillStyle = 'rgba(0,0,0,.35)'; for (let k = 0; k < 4; k++) g.fillRect(x + 54, FLOOR - 82 + k * 17, 68, 7);
  box(g, wx - 15, wy - 4, 30, 50, 6, '#7d829c', INK, 6);
  g.save(); g.translate(wx, wy); g.rotate(p); g.strokeStyle = INK; g.lineWidth = 17; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.stroke(); g.strokeStyle = '#c3c8dc'; g.lineWidth = 7; g.stroke(); g.lineWidth = 6; for (let k = 0; k < 3; k++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-30, 0); g.lineTo(30, 0); g.stroke(); } g.restore();
  g.restore();
}
function bulb(g, i, t) { // emissive, drawn after the darkness
  const x = CX[i] + 6, y = FLOOR - 556, L = Math.max(0, LIGHT[i](t)), burst = i === 2 && t >= BURST && t < PLUG_R, c = t > 20 ? AMBER : HUE[i];
  if (L > 0.02) {
    g.save(); g.globalCompositeOperation = 'lighter'; const f = g.createLinearGradient(0, y, 0, FLOOR); f.addColorStop(0, rgba(c, 0.34 * Math.min(1.3, L))); f.addColorStop(1, rgba(c, 0)); g.fillStyle = f; g.beginPath(); g.moveTo(x - 30, y + 10); g.lineTo(x + 30, y + 10); g.lineTo(x + 175, FLOOR + 10); g.lineTo(x - 175, FLOOR + 10); g.fill(); g.restore();
    E.glow(g, x, y, 90 + 190 * L, rgba(c, 0.8), Math.min(1, 0.35 + 0.5 * L));
  }
  g.strokeStyle = INK; g.lineWidth = 7; box(g, x - 19, y - 58, 38, 32, 6, '#8389a3', INK, 7);
  if (burst) { g.fillStyle = '#c9cede'; g.beginPath(); g.moveTo(x - 17, y - 26); g.lineTo(x - 22, y - 6); g.lineTo(x - 9, y - 17); g.lineTo(x, y - 2); g.lineTo(x + 10, y - 16); g.lineTo(x + 21, y - 8); g.lineTo(x + 17, y - 26); g.closePath(); g.fill(); g.stroke(); return; }
  g.fillStyle = rgba(blend([58, 62, 86], blend(c, [255, 255, 255], Math.min(0.85, L * 0.6)), clamp(L * 2.2)), 1); g.beginPath(); g.arc(x, y, 35, -1.05, 4.19); g.lineTo(x - 17, y - 28); g.lineTo(x + 17, y - 28); g.closePath(); g.fill(); g.stroke();
}
function sign(g, i, t, T) {
  const x = CX[i] + 6, y = FLOOR - 850, off = WATTS[i](t) === 0, danger = i === 2 && t > 10.5 && t < BURST, c = off ? [104, 108, 134] : danger ? [255, 74, 60] : t > 20 ? AMBER : HUE[i], sh = danger ? Math.sin(t * 80) * 4 : 0;
  g.save(); g.translate(x + sh, y); g.lineCap = 'round'; for (const [w, k] of [[12, INK], [5, '#6c7086']]) { g.strokeStyle = k; g.lineWidth = w; for (const u of [-70, 70]) { g.beginPath(); g.moveTo(u, 132); g.lineTo(u, 208); g.stroke(); } }
  if (!off) E.glow(g, 0, 66, 230, rgba(c, 0.5), 0.55); box(g, -150, 0, 300, 136, 14, '#0a0b16', '#454a66', 7); g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = E.font(34); g.fillStyle = rgba(blend(c, [255, 255, 255], 0.45), 1); g.fillText(T.names[i], 0, 33, 270); g.font = E.font(70); g.fillStyle = rgba(c, 1); g.shadowColor = rgba(c, 0.9); g.shadowBlur = off ? 0 : 22; g.fillText(WATTS[i](t).toLocaleString('en-US') + 'W', 0, 92, 270); g.restore();
}

// ---------- people ----------
const TH = 86, SH = 88, TO = 128, UA = 66, FA = 64;
function reach(dx, dy) { const d = Math.min(UA + FA - 1, Math.hypot(dx, dy)), a = Math.atan2(dx, dy), A = Math.acos(clamp((UA * UA + d * d - FA * FA) / (2 * UA * d), -1, 1)), B = Math.acos(clamp((FA * FA + d * d - UA * UA) / (2 * FA * d), -1, 1)); return [a - A, a + B]; }
function cranking(i, p, effort) {
  const lean = 0.24 + 0.1 * effort + 0.07 * Math.sin(p), legs = [[0.42, 0.02 - 0.1 * effort], [-0.3, -0.52]], x = CX[i] - 44, hip = -Math.max(...legs.map(([a, b]) => Math.cos(a) * TH + Math.cos(b) * SH)) - 12, [hx, hy] = grip(i, p);
  const arm = reach((hx - x) / S - Math.sin(lean) * TO, (hy - FLOOR) / S - (hip - Math.cos(lean) * TO + 16)); return { x, pose: { legs, arms: [arm, [arm[0] - 0.12, arm[1] + 0.08]], lean, head: 0.12 + 0.1 * effort } };
}
const SIT = { legs: [[1.95, 0.35], [1.75, 0.25]], arms: [[0.75, 2.1], [0.6, 1.9]], lean: 0.12, head: 0.5 }, SPENT = { legs: [[0.85, -1.5], [0.6, -1.45]], arms: [[0.15, 0.35], [0.3, 0.5]], lean: 0.62, head: 0.75 };
function actor(g, i, t, p) {
  const c = cranking(i, p, i === 1 ? 0 : i === 0 ? 0.5 : 0.4 + 0.6 * prog(t, 6, 13)), o = { ...LOOK[i], s: S, y: FLOOR, dir: 1 }, hips = 178;
  if (i === 1) {
    if (t < 21 || t > TOGETHER) return person(g, { ...o, ...c });
    const out = ease(prog(t, 21.25, 22.4)), back = ease(prog(t, 23.35, 24.25)), x = lerp(c.x, 760, out - back), mv = (t > 21.25 && t < 22.4) || (t > 23.35 && t < 24.25), w = mv ? walk(x / 62, 1) : stand(t);
    if (t < PLUG_R + 0.7) w.arms = [[1.1, 1.5], w.arms[1]]; else if (!mv && t < 23.4) w.arms = [[1.25, 1.4], w.arms[1]];
    return person(g, { ...o, x, dir: back > 0 && t < 24.2 ? -1 : 1, pose: mix(c.pose, w, ease(prog(t, 21, 21.25)) * (1 - ease(prog(t, 24.15, TOGETHER)))) });
  }
  const down = i === 0 ? ease(prog(t, QUIT + 0.35, QUIT + 1)) : ease(prog(t, BURST + 0.05, BURST + 0.45)), up = i === 0 ? ease(prog(t, PLUG_L + 0.35, TOGETHER - 0.05)) : ease(prog(t, PLUG_R + 0.35, 23.6)), k = down * (1 - up), rest = i === 0 ? SIT : SPENT;
  const stood = mix(c.pose, stand(t), i === 0 ? prog(t, QUIT, QUIT + 0.3) * (1 - prog(t, TOGETHER - 0.2, TOGETHER)) : t > BURST ? 1 - prog(t, TOGETHER - 0.3, TOGETHER) : 0);
  const pose = mix(stood, rest, k); if (i === 2 && k === 1) pose.lean += 0.03 * Math.sin(t * 2.4);
  const h = person(g, { ...o, x: c.x + (i === 2 ? -30 * k : -14 * k), pose, hipY: k > 0 ? lerp(-hips, i ? -72 : -22, k) : undefined });
  if (i === 0 && k > 0.9) { g.save(); g.translate(h.hand[0] + 6, h.hand[1] - 10); g.rotate(0.35); box(g, -13, -22, 26, 44, 5, '#bfe3ff', INK, 6); g.restore(); }
  return { ...h, phone: i === 0 && k > 0.9 };
}

function sag(g, a, b, k = 1) { const e = [lerp(a[0], b[0], k), lerp(a[1], b[1], k)], m = [(a[0] + e[0]) / 2, Math.max(a[1], e[1]) + 26]; g.lineCap = 'round'; for (const [w, c] of [[17, '#05060f'], [9, rgba(AMBER, 1)]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...m, ...e); g.stroke(); } E.glow(g, e[0], e[1], 60, rgba(AMBER, 0.8), k < 1 ? 1 : 0.4); }

// ---------- camera ----------
function camera(t) {
  const push = ease(prog(t, 9, 13)) * (1 - ease(prog(t, 14.0, 14.7))), his = ease(prog(t, 14.0, 15.2)) * (1 - ease(prog(t, DROP, DROP + 1.2))), wide = ease(prog(t, DROP, 18.6)) * (1 - ease(prog(t, 20.2, 21.3))), end = ease(prog(t, 24.6, 27));
  const shake = t > 11 && t < BURST ? 5 * prog(t, 11, 13.5) : t >= BURST ? 26 * Math.exp(-(t - BURST) * 7) + (t >= DROP ? 18 * Math.exp(-(t - DROP) * 7) : 0) : 0;
  const z = Math.exp(Math.log(1) + push * Math.log(1.3) + his * Math.log(1.45) + wide * Math.log(0.4) + end * Math.log(0.6)) * (1 + 0.02 * Math.sin(t * 0.7) * (t < 9 ? 1 : 0));
  return { x: 175 * push + 20 * his + 40 * wide + Math.sin(t * 71) * shake, y: -85 * push - 145 * his - 1080 * wide - 330 * end + Math.cos(t * 63) * shake, z };
}

let fgC, mapC;
export function draw(g, frame, story) {
  const t = frame / story.fps, T = story.text, cam = camera(t), P = [0, 1, 2].map(i => phase(i, t)); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const allOn = ease(prog(t, DROP, DROP + ROWS * BEAT / 2)), L = LIGHT.map(f => Math.max(0, f(t)));
  const sky = g.createLinearGradient(0, 0, 0, H); sky.addColorStop(0, '#070818'); sky.addColorStop(1, rgba(blend([26, 30, 66], [92, 58, 82], allOn), 1)); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const r = rng(4); g.fillStyle = '#dfe6ff'; for (let i = 0; i < 90; i++) { const x = r() * W, y = r() * 1000; g.globalAlpha = 0.25 + 0.5 * Math.abs(Math.sin(t + i)); dot(g, [x, y], 1 + r() * 2.4); } g.globalAlpha = 1;
  E.layer(g, cam, 1, q => drawCity(q, t));
  if (t > DROP) { g.fillStyle = `rgba(16,14,40,${0.62 * ease(prog(cam.z, 0.5, 0.95))})`; g.fillRect(0, 0, W, H); } // keep the people readable in the close shots

  // people and machines, lit only by their own lamps
  fgC ||= makeCanvas(W, H); mapC ||= makeCanvas(W, H); const f = fgC.getContext('2d'), m = mapC.getContext('2d'); f.clearRect(0, 0, W, H); let who;
  E.layer(f, cam, 1, q => {
    q.fillStyle = '#6f7696'; q.beginPath(); q.moveTo(-1900, H + 2200); q.lineTo(-1900, FLOOR - 60); q.quadraticCurveTo(540, FLOOR - 110, 2900, FLOOR - 60); q.lineTo(2900, H + 2200); q.fill();
    const s = rng(8); q.fillStyle = 'rgba(30,32,60,.45)'; for (let i = 0; i < 90; i++) { q.beginPath(); q.ellipse(-900 + s() * 2900, FLOOR + 40 + s() * 900, 14 + s() * 40, 5 + s() * 9, 0, 0, 7); q.fill(); }
    if (t > 6.9) { q.globalAlpha = prog(t, 6.9, 8.4) * 0.8; q.fillStyle = '#eef2ff'; q.beginPath(); q.ellipse(540, FLOOR + 6, 2300, 58, 0, 0, 7); q.fill(); q.globalAlpha = 1; }
    for (const i of [0, 1, 2]) station(q, i, P[i], t); who = [0, 2, 1].map(i => [i, actor(q, i, t, P[i])]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
  });
  m.globalCompositeOperation = 'source-over'; m.fillStyle = rgba(blend([58, 64, 112], [176, 140, 132], allOn), 1); m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'lighter';
  E.layer(m, cam, 1, q => {
    for (const i of [0, 1, 2]) if (L[i] > 0.02) E.glow(q, CX[i], FLOOR - 250, 250 + 330 * L[i], rgba(blend(t > 20 ? AMBER : HUE[i], [255, 255, 255], 0.35), 1), Math.min(1, 0.45 + 0.5 * L[i]));
    if (who[0].phone) E.glow(q, who[0].hand[0] + 20, who[0].hand[1] - 40, 130, 'rgba(120,190,255,1)', 0.8);
  });
  m.globalCompositeOperation = 'destination-in'; m.drawImage(fgC, 0, 0); f.globalCompositeOperation = 'multiply'; f.drawImage(mapC, 0, 0); f.globalCompositeOperation = 'source-over'; g.drawImage(fgC, 0, 0);

  E.layer(g, cam, 1, q => {
    cable(q, t);
    if (t > 21.1) { const plug = [CX[2] + 40, FLOOR - 40]; sag(q, [650, FLOOR - 40], t < PLUG_R ? who[1].hand : [lerp(who[1].hand[0], plug[0], prog(t, PLUG_R, PLUG_R + 0.1)), lerp(who[1].hand[1], plug[1], prog(t, PLUG_R, PLUG_R + 0.1))]); }
    if (t > PLUG_R + 0.3) sag(q, [580, FLOOR - 26], [CX[0] + 140, FLOOR - 40], ease(prog(t, PLUG_R + 0.3, PLUG_L + 0.2)));
    for (const i of [0, 1, 2]) { bulb(q, i, t); sign(q, i, t, T); }
    if (t > 9.5 && t < BURST) { const n = Math.floor(lerp(4, 16, prog(t, 9.5, 13.5))), s = rng(Math.floor(t * 12)); q.strokeStyle = '#ffe9a8'; q.lineCap = 'round'; for (let k = 0; k < n; k++) { const a = -s() * Math.PI, d = 30 + s() * 110; q.lineWidth = 3 + s() * 4; q.beginPath(); q.moveTo(CX[2] + 88 + Math.cos(a) * d, FLOOR - 150 + Math.sin(a) * d); q.lineTo(CX[2] + 88 + Math.cos(a) * (d + 24), FLOOR - 150 + Math.sin(a) * (d + 24)); q.stroke(); } }
    if (t >= BURST && t < BURST + 1.2) { const u = t - BURST, s = rng(21); for (let k = 0; k < 34; k++) { const a = s() * 6.3, v = 200 + s() * 620, x = CX[2] + 6 + Math.cos(a) * v * u, y = Math.min(FLOOR + 10, FLOOR - 556 + Math.sin(a) * v * u + 900 * u * u); q.save(); q.translate(x, y); q.rotate(u * 9 + k); q.globalAlpha = 1 - prog(u, 0.7, 1.2); q.fillStyle = k % 3 ? '#e6e0ff' : '#ffd98a'; q.fillRect(-7, -4, 14, 8); q.restore(); } }
    if (t > BURST && t < 21) for (let k = 0; k < 7; k++) { const u = (t * 0.45 + k / 7) % 1, a = Math.min(1, (t - BURST) * 2) * (1 - prog(t, 18, 21)); q.fillStyle = `rgba(150,150,180,${0.24 * (1 - u) * a})`; dot(q, [CX[2] + 88 + Math.sin(u * 5 + k) * 30, FLOOR - 170 - u * 330], 22 + u * 58); }
    if (t < 13.8) for (const i of [0, 2]) if (i === 2 || t < 3) for (let k = 0; k < 4; k++) { const u = (t * 2.2 + k / 4) % 1; q.fillStyle = `rgba(190,225,255,${0.85 * (1 - u)})`; dot(q, [who[i].head[0] - 34 - u * 50 - k * 5, who[i].head[1] - 20 - Math.sin(u * 3) * 40 + k * 9], 6); }
  });
  if (t > 4.9 && t < 7.3) { g.globalAlpha = prog(t, 4.9, 5.4) * (1 - prog(t, 6.8, 7.3)); E.rain(g, t, 170, 0.1); g.globalAlpha = 1; }
  if (t > 6.9) { g.globalAlpha = prog(t, 6.9, 7.6) * (1 - 0.6 * prog(t, 16, 18)); E.drift(g, t, { n: 110, speed: 190, size: 6 }); g.globalAlpha = 1; }
  for (const [at, d, a, c] of [[BURST, 0.4, 1, '240,232,255'], [DROP, 0.35, 0.75, '255,226,160']]) if (t >= at && t < at + d) { g.fillStyle = `rgba(${c},${a * (1 - (t - at) / d) ** 2})`; g.fillRect(0, 0, W, H); }
  E.finish(g, frame, { vignette: lerp(0.7, 0.4, allOn), handle: story.handle });

  if (t < 3) caption(g, [{ text: T.hook1, size: 116 }, { text: T.hook2, size: 138, color: '#ffc53d' }], t, 0, 3, 250);
  else if (t < DROP) caption(g, [{ text: `${T.day} ${DAY(t)}`, size: 150 }], t, 3, DROP + 0.05, 310);
  caption(g, [{ text: T.turn1, size: 130 }, { text: T.turn2, size: 130, color: '#ffc53d' }], t, DROP + BEAT, 20.7, 290);
  if (t > 21.7 && t < 24.4) { const z = cam.z, hd = who[1].head, k = [W / 2 + (hd[0] - W / 2 - cam.x) * z, GROUND - 200 + (hd[1] - (GROUND - 200) - cam.y) * z]; bubble(g, T.share, t, 21.8, 23.4, 560, 850, [k[0] - 10, k[1] - 62], { size: 80 }); }
  if (t > 24.6) caption(g, [{ text: T.end1, size: 100 }, { text: T.end2, size: 124, color: '#ffc53d' }], t, 24.7, 99, 300);
}
