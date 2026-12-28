import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, prog, move, ease, lerp, outBack, person, face, walk, stand, mix, caption, bubble, box, dot, dog, dogWalk, dogSit, dogLie, mixDog, strap } = E;

const HERO = { hat: '#7b6550', top: '#8d7768', topShade: '#6f5c50', pants: '#4b4554', patches: true, s: 1.2 };
const BEAT = 60 / 95.2, FLOOR = GROUND + 24;

// ---------- the bedroom ----------
const SKY = { dawn: ['#6f7fd0', '#f6b9a0'], rain: ['#4a5668', '#8b98a8'], snow: ['#1a2150', '#4b5590'], day: ['#58b7f2', '#dff3ff'], night: ['#0b1038', '#35347a'], gold: ['#f58f86', '#ffe19a'] };
const TINT = { dawn: 'rgba(40,40,110,.2)', rain: 'rgba(35,50,80,.36)', snow: 'rgba(25,30,95,.42)', day: 'rgba(60,60,110,.06)', night: 'rgba(12,12,60,.55)', gold: 'rgba(255,150,80,.12)' };
function room(g, sky, t) {
  g.fillStyle = '#8f9fcb'; g.fillRect(-300, -200, W + 600, FLOOR + 100); g.fillStyle = 'rgba(255,255,255,.09)'; for (let x = -300; x < W + 300; x += 120) g.fillRect(x, -200, 58, FLOOR + 100);
  g.fillStyle = '#b98055'; g.fillRect(-300, FLOOR - 74, W + 600, H); g.fillStyle = '#a56f47'; for (let i = 0; i < 9; i++) g.fillRect(-300, FLOOR - 20 + i * i * 9 + i * 34, W + 600, 6);
  box(g, -320, FLOOR - 100, W + 640, 30, 2, '#f1ebe0', INK, 7);
  // window
  const f = g.createLinearGradient(0, 640, 0, 990); f.addColorStop(0, SKY[sky][0]); f.addColorStop(1, SKY[sky][1]); box(g, 92, 620, 340, 380, 10, f, INK, 9);
  g.save(); g.beginPath(); g.rect(97, 625, 330, 370); g.clip(); const r = E.rng(6);
  if (sky === 'night' || sky === 'snow') { g.fillStyle = '#f5f1e0'; dot(g, [350, 700], 34); }
  if (sky === 'dawn' || sky === 'gold') { E.glow(g, 262, 990, 260, 'rgba(255,220,140,.9)'); g.fillStyle = '#fff1c4'; dot(g, [262, 985], 48); }
  g.fillStyle = 'rgba(30,30,70,.35)'; for (let x = 97, i = 0; x < 430; i++) { const w = 46 + r() * 40, h = 50 + r() * 90; g.fillRect(x, 995 - h, w, h); x += w + 4; }
  for (let i = 0; i < 34; i++) { const x = 97 + r() * 330, v = sky === 'rain' ? 700 : 80, y = 625 + (r() * 370 + t * v) % 370; if (sky === 'rain') { g.strokeStyle = 'rgba(225,235,255,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x, y); g.lineTo(x - 5, y + 30); g.stroke(); } if (sky === 'snow') { g.fillStyle = '#fff'; dot(g, [x + Math.sin(t + i) * 12, y], 4); } }
  g.restore(); box(g, 255, 620, 14, 380, 2, '#f1ebe0', INK, 5); box(g, 92, 800, 340, 14, 2, '#f1ebe0', INK, 5); box(g, 70, 994, 384, 26, 6, '#f1ebe0', INK, 8);
  // rug, bedside lamp
  g.fillStyle = '#3f7f8c'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.ellipse(330, FLOOR + 62, 300, 44, 0, 0, 7); g.fill(); g.stroke(); g.strokeStyle = '#9fd0d0'; g.beginPath(); g.ellipse(330, FLOOR + 62, 256, 32, 0, 0, 7); g.stroke();
}
const BED = 590; // left edge
function bedBack(g) { box(g, BED + 440, FLOOR - 330, 40, 340, 12, '#8a5a3a', INK, 9); box(g, BED + 20, FLOOR - 160, 440, 90, 26, '#f4efe4', INK, 8); box(g, BED + 290, FLOOR - 206, 146, 74, 30, '#fff', INK, 8); }
function bedFront(g, lump, t) {
  const y = FLOOR - 148, b = 5 * Math.sin(t * 2.2) * lump; g.fillStyle = '#c94f5e'; g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(BED + 8, FLOOR - 50); g.lineTo(BED + 8, y + 10); g.quadraticCurveTo(BED + 40, y - 40 * lump - b, BED + 120, y - 52 * lump - b); g.quadraticCurveTo(BED + 230, y - 78 * lump - b, BED + 320, y - 40 * lump); g.lineTo(BED + 336, FLOOR - 50); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,.28)'; for (const x of [70, 160, 250]) { g.beginPath(); g.arc(BED + x, FLOOR - 95, 13, 0, 7); g.fill(); }
  box(g, BED, FLOOR - 66, 470, 46, 10, '#a66d45', INK, 9); for (const x of [6, 432]) box(g, BED + x, FLOOR - 24, 34, 30, 5, '#8a5a3a', INK, 7);
}
function sleeper(g, t, stir = 0) { face(g, { ...HERO, dir: -1, x: BED + 338, y: FLOOR - 208 - stir * 12 + 3 * Math.sin(t * 2.2), s: 1.2, rot: 0.75 - stir * 0.45 }); }

// Dog comes in from the left with the leash, sits by the bed. Returns joints.
const STOP = 330;
function arrive(q, t, k, o = {}) {
  const x = lerp(-170, STOP, ease(k)), sit = ease(prog(k, 0.88, 1));
  return dog(q, { x, y: FLOOR + 38, s: 1.22, dir: 1, t, leash: true, wag: lerp(0.4, 1, sit), pose: mixDog(dogWalk(x / 34, 1), dogSit(), sit), tilt: -0.16 * sit, ...o });
}

const inRoom = (g, cam, sky, t, draw) => { E.layer(g, cam, 1, q => { room(q, sky, t); draw(q); }); g.fillStyle = TINT[sky]; g.fillRect(0, 0, W, H); };

function opening(g, t, T) {
  const cam = { x: move(t, 0, 5, -20, 14), y: 0, z: lerp(1.12, 1.02, ease(prog(t, 0, 4.5))) }; let d;
  inRoom(g, cam, 'dawn', t, q => {
    bedBack(q); const no = prog(t, 2.3, 2.6) * (1 - prog(t, 3.7, 4)); sleeper(q, t, no * 0.5); bedFront(q, 1, t);
    const sad = ease(prog(t, 3.0, 3.5)); d = arrive(q, t, prog(t, -1.0, 1.6), { wag: t < 3 ? (t > 1.6 ? 1 : 0.4) : 1 - sad, tilt: t > 1.6 ? lerp(-0.16, 0.42, sad) : 0, ears: t > 1.6 && t < 3 ? 0.25 : 0 });
  });
  return { vignette: 0.45, over: () => {
    E.hud(g, [T.him, '0'], [T.dog, t < 1.7 ? '0' : '1'], t > 1.7 && t < 2.1 ? 1 - (t - 1.7) / 0.4 : 0);
    caption(g, [{ text: T.hook1, size: 110, color: '#ff5a4f' }, { text: T.hook2, size: 118, color: '#ffc53d' }], t, 0, 4.95, 375);
    bubble(g, T.no1, t, 2.35, 4.6, 780, 900, [905, FLOOR - 310], { size: 74 });
  } };
}

const DAYS = [['rain', 'no2', 23], ['snow', 'no3', 51], ['day', 'no4', 78], ['night', 'no5', 98]];
function again(g, t, T) {
  const i = Math.min(3, Math.floor(t / 1.25)), u = t - i * 1.25, [sky, line, day] = DAYS[i], cam = { x: 0, y: 0, z: 1.04 + 0.03 * i };
  inRoom(g, cam, sky, t, q => {
    bedBack(q); sleeper(q, t, prog(u, 0.45, 0.6) * 0.5); bedFront(q, 1, t);
    arrive(q, t, prog(u, -0.35, 0.42), { wag: 0.9 - 0.25 * i, tilt: u > 0.8 ? 0.1 + 0.12 * i : -0.12 });
    if (sky === 'rain' && u > 0.35) for (let j = 0; j < 8; j++) { const k = (t * 1.8 + j / 8) % 1; q.fillStyle = `rgba(190,220,255,${0.9 * (1 - k)})`; dot(q, [STOP - 70 + j * 24, FLOOR - 90 + k * 120], 6); }
    if (sky === 'snow') { q.fillStyle = '#fff'; for (const [x, y] of [[-50, -84], [-20, -112], [10, -136], [72, -262]]) if (u > 0.4) { dot(q, [STOP + x * 1.1, FLOOR + 30 + y * 1.12], 11); } }
  });
  if (i && u < 0.1) { g.fillStyle = `rgba(255,250,235,${0.55 * (1 - u / 0.1)})`; g.fillRect(0, 0, W, H); }
  return { vignette: 0.55, over: () => {
    E.hud(g, [T.him, '0'], [T.dog, String(day)], u < 0.3 ? 1 - u / 0.3 : 0);
    caption(g, [{ text: T.hook1, size: 110, color: '#ff5a4f' }, { text: T.hook2, size: 118, color: '#ffc53d' }], t + 1, 0, 5.95, 375);
    bubble(g, T[line], u, 0.45, 1.24, 780, 900, [905, FLOOR - 300], { size: 74 });
  } };
}

function vigil(g, t, T) {
  const up = ease(prog(t, 3.1, 3.7)), sitUp = ease(prog(t, 4.05, 4.5)), wake = ease(prog(t, 4.9, 5.2));
  const cam = { x: move(t, 0.3, 3, 0, -95) + move(t, 3.8, 4.8, 0, 100), y: move(t, 0.3, 3, 0, 70), z: lerp(1.04, 1.34, ease(prog(t, 0.3, 3))) - 0.18 * ease(prog(t, 3.8, 4.8)) }; let d, h = [905, FLOOR - 230];
  inRoom(g, cam, 'night', t, q => {
    E.glow(q, 330, FLOOR, 430, 'rgba(150,170,255,.28)'); bedBack(q);
    if (sitUp === 0) sleeper(q, t, up); else h = person(q, { ...HERO, x: BED + 270, y: FLOOR - 128, dir: -1, hipY: -10, pose: { legs: [[1.5, 1.5], [1.5, 1.5]], arms: [[0.7, 1.2], [0.5, 1]], lean: lerp(-1.1, 0.12, sitUp), head: lerp(0.5, 0.35, sitUp) } }).head;
    bedFront(q, sitUp ? 0.55 : 1, t);
    const rest = 1.5 * Math.sin(t * 2); const lie = dogLie(); lie.hip = [lie.hip[0], lie.hip[1] - rest]; // slow breathing
    d = dog(q, { x: STOP, y: FLOOR + 38, s: 1.22, dir: 1, t, leash: true, sleep: t < 4.9, wag: wake, ears: wake * 0.35, tilt: -0.14 * wake, pose: mixDog(mixDog(dogSit(), lie, ease(prog(t, 0.1, 0.9))), dogSit(), wake) });
    if (t > 1 && t < 4.8) for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; q.save(); q.globalAlpha = Math.sin(k * Math.PI); q.font = `900 ${34 + k * 34}px Rubik`; q.fillStyle = '#cfd6ff'; q.fillText('z', d.head[0] + 40 + k * 60, d.head[1] - 70 - k * 120); q.restore(); }
  });
  E.glow(g, 260, 800, 700, 'rgba(120,140,255,.18)');
  return { vignette: 0.8, over: () => {
    E.hud(g, [T.him, '0'], [T.dog, '99']); const scr = p => [W / 2 + (p[0] - W / 2 - cam.x) * cam.z, GROUND - 200 + (p[1] - (GROUND - 200) - cam.y) * cam.z], k = scr(h);
    caption(g, [{ text: T.wait1, size: 118 }, { text: T.wait2, size: 112, color: '#ffc53d' }], t, 0.5, 3.95, 380);
    bubble(g, T.ok, t, 4.35, 5.95, 640, k[1] - 330, [k[0] - 6, k[1] - 125], { size: 88 });
  } };
}

