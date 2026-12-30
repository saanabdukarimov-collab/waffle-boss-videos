// One continuous walk through the snow before dawn: a son grows up inside his father's footprints.
import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, prog, move, ease, lerp, clamp, person, walk, stand, mix, caption, bubble, box, dot, rng, makeCanvas } = E;

const BEAT = 60 / 95.2, FLOOR = GROUND + 20, D = 200; // D: distance between footprints
const rgba = (c, a = 1) => `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`, blend = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
const DAD = { hat: '#a8322d', top: '#c9503f', topShade: '#96372c', pants: '#6a6685' };
const SON = { hat: '#7b6550', top: '#d6b48c', topShade: '#ab8b68', pants: '#8b83a3', patches: true };
const KID = { hat: '#f0b429', top: '#2f9e97', topShade: '#217570', pants: '#38506b' };
// Story beats, in seconds
const FALL = 2.15, SIT = 13.0, GIVE = 15.05, DROP = 16, REVEAL = 20.6;

const along = (t, pts) => { for (let i = 1; i < pts.length; i++) if (t < pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], prog(t, pts[i - 1][0], pts[i][0])); return pts[pts.length - 1][1]; };
// positions counted in steps
const dadAt = t => t < SIT ? along(t, [[0, 3], [2.4, 6.8], [2.7, 7], [3.8, 7], [12.3, 21.2], [SIT, 21.9]]) : 21.9;
const sonAt = t => t < DROP ? along(t, [[0, 0.35], [FALL, 4], [3.5, 4], [12.3, 19.5], [13.9, 21]]) : 21 + (t - DROP) / BEAT * 1.04;
const kidAt = t => sonAt(t) - 2.5;
const grown = t => ease(prog(t, 4.2, 10.6));
const AGE = t => t < DROP ? Math.round(along(t, [[3.9, 6], [10.4, 17], [13, 18]])) : 30;

// A child has to jump from print to print; a grown son just walks. k: 0 child .. 1 grown
function strider(steps, k, moving = 1) {
  const n = Math.floor(steps), f = steps - n, j = ease(clamp((f - 0.12) / 0.76)), x = lerp((n + j) * D, steps * D, k), a = Math.sin(Math.PI * j);
  const hop = mix({ legs: [[0.45, -0.35], [0.15, -0.5]], arms: [[-0.5, 0], [-0.9, -0.4]], lean: 0.24, head: 0.05 }, { legs: [[1.05, 0.55], [-0.7, -1.25]], arms: [[2.1, 2.5], [-1.7, -2.1]], lean: 0.12, head: -0.1 }, a);
  return { x, up: a * lerp(120, 0, k), pose: mix(stand(steps), mix(hop, walk(steps * Math.PI, 1), k), moving) };
}

// ---------- the world ----------
function pine(g, x, y, s, c, snow) {
  g.save(); g.translate(x, y); g.scale(s, s); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 7 / s ** 0.3; g.fillStyle = '#4a3a3a'; g.fillRect(-10, -40, 20, 44); g.fillStyle = c;
  for (const [w, a, b] of [[84, -30, -150], [68, -105, -215], [48, -175, -280]]) { g.beginPath(); g.moveTo(-w, a); g.quadraticCurveTo(0, a + 16, w, a); g.lineTo(0, b); g.closePath(); g.fill(); g.stroke(); if (snow) { g.save(); g.clip(); g.fillStyle = snow; g.beginPath(); g.moveTo(0, b - 8); g.lineTo(-w * 0.62, a - 26); g.quadraticCurveTo(-w * 0.3, a - 48, 0, a - 34); g.quadraticCurveTo(w * 0.3, a - 54, w * 0.5, a - 40); g.closePath(); g.fill(); g.restore(); g.fillStyle = c; } }
  g.restore();
}
function ridge(g, cam, depth, base, amp, step, seed, color) {
  g.fillStyle = color; E.layer(g, { ...cam, y: cam.y * 0.6 }, depth, q => { const x0 = Math.floor((cam.x * depth - 900) / step) * step; q.beginPath(); q.moveTo(x0, H + 900); for (let x = x0; x < x0 + 3400; x += step) { const h = v => { const r = rng(Math.abs((v / step | 0) * 37 + seed)); r(); return base - amp * r(); }; q.lineTo(x, h(x)); } q.lineTo(x0 + 3400, H + 900); q.closePath(); q.fill(); });
}
function forest(g, cam, depth, y, gap, seed, s, color, snow) {
  E.layer(g, { ...cam, y: cam.y * 0.8 }, depth, q => { const n0 = Math.floor((cam.x * depth - 700) / gap); for (let n = n0; n < n0 + 2600 / gap; n++) { const r = rng(Math.abs(n * 91 + seed)); r(); pine(q, n * gap + r() * gap * 0.6, y + r() * 24, s * (0.75 + r() * 0.6), color, snow); } });
}
function cabin(g, x) {
  g.save(); g.translate(x, FLOOR - 40); box(g, -190, -230, 380, 236, 4, '#7a5138', INK, 9); g.fillStyle = 'rgba(0,0,0,.22)'; for (let i = 1; i < 6; i++) g.fillRect(-186, -230 + i * 39, 372, 6);
  box(g, 96, -400, 54, 120, 3, '#8b8f9f', INK, 8); g.beginPath(); g.moveTo(-250, -216); g.lineTo(0, -388); g.lineTo(250, -216); g.closePath(); g.fillStyle = '#eef3ff'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round'; g.fill(); g.stroke();
  box(g, 50, -160, 92, 166, 4, '#57382a', INK, 8); box(g, -136, -160, 116, 92, 5, '#ffd98a', INK, 8); g.fillStyle = INK; g.fillRect(-82, -160, 8, 92); g.fillRect(-136, -118, 116, 8); g.restore();
}
function print(g, n, son) { // boot print in the snow, seen from the side
  const x = n * D, y = FLOOR + (n % 2 ? 20 : 2); g.fillStyle = '#5d6fae'; g.beginPath(); g.ellipse(x + 16, y, 46, 15, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x - 34, y + 1, 21, 12, 0, 0, 7); g.fill(); g.strokeStyle = '#ffffff'; g.lineWidth = 5; g.beginPath(); g.ellipse(x + 4, y + 4, 66, 19, 0, 0.25, 2.9); g.stroke();
  if (son) { g.fillStyle = '#35447f'; g.beginPath(); g.ellipse(x + 10, y, 44 * son, 13 * son, 0, 0, 7); g.fill(); }
}
function lantern(g, p, t) {
  const sw = Math.sin(t * 5) * 0.1; g.save(); g.translate(p[0], p[1]); g.rotate(sw); g.strokeStyle = INK; g.lineWidth = 6; g.beginPath(); g.arc(0, 12, 17, Math.PI, 0); g.stroke();
  box(g, -20, 12, 40, 12, 4, '#8a6a3a', INK, 6); box(g, -16, 24, 32, 42, 5, '#ffe6a0', INK, 6); g.fillStyle = '#ff9f3d'; g.beginPath(); g.ellipse(0, 48, 7, 13, 0, 0, 7); g.fill(); box(g, -22, 64, 44, 12, 4, '#8a6a3a', INK, 6); g.restore();
}

// ---------- the people ----------
const REST = { legs: [[1.4, 0.1], [1.2, -0.1]], arms: [[0.5, 1.0], [0.35, 0.9]], lean: 0.16, head: 0.2 };
function drawDad(g, t) {
  const s = dadAt(t), wait = prog(t, 2.6, 2.8) * (1 - prog(t, 3.6, 3.8)), tired = prog(t, 8, 12.5), sit = ease(prog(t, SIT, SIT + 0.6)), w = walk(s * Math.PI, 1 - 0.15 * tired); w.lean += 0.2 * tired; w.head = 0.16 * tired;
  w.arms[0] = [0.45 + 0.08 * Math.sin(s * 6), 1.05]; const st = stand(t); st.arms[0] = [1.0, 1.7]; let pose = mix(mix(w, st, wait), REST, sit); if (t > 14.1) { const k = ease(prog(t, 14.1, 14.6)) * (1 - 0.8 * prog(t, 15.4, 15.8)); pose.arms[0] = [lerp(pose.arms[0][0], 1.25, k), lerp(pose.arms[0][1], 1.65, k)]; }
  const back = (t > 2.65 && t < 3.7) || t > SIT + 0.25;
  if (t > SIT - 1.5) { const x = 22.15 * D; box(g, x - 58, FLOOR - 84, 116, 90, 14, '#8a6248', INK, 9); g.fillStyle = '#f4f7ff'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(x, FLOOR - 84, 62, 17, 0, 0, 7); g.fill(); g.stroke(); }
  return person(g, { ...DAD, s: 1.14, x: lerp(s * D, 22.15 * D, sit), y: FLOOR, dir: back ? -1 : 1, pose, hipY: sit ? lerp(-186, -96, sit) : undefined });
}
function drawSon(g, t) {
  const k = t < DROP ? grown(t) : 1, moving = t < DROP ? 1 - prog(t, 13.8, 14) : prog(t, DROP, DROP + 0.15), m = strider(sonAt(t), k, moving), size = lerp(0.56, 1.14, k); let { pose, x, up } = m, hipY;
  if (t > FALL - 0.1 && t < 3.6) { // face first into the snow, then up again
    const d = ease(prog(t, FALL, FALL + 0.25)) * (1 - ease(prog(t, 3.1, 3.5))); pose = mix(mix(pose, stand(t), 1), { legs: [[-1.5, -1.7], [-1.35, -1.2]], arms: [[2.0, 2.2], [1.7, 1.5]], lean: 1.5, head: 0.1 }, d); hipY = lerp(-184, -24, d); up = 0;
  }
  if (t > 14.3 && t < DROP) { const a = ease(prog(t, 14.4, 14.9)); pose.arms[0] = [lerp(pose.arms[0][0], 1.2, a), lerp(pose.arms[0][1], 1.55, a)]; }
  if (t >= DROP) { pose.arms[0] = [0.55 + 0.08 * Math.sin(sonAt(t) * 6), 1.15]; pose.lean += 0.06; }
  return person(g, { ...SON, s: size, big: lerp(1.3, 1, k), x, y: FLOOR - up, dir: 1, pose, hipY });
}