// Running: the set scrolls, the runners hold the frame.
function runners(q, t, cx, v, o = {}) {
  const x = cx + 60, ph = t * v / 78, p = walk(ph, 1.25); p.arms = [[-0.7 * Math.sin(ph), 1.2 - 0.6 * Math.sin(ph)], [0.75, 1.35]]; p.lean = 0.2;
  const h = person(q, { ...HERO, x: x - 170, y: FLOOR - Math.abs(Math.sin(ph)) * 16, dir: 1, pose: p }), dp = t * v / 40, bounce = Math.abs(Math.sin(dp)) * 24;
  const d = dog(q, { x: x + 175, y: FLOOR + 34 - bounce, s: 1.18, dir: 1, t, wag: 1, ears: 0.55 + 0.25 * Math.sin(dp * 2), pose: dogWalk(dp, 1.25), tilt: -0.12, ...o });
  strap(q, [h.hand2, [(h.hand2[0] + d.collar[0]) / 2, Math.max(h.hand2[1], d.collar[1]) + 50], d.collar], 8);
  if (o.dust !== false) for (let i = 0; i < 6; i++) { const k = (t * 2.4 + i / 6) % 1; q.fillStyle = `rgba(255,246,225,${0.55 * (1 - k)})`; dot(q, [x - 210 - k * 170, FLOOR + 6 - k * 34], 10 + k * 20); }
  return { h, d };
}
const RUNS = [['gold', 'run1', 2], ['rain', 'run2', 2], ['day', 'run3', 5], ['night', 'run4', 2]];
const HIM = i => [1, 30, 200, 700][i];
function run(g, t, T) {
  const i = Math.min(3, Math.floor(t / 1.26)), u = t - i * 1.26, [set, label, seed] = RUNS[i], v = 560;
  const cam = { x: -340 + v * u, y: 0, z: 1.02 + 0.05 * Math.sin(prog(u, 0, 1.26) * Math.PI) };
  E.drawStreet(g, cam, E.lot(set, seed), q => { if (set === 'gold' || set === 'day') E.rays(q, 760, 820, 1200, 14, t * 0.1, 'rgba(255,245,200,1)', 0.5); });
  E.layer(g, cam, 1, q => { if (set === 'night') { q.fillStyle = '#eef2ff'; q.beginPath(); q.ellipse(W / 2 + cam.x, GROUND + 70, 1500, 56, 0, 0, 7); q.fill(); } runners(q, t, W / 2 + cam.x - 60, v); });
  if (set === 'rain') E.rain(g, t, 170, 0.12); if (set === 'night') E.drift(g, t, { n: 120, speed: 300 });
  const fl = i ? prog(u, 0, 0.1) : prog(u, 0, 0.25); if (fl < 1) { g.fillStyle = `rgba(255,250,235,${(i ? 0.5 : 0.95) * (1 - fl)})`; g.fillRect(0, 0, W, H); }
  return { vignette: 0.4, over: () => { const n = HIM(i); E.hud(g, [T.him, String(n)], [T.dog, String(99 + n)], i ? 1 - prog(u, 0, 0.3) : 0); caption(g, [{ text: T[label], size: 190, color: i ? '#fff' : '#ffc53d' }], u, i ? 0.02 : 0, 1.25, 430); } };
}