// ---------- camera ----------
function camera(t) {
  const s = strider(sonAt(t), t < DROP ? grown(t) : 1).x, d = dadAt(t) * D, mid = lerp(s, d, 0.5) + 10, solo = ease(prog(t, DROP, DROP + 1.2)), rev = ease(prog(t, REVEAL - 0.2, REVEAL + 1.4)), hush = ease(prog(t, 13.2, 14.4)) * (1 - ease(prog(t, DROP, DROP + 0.6)));
  const cx = lerp(lerp(mid, s + 40, solo), s - 440, rev), jolt = t >= DROP ? 16 * Math.exp(-(t - DROP) * 7) : 0;
  return { x: cx - W / 2 + Math.sin(t * 70) * jolt, y: lerp(-60, -40, rev) + Math.cos(t * 61) * jolt - 40 * hush, z: lerp(lerp(1.12, 1.24, ease(prog(t, 4, 11))) + 0.16 * hush, 0.86, rev) };
}

let fgC, mapC;
export function draw(g, frame, story) {
  const t = frame / story.fps, T = story.text, cam = camera(t); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const dawn = ease(prog(t, 16, 22)), first = ease(prog(t, 9, 14)) * 0.18, d = Math.max(dawn, first), mix3 = (a, b) => rgba(blend(a, b, d));
  const sky = g.createLinearGradient(0, 0, 0, 1300); sky.addColorStop(0, mix3([8, 11, 38], [74, 86, 168])); sky.addColorStop(0.6, mix3([26, 34, 86], [240, 142, 128])); sky.addColorStop(1, mix3([54, 66, 130], [255, 214, 150])); g.fillStyle = sky; g.fillRect(0, 0, W, H);
  const r = rng(5); g.fillStyle = '#fff'; for (let i = 0; i < 110; i++) { const x = r() * W, y = r() * 950, q = r(); g.globalAlpha = (1 - d) * (0.25 + 0.6 * Math.abs(Math.sin(t * 0.8 + i))); dot(g, [x, y], 1 + q * 2.6); } g.globalAlpha = 1;
  if (d < 0.95) { g.globalAlpha = 1 - d; E.glow(g, 850, 640, 330, 'rgba(190,205,255,.5)'); g.fillStyle = '#eef1ff'; dot(g, [850, 640], 62); g.fillStyle = mix3([30, 38, 92], [240, 142, 128]); dot(g, [824, 624], 55); g.globalAlpha = 1; }
  if (dawn > 0) { const y = lerp(1300, 860, dawn); E.rays(g, 700, y, 1500, 16, t * 0.06, 'rgba(255,236,180,1)', 0.45 * dawn); E.glow(g, 700, y, 620, 'rgba(255,220,150,.9)', dawn); g.fillStyle = '#fff4cf'; dot(g, [700, y], 100); }
  ridge(g, cam, 0.12, 1010, 300, 190, 3, mix3([34, 44, 104], [196, 122, 158])); ridge(g, cam, 0.22, 1150, 210, 150, 8, mix3([46, 58, 122], [222, 152, 168]));
  forest(g, cam, 0.42, 1240, 105, 5, 0.62, mix3([24, 34, 78], [142, 92, 140])); forest(g, cam, 0.66, 1310, 210, 2, 1.05, mix3([20, 40, 76], [92, 92, 128]), mix3([92, 110, 178], [255, 222, 214]));

  // snowfield and people, lit by the lantern and the sky
  fgC ||= makeCanvas(W, H); mapC ||= makeCanvas(W, H); const f = fgC.getContext('2d'), m = mapC.getContext('2d'); f.clearRect(0, 0, W, H); let son, dad, kid, old, light;
  E.layer(f, cam, 1, q => {
    const x0 = cam.x - 800, x1 = cam.x + 2000; q.fillStyle = '#e9efff'; q.beginPath(); q.moveTo(x0, H + 700); q.lineTo(x0, FLOOR - 50); for (let x = x0; x <= x1; x += 40) q.lineTo(x, FLOOR - 58 + 12 * Math.sin(x * 0.006) + 6 * Math.sin(x * 0.017)); q.lineTo(x1, H + 700); q.fill();
    for (const [dy, a] of [[120, 0.5], [250, 0.35], [420, 0.25]]) { q.fillStyle = `rgba(150,170,225,${a})`; q.beginPath(); q.moveTo(x0, H + 700); for (let x = x0; x <= x1; x += 40) q.lineTo(x, FLOOR + dy + 26 * Math.sin(x * 0.004 + dy) + 9 * Math.sin(x * 0.013 + dy)); q.lineTo(x1, H + 700); q.fill(); }
    if (cam.x < 1500) cabin(q, 60);
    const sx = sonAt(t), front = t < DROP ? dadAt(t) + 0.5 : sx + 0.5, lim = t < SIT ? front : Math.max(22, front); for (let n = Math.max(1, Math.floor(x0 / D)); n <= lim && n * D < x1; n++) { if (n > 21 && n > sx + 0.5) continue; print(q, n, n <= sx && n < 21.5 ? lerp(0.5, 1, clamp((n - 5) / 11)) : 0); }
    if (t < 20.5) { dad = drawDad(q, t); }
    if (t > REVEAL - 1.2) { // three generations in one line of prints
      const o = sonAt(t) - 4.45, w = walk(o * Math.PI, 0.95); w.lean = 0.3; w.head = 0.1; w.arms[0] = [0.5, 0.75]; old = person(q, { ...DAD, s: 1.08, x: o * D, y: FLOOR, dir: 1, pose: w }); const c = [old.hand[0] + 8, old.hand[1]]; q.lineCap = 'round'; for (const [lw, k] of [[17, INK], [8, '#a9774b']]) { q.strokeStyle = k; q.lineWidth = lw; q.beginPath(); q.moveTo(c[0] - 14, c[1] - 12); q.lineTo(c[0] + 4, c[1] - 14); q.lineTo(c[0] + 16 + 26 * Math.cos(o * Math.PI * 2), FLOOR - 4); q.stroke(); }
      const j = strider(kidAt(t), 0); kid = person(q, { ...KID, s: 0.56, big: 1.3, x: j.x, y: FLOOR - j.up, dir: 1, pose: j.pose });
    }
    son = drawSon(q, t); const give = ease(prog(t, GIVE, GIVE + 0.3)), a = dad ? dad.hand : son.hand; light = [lerp(a[0], son.hand[0], give), lerp(a[1], son.hand[1], give)]; lantern(q, light, t);
    if (t > FALL + 0.15 && t < FALL + 0.9) { const u = t - FALL - 0.15; for (let i = 0; i < 14; i++) { const an = -Math.PI * (i + 0.5) / 14, v = 170 + (i * 53) % 190; q.globalAlpha = 1 - u / 0.75; q.fillStyle = '#fff'; dot(q, [4 * D + 60 + Math.cos(an) * v * u, FLOOR + Math.sin(an) * v * u + 420 * u * u], 13 - 9 * u); } q.globalAlpha = 1; }
    for (const [st, k] of [[sonAt(t), t < DROP ? grown(t) : 1], ...(kid ? [[kidAt(t), 0]] : [])]) { const fr = st - Math.floor(st), u = k < 0.6 ? fr : (fr + 0.5) % 1; if (u < 0.35 && (t < FALL || t > 3.6) && !(t > 13.8 && t < DROP)) for (let i = 0; i < 6; i++) { q.fillStyle = `rgba(255,255,255,${0.9 * (1 - u / 0.35)})`; dot(q, [Math.round(st - (k < 0.6 ? 0.45 : 0)) * D + (i - 2.5) * (18 + 60 * u), FLOOR - 60 * u - (i % 2) * 40 * u], 9 - 12 * u); } }
  });
  const flare = 1 + (t >= DROP ? 0.9 * Math.exp(-(t - DROP) * 2.5) + 0.15 : 0), dim = lerp(1, 0.6, prog(t, 10, SIT) * (1 - prog(t, GIVE, DROP))), fl = 0.95 + 0.05 * Math.sin(t * 27) * Math.sin(t * 11);
  m.globalCompositeOperation = 'source-over'; m.fillStyle = mix3([122, 136, 206], [255, 218, 208]); m.fillRect(0, 0, W, H); m.globalCompositeOperation = 'lighter';
  E.layer(m, cam, 1, q => { E.glow(q, light[0], light[1] + 40, 760 * flare * dim * fl, 'rgba(255,196,110,1)', 0.95 * (1 - 0.7 * dawn)); if (cam.x < 1500) E.glow(q, -20, FLOOR - 150, 300, 'rgba(255,190,100,1)', 0.7); });
  m.globalCompositeOperation = 'destination-in'; m.drawImage(fgC, 0, 0); f.globalCompositeOperation = 'multiply'; f.drawImage(mapC, 0, 0); f.globalCompositeOperation = 'source-over'; g.drawImage(fgC, 0, 0);
  E.layer(g, cam, 1, q => { E.glow(q, light[0], light[1] + 45, 210 * flare * dim, 'rgba(255,190,90,.75)', 0.9 * fl * (1 - 0.5 * dawn)); E.glow(q, light[0], light[1] + 45, 60, 'rgba(255,240,190,.9)', 0.9); });

  const storm = prog(t, 5, 6.5) * (1 - prog(t, 9, 10.5)); E.drift(g, t, { n: 120, speed: 170, size: 7 });
  if (storm > 0) { const s = rng(31); g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 0; i < 130; i++) { const v = 900 + s() * 900, x = W + 200 - (s() * 1500 + t * v) % 1500, y = s() * H, l = 26 + s() * 46; g.globalAlpha = storm * (0.2 + 0.5 * s()); g.lineWidth = 2 + s() * 5; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l, y - l * 0.22); g.stroke(); } g.globalAlpha = 1; g.fillStyle = `rgba(170,190,240,${0.13 * storm})`; g.fillRect(0, 0, W, H); }
  if (t >= DROP && t < DROP + 0.35) { g.fillStyle = `rgba(255,226,170,${0.7 * (1 - (t - DROP) / 0.35) ** 2})`; g.fillRect(0, 0, W, H); }
  E.finish(g, frame, { vignette: lerp(0.62, 0.32, dawn), handle: story.handle });

  const y = 300, gold = '#ffc53d';
  caption(g, [{ text: T.hook1, size: 100, gap: 18 }, { text: T.hook2, size: 138, color: gold }], t, 0, 3.9, y);
  if (t > 3.9 && t < 9.7) caption(g, [{ text: `${T.age} ${AGE(t)}`, size: 160 }, { text: T.every, size: 96, color: gold }], t, 3.9, 9.7, y);
  if (t > 9.7 && t < 12.9) caption(g, [{ text: `${T.age} ${AGE(t)}`, size: 160 }, { text: T.fit, size: 104, color: gold }], t, 9.6, 12.9, y);
  caption(g, [{ text: T.stop1, size: 78, gap: 38 }, { text: T.stop2, size: 150, color: gold }], t, 13.1, 15.95, y);
  caption(g, [{ text: T.own1, size: 124 }, { text: T.own2, size: 150, color: gold }], t, DROP + BEAT / 2, 20.3, y);
  if (t > 21.8) caption(g, [{ text: T.end1, size: 82, gap: 38 }, { text: T.end2, size: 150, color: gold }], t, 21.9, 99, y);
  if (dad && t > 13.9 && t < 16) { const z = cam.z, h = dad.head, k = [W / 2 + (h[0] - W / 2 - cam.x) * z, GROUND - 200 + (h[1] - (GROUND - 200) - cam.y) * z]; bubble(g, T.turn, t, 14.2, 15.9, 700, k[1] - 290, [k[0], k[1] - 100], { size: 84 }); }
}