function old(g, t, T) { // the dog slows, sits down in the road; he comes back with the wagon
  const cam = { x: 0, y: move(t, 0.3, 2, 0, 20), z: lerp(1.04, 1.16, ease(prog(t, 0, 2.4))) }; let h, d;
  E.drawStreet(g, cam, E.lot('gold', 5), q => { q.fillStyle = '#fff1c4'; dot(q, [800, 900], 84); E.glow(q, 800, 900, 460, 'rgba(255,220,140,.8)'); });
  const down = ease(prog(t, 0.7, 1.3)), lift = ease(prog(t, 2.35, 2.9));
  E.layer(g, cam, 1, q => {
    const wx = move(t, 1.0, 1.85, 1300, 420); if (t > 0.95) E.wagon(q, wx, FLOOR + 40, wx / 32, 1.1);
    const dx = lerp(move(t, 0, 0.9, 130, 240), 420, lift), dy = lerp(FLOOR + 40, FLOOR - 78, lift) - Math.sin(lift * Math.PI) * 130;
    d = dog(q, { x: dx, y: dy, s: 1.16, dir: 1, t, old: 1, wag: t < 2 ? 0.1 : 0.9, tilt: t < 1.5 ? 0.3 * down : lerp(0.3, -0.18, ease(prog(t, 1.7, 2.1))), pose: mixDog(mixDog(dogWalk(dx / 40, 0.6), dogLie(), down), dogSit(), lift) });
    if (lift > 0) { q.save(); q.beginPath(); q.rect(0, FLOOR - 88, W, 200); q.clip(); E.wagon(q, wx, FLOOR + 40, wx / 32, 1.1); q.restore(); }
    const hx = t < 0.95 ? lerp(420, 1330, prog(t, 0, 0.95)) : wx + 340, kneel = ease(prog(t, 1.75, 2.1)) * (1 - ease(prog(t, 2.6, 3)));
    const ph = hx / 78, push = walk(ph, 1.1); if (t > 0.95) push.arms = [[1.1, 1.3], [1.0, 1.25]]; const p0 = mix(push, { ...stand(t), head: 0.2 }, ease(prog(t, 1.7, 1.9)));
    h = person(q, { ...HERO, x: hx - 60 * ease(prog(t, 1.75, 2.1)), y: FLOOR, dir: t < 0.95 ? 1 : -1, pose: mix(p0, { legs: [[1.2, -0.1], [0.1, -1.15]], arms: [[1.0, 1.25], [0.8, 1.1]], lean: 0.4, head: 0.1 }, kneel) });
    if (t > 2.9) for (let i = 0; i < 3; i++) { const k = prog(t, 2.9 + i * 0.15, 3.7 + i * 0.15); if (k > 0 && k < 1) heart(q, d.head[0] - 30 + i * 36, d.head[1] - 70 - k * 150, 20, 1 - k); }
  });
  return { vignette: 0.45, over: () => {
    E.hud(g, [T.him, (999 + (t > 0.4 ? 1 : 0)).toLocaleString('en-US')], [T.dog, '1,099']); caption(g, [{ text: T.old, size: 150 }], t, 0.05, 3.45, 400);
    const k = [W / 2 + (h.head[0] - W / 2 - cam.x) * cam.z, GROUND - 200 + (h.head[1] - (GROUND - 200) - cam.y) * cam.z]; bubble(g, T.turn, t, 1.85, 3.45, 690, 660, [k[0], k[1] - 130], { size: 96 });
  } };
}

function heart(g, x, y, s, a) { g.save(); g.translate(x, y); g.scale(s / 16, s / 16); g.globalAlpha = Math.min(1, a * 2.5); g.beginPath(); g.moveTo(0, 14); g.bezierCurveTo(-26, -4, -14, -24, 0, -10); g.bezierCurveTo(14, -24, 26, -4, 0, 14); g.closePath(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); g.fillStyle = '#ff5a6e'; g.fill(); g.restore(); }

function ending(g, t, T) {
  const v = 250, cam = { x: -430 + v * t, y: 0, z: lerp(1.12, 1.0, ease(prog(t, 0, 1.6))) }, cx = W / 2 + cam.x;
  E.drawStreet(g, cam, E.lot('gold', 2), q => { E.rays(q, 560, 860, 1500, 18, t * 0.09, 'rgba(255,243,190,1)', 0.6); q.fillStyle = '#fff3c4'; dot(q, [560, 860], 110); });
  E.layer(g, cam, 1, q => {
    const ph = t * v * 2 / 78, p = walk(ph, 1.05); p.arms = [[-0.6 * Math.sin(ph), 0.9 - 0.5 * Math.sin(ph)], [-0.75, -0.95]]; p.lean = 0.24;
    const wx = cx - 250, bump = Math.abs(Math.sin(t * Math.PI / BEAT)) * 9, h = person(q, { ...HERO, x: cx + 190, y: FLOOR - Math.abs(Math.sin(ph)) * 14, dir: 1, pose: p });
    dog(q, { x: wx, y: FLOOR - 74 - bump, s: 1.2, dir: 1, t, old: 1, wag: 1, ears: 0.7 + 0.3 * Math.sin(t * 14), tilt: -0.24, pose: dogSit() });
    E.wagon(q, wx, FLOOR + 40 - bump * 0.4, cx / 32, 1.12); q.strokeStyle = INK; q.lineCap = 'round'; for (const [w, c] of [[17, INK], [8, '#c9ccda']]) { q.strokeStyle = c; q.lineWidth = w; q.beginPath(); q.moveTo(wx + 172, FLOOR - 40); q.lineTo(h.hand2[0], h.hand2[1]); q.stroke(); }
    for (let i = 0; i < 4; i++) { const k = (t * 0.55 + i / 4) % 1; heart(q, wx + 20 - k * 190, FLOOR - 330 - k * 190 + Math.sin(k * 9 + i) * 22, 20 + (i % 2) * 8, 1 - k); }
  });
  E.drift(g, t, { n: 46, speed: 60, color: '#fff0b8', up: true, size: 5 });
  return { vignette: 0.35, over: () => { E.hud(g, [T.him, '1,001'], [T.dog, '1,100']); caption(g, [{ text: T.end1, size: 100 }, { text: T.end2, size: 124, color: '#ffc53d' }], t, 0.25, 99, 385); } };
}

export const SCENES = [[0, opening], [5, again], [10, vigil], [16, run], [21, old], [24.5, ending]];
export function draw(g, frame, story) {
  const t = frame / story.fps; let i = SCENES.length - 1; while (SCENES[i][0] > t) i--;
  const [t0, scene] = SCENES[i], local = t - t0; g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const look = scene(g, local, story.text); E.finish(g, frame, { ...look, handle: story.handle }); look.over();
  if (i && i !== 3 && local < 0.12) { g.fillStyle = `rgba(255,250,235,${0.45 * (1 - local / 0.12)})`; g.fillRect(0, 0, W, H); }
}
