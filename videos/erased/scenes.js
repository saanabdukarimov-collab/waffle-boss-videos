import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, clamp, prog, move, ease, lerp, outBack, person, face, walk, stand, mix, caption, bubble, box, rr, dot, font } = E;

const HERO = { hat: '#7b6550', top: '#8d7768', topShade: '#6f5c50', pants: '#4b4554', patches: true, s: 1.2 };
const COUCH = 330, SEAT = -112;
// [part, when the eraser hits it, share of him left afterwards, excuse text, bubble start]
const RUBS = [['legF', 2.3, 82, 'x1', 0.9], ['legB', 4.4, 64, 'x2', 3.2], ['armB', 6.2, 46, 'x3', 5.0], ['armF', 8.0, 28, 'x4', 6.8], ['torso', 9.6, 8, 'x5', 8.5]];
const BEAT = 60 / 95.2, DRAWS = [['torso', 0], ['armB', 1], ['armF', 2], ['legB', 3], ['legF', 4]].map(([p, n]) => [p, 16 + n * BEAT]);
const RUB = 0.6;

function parts(t) {
  const o = {}; for (const [p, at] of RUBS) o[p] = 1 - ease(prog(t, at, at + RUB));
  if (t >= 16) for (const [p, at] of DRAWS) o[p] = ease(prog(t, at, at + BEAT * 0.8));
  return o;
}
function percent(t) {
  let v = 100; for (const [, at, to] of RUBS) v = lerp(v, to, ease(prog(t, at, at + RUB)));
  if (t >= 16) v = lerp(8, 100, prog(t, 16, 16 + 5 * BEAT)); return Math.round(v);
}

// ---------- the sketchbook ----------
let page;
function paper() {
  if (page) return page; page = E.makeCanvas(W + 400, H + 400); const g = page.getContext('2d'), r = E.rng(8);
  g.fillStyle = '#fbf5e3'; g.fillRect(0, 0, W + 400, H + 400); g.translate(200, 200);
  g.strokeStyle = '#bcd6ea'; g.lineWidth = 4; for (let y = -160; y < H + 200; y += 92) { g.beginPath(); g.moveTo(-200, y); g.lineTo(W + 200, y); g.stroke(); }
  g.strokeStyle = '#eda3a0'; g.lineWidth = 5; g.beginPath(); g.moveTo(92, -200); g.lineTo(92, H + 200); g.stroke();
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(120,95,60,${0.03 + r() * 0.05})`; dot(g, [r() * (W + 400) - 200, r() * (H + 400) - 200], 1 + r() * 3); }
  // pencilled ground, hatching underneath
  const wob = (x0, x1, y, w) => { g.lineWidth = w; g.beginPath(); for (let x = x0; x <= x1; x += 24) g.lineTo(x, y + (r() - 0.5) * 5); g.stroke(); };
  g.strokeStyle = '#4a4a58'; g.lineCap = 'round'; wob(-200, W + 200, GROUND + 14, 9); wob(-200, W + 200, GROUND + 19, 4);
  g.strokeStyle = 'rgba(74,74,88,.28)'; g.lineWidth = 5; for (let x = -200; x < W + 200; x += 34) { g.beginPath(); g.moveTo(x, GROUND + 34 + r() * 14); g.lineTo(x - 46 - r() * 18, GROUND + 104 + r() * 40); g.stroke(); }
  return page;
}

const sk = (g, w = 8) => { g.strokeStyle = INK; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; };
function couch(g) {
  g.save(); g.translate(COUCH, GROUND + 10); sk(g, 9);
  box(g, -190, -300, 330, 230, 46, '#7fb3d9', INK, 9); box(g, -200, -118, 400, 84, 26, '#9cc8e8', INK, 9); box(g, -236, -200, 84, 180, 34, '#6aa2cc', INK, 9);
  for (const x of [-190, 160]) box(g, x, -34, 24, 36, 5, '#8b6a4e', INK, 7);
  g.lineWidth = 6; g.beginPath(); g.moveTo(-20, -285); g.lineTo(-20, -130); g.stroke(); g.restore();
}
function clock(g, x, y, ring, t) {
  g.save(); g.translate(x + (ring ? Math.sin(t * 80) * 7 : 0), y); g.rotate(ring ? Math.sin(t * 70) * 0.06 : 0);
  for (const d of [-1, 1]) { g.fillStyle = '#e2562f'; sk(g); g.beginPath(); g.arc(d * 58, -72, 30, 0, 7); g.fill(); g.stroke(); }
  box(g, -118, -66, 236, 128, 30, '#e2562f', INK, 9); box(g, -92, -42, 184, 80, 12, '#221f33', INK, 6);
  g.font = font(62); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffd36b'; g.fillText('5:00', 0, 2); g.restore();
}
function shoes(g, x, y) { for (const d of [0, 74]) { g.save(); g.translate(x + d, y - d * 0.1); sk(g); g.fillStyle = '#ffc53d'; g.beginPath(); g.moveTo(-34, -48); g.lineTo(4, -48); g.quadraticCurveTo(14, -22, 48, -18); g.quadraticCurveTo(60, -4, 48, 0); g.lineTo(-34, 0); g.closePath(); g.fill(); g.stroke(); g.fillStyle = '#fff'; g.fillRect(-32, -10, 80, 8); g.restore(); } }
function bell(g, x, y, s = 1, rot = 0) { g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); box(g, -70, -8, 140, 16, 6, '#c9ccda', INK, 6); for (const d of [-1, 1]) { box(g, d * 62 - 15, -44, 30, 88, 8, '#4b4f6b', INK, 7); box(g, d * 90 - 10, -30, 20, 60, 6, '#666b8c', INK, 6); } g.restore(); }
function book(g, x, y, open, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); sk(g);
  if (open) { g.fillStyle = '#2f8f7a'; g.beginPath(); g.moveTo(0, 26); g.lineTo(-88, 6); g.lineTo(-88, -66); g.lineTo(0, -46); g.lineTo(88, -66); g.lineTo(88, 6); g.closePath(); g.fill(); g.stroke(); }
  else { box(g, -62, -34, 124, 34, 6, '#2f8f7a', INK, 7); g.fillStyle = '#fff'; g.fillRect(-50, -24, 108, 13); }
  g.restore();
}

function eraser(g, x, y, rot, T, s = 1, label = T.eraser) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  g.fillStyle = 'rgba(20,15,40,.18)'; rr(g, -196, -72, 420, 178, 30); g.fill();
  box(g, -210, -84, 420, 168, 34, '#ff8fa3', INK, 11); g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, -192, -70, 130, 20, 10); g.fill();
  g.fillStyle = '#3452c4'; g.fillRect(-90, -79, 295, 158); g.fillStyle = '#fff'; g.fillRect(-90, -62, 295, 9); g.fillRect(-90, 53, 295, 9);
  g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(-90, -80); g.lineTo(-90, 80); g.stroke();
  g.font = font(54); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(label, 58, 3); g.restore();
}
// Pencil with its tip at x, y; rot = 0 points straight down.
function pencil(g, x, y, rot, T, s = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); sk(g, 10);
  g.fillStyle = '#f3d3a2'; g.beginPath(); g.moveTo(0, 0); g.lineTo(-40, -92); g.lineTo(40, -92); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(-15, -34); g.lineTo(15, -34); g.fill();
  box(g, -40, -560, 80, 470, 4, '#ffc53d', INK, 10); g.fillStyle = 'rgba(180,110,0,.35)'; g.fillRect(14, -554, 20, 458);
  box(g, -42, -610, 84, 52, 4, '#c9ccda', INK, 9); box(g, -40, -664, 80, 58, 18, '#ff8fa3', INK, 9);
  g.translate(-2, -325); g.rotate(-Math.PI / 2); g.font = font(50); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText(T.pencil, 0, 4); g.restore();
}
function crumbs(g, x, y, t, t0, seed) {
  const r = E.rng(seed); for (let i = 0; i < 26; i++) { const k = t - t0 - r() * 0.5, vx = (r() - 0.5) * 420, vy = -120 - r() * 260; if (k < 0 || k > 1.1) continue; g.save(); g.globalAlpha = 1 - k / 1.1; g.translate(x + vx * k, y + vy * k + 900 * k * k); g.rotate(k * 9 + i); g.fillStyle = i % 3 ? '#e37d92' : '#5b5a68'; rr(g, -9, -4, 18, 8, 4); g.fill(); g.restore(); }
}

function meter(g, pct, t) {
  const c = pct > 60 ? '#54c06b' : pct > 25 ? '#ffc53d' : '#ff5a4f', beat = pct < 30 ? 0.03 * Math.sin(t * 14) : 0;
  g.save(); g.translate(W / 2, 178); g.scale(1 + beat, 1 + beat);
  box(g, -430, -44, 860, 88, 26, '#211f33', '#fff', 6); g.font = font(44); g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillStyle = '#fff'; g.fillText('YOU', -398, 4);
  rr(g, -272, -21, 500, 42, 21); g.fillStyle = '#3b3853'; g.fill(); const w = Math.max(42, 500 * pct / 100); rr(g, -272, -21, w, 42, 21); g.fillStyle = c; g.fill(); g.fillStyle = 'rgba(255,255,255,.35)'; rr(g, -260, -15, Math.max(18, w - 24), 9, 5); g.fill();
  g.textAlign = 'right'; g.fillStyle = c; g.font = font(54); g.fillText(pct + '%', 404, 4); g.restore();
}

// ---------- the story, one continuous shot ----------
const slouch = t => ({ legs: [[1.36, 0.3], [1.2, 0.1 + 0.07 * Math.sin(t * 5)]], arms: [[0.75, 1.75], [-0.5, 0.35]], lean: -0.3, head: 0.12 });
const alarmed = t => ({ legs: [[1.36, 0.3], [1.2, 0.1]], arms: [[2.2 + 0.2 * Math.sin(t * 30), 2.7], [-2.1, -2.6 + 0.2 * Math.sin(t * 30)]], lean: -0.12, head: 0.3 });

export function draw(g, frame, story) {
  const t = frame / story.fps, T = story.text, P = parts(t), hopAt = Math.abs(Math.sin((t - 16) * Math.PI / BEAT));
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const cam = {
    x: t < 10 ? move(t, 0, 4, 20, 0) : t < 16 ? move(t, 10.2, 11.4, 0, 95) : move(t, 16, 16.8, 95, 40) * (1 - prog(t, 22, 24)),
    y: t < 16 ? move(t, 10.2, 14, 0, 70) : move(t, 16, 16.8, 70, 0),
    z: t < 10 ? lerp(1.12, 1.04, ease(prog(t, 0, 3))) : t < 16 ? move(t, 10.2, 15.5, 1.04, 1.42) : lerp(1.42, 1.04, ease(prog(t, 16, 17))),
  };
  const jolt = Math.max(0, 1 - Math.abs(t - 16.1) / 0.3) + Math.max(0, t > 23 ? 1 - (t - 23) / 0.4 : 0); cam.x += Math.sin(t * 95) * 12 * jolt;
  const dark = t < 16 ? ease(prog(t, 9.6, 11.4)) : 0, colour = ease(prog(t, 24, 24.9));
  let head, target = null, hero = null;

  E.layer(g, cam, 1, q => {
    q.drawImage(paper(), -200, -200); clock(q, 850, 760, (t > 0.2 && t < 1.1) || t > 27.1, t);
    shoes(q, 720, GROUND + 6); book(q, 930, GROUND + 6, false); if (t < 19.9 || t > 20.75) bell(q, 885, GROUND - 78);
    couch(q);
  });
  if (colour > 0) { // the pencil's stroke floods the page with colour
    g.save(); g.beginPath(); g.arc(560, GROUND - 330, colour * 1900, 0, 7); g.clip();
    E.drawStreet(g, { x: 0, y: 0, z: cam.z }, E.lot('gold', 3), q => { E.rays(q, 540, 900, 1400, 16, t * 0.08, 'rgba(255,243,190,1)', 0.6); q.fillStyle = '#fff3c4'; dot(q, [540, 900], 90); }); g.restore();
    if (colour < 1) { g.strokeStyle = INK; g.lineWidth = 14; g.beginPath(); g.arc(560, GROUND - 330, colour * 1900, 0, 7); g.stroke(); }
  }

  E.layer(g, cam, 1, q => {
    if (t < 10.2) {
      const now = RUBS.find(([, at]) => t >= at - 0.2 && t < at + RUB + 0.35), pose = now ? mix(slouch(t), alarmed(t), Math.min(1, prog(t, now[1] - 0.2, now[1]) , 1 - prog(t, now[1] + RUB, now[1] + RUB + 0.35))) : slouch(t);
      hero = person(q, { ...HERO, x: COUCH - 20, y: GROUND + 10, dir: 1, hipY: SEAT, parts: P, pose }); head = hero.head;
      const at = { legF: [470, GROUND - 60], legB: [455, GROUND - 60], armB: [250, GROUND - 190], armF: [405, GROUND - 195], torso: [300, GROUND - 165] };
      RUBS.forEach(([p, t0], i) => {
        if (t > t0 - 0.35 && t < t0 + RUB + 0.4) { const inn = ease(prog(t, t0 - 0.35, t0)), out = ease(prog(t, t0 + RUB, t0 + RUB + 0.4)), rub = inn === 1 && !out ? Math.sin((t - t0) * 48) * 58 : 0, [ax, ay] = at[p]; target = [ax + 165 + rub + (1 - inn + out) * 700, ay - 30 - (1 - inn + out) * 900, -0.32 + rub * 0.002]; }
        crumbs(q, at[p][0], at[p][1], t, t0 + 0.08, i + 5);
      });
    } else if (t < 16) { // only the head is left
      const k = prog(t, 10.2, 10.75), roll = prog(t, 10.75, 11.4), y0 = GROUND - 385, y = k < 1 ? lerp(y0, GROUND - 48, k * k) : GROUND - 48 - Math.abs(Math.sin(roll * Math.PI * 2)) * 50 * (1 - roll);
      const x = lerp(250, 620, ease(prog(t, 10.2, 11.4))), shake = t > 12.2 && t < 14 ? Math.sin(t * 60) * 4 : 0, brave = outBack(prog(t, 14.25, 14.55));
      q.fillStyle = 'rgba(10,8,30,.28)'; q.beginPath(); q.ellipse(x, GROUND + 14, 58, 11, 0, 0, 7); q.fill();
      face(q, { ...HERO, x: x + shake, y: y - 26 * Math.sin(Math.PI * clamp(brave)), s: 1.2, rot: (1 - ease(prog(t, 10.2, 11.4))) * -6.28 + 0.12 * (1 - prog(t, 14.2, 14.5)) }); head = [x, y];
      if (t > 11) { const inn = ease(prog(t, 11, 11.8)), back = ease(prog(t, 14.5, 15.4)); target = [lerp(1300, 800, inn) + back * 90, lerp(500, GROUND - 390, inn) + Math.sin(t * 4) * 12 - back * 60, -0.35 + 0.05 * Math.sin(t * 3)]; }
    } else {
      const x = 620, legs = Math.max(P.legF, P.legB), full = t > 16 + 5 * BEAT; let pose = stand(t), extra = {};
      if (full && t < 19.95) pose = walk(t * 15, 1.1);
      else if (t >= 19.95 && t < 20.75) { const l = Math.abs(Math.sin((t - 19.95) * Math.PI / BEAT)); pose = { ...stand(t), arms: [[lerp(0.6, 2.85, l), lerp(2.2, 3.05, l)], [lerp(0.5, 2.7, l), lerp(2.1, 3, l)]] }; extra.bell = 1; }
      else if (t >= 20.75 && t < 21.5) { pose = { ...stand(t), arms: [[0.6, 1.6], [0.5, 1.5]], head: 0.25 }; extra.book = 1; }
      else if (t >= 21.5 && t < 22.35) pose = { ...stand(t), arms: [[2.4, 2.8], [-0.3, 0]], head: -0.25, lean: -0.05 };
      else if (t >= 22.35 && t < 24) { const sw = ease(prog(t, 22.85, 23.05)); pose = { ...stand(t), legs: [[0.4, 0.1], [-0.4, -0.55]], arms: [[lerp(2.9, 1.2, sw), lerp(3, 1.3, sw)], [lerp(2.6, 1.05, sw), lerp(2.8, 1.2, sw)]], lean: lerp(-0.15, 0.25, sw) }; }
      else if (t >= 24) { const a = Math.sin(t * 11) * 0.08; pose = { ...stand(t), arms: [[2.5 + a, 2.8 + a], [-0.7, 0.9]] }; }
      const hip = full ? undefined : lerp(P.torso > 0 ? -24 : -24, -186, ease(legs)), y = GROUND + 14 - (!full || t > 24 ? hopAt * 26 : 0);
      if (P.torso <= 0.02) { face(q, { ...HERO, x, y: GROUND - 48 - hopAt * 40, s: 1.2 }); head = [x, GROUND - 48]; }
      else { hero = person(q, { ...HERO, x, y, dir: 1, parts: P, hipY: hip, pose }); head = hero.head; }
      if (extra.bell) bell(q, (hero.hand[0] + hero.hand2[0]) / 2, hero.hand[1], 0.95); if (extra.book) book(q, hero.hand[0] + 12, hero.hand[1] - 8, true, 0.8);
      if (!full) { // the pencil draws each part on the beat
        const i = DRAWS.findLastIndex(([, at]) => t >= at), [p, at] = DRAWS[i], k = prog(t, at, at + BEAT * 0.8), H0 = head[1];
        const path = { torso: [[x, H0 + 60], [x, H0 + 190]], armB: [[x, H0 + 90], [x - 70, H0 + 225]], armF: [[x, H0 + 90], [x + 75, H0 + 225]], legB: [[x, GROUND - 190], [x - 45, GROUND]], legF: [[x, GROUND - 190], [x + 60, GROUND]] }[p];
        pencil(q, lerp(path[0][0], path[1][0], k) + Math.sin(t * 60) * 5, lerp(path[0][1], path[1][1], k), 0.62, T, 0.95);
        E.glow(q, x, GROUND - 170, 330, 'rgba(255,200,80,.5)');
      } else if (t < 22.35) { const k = ease(prog(t, 21.6, 22.35)); pencil(q, lerp(1000, hero.hand[0], k), lerp(-250, hero.hand[1] + 60, k), lerp(0.62, 0.1, k), T, 0.85); }
      else if (t < 24) { const sw = ease(prog(t, 22.85, 23.05)); pencil(q, hero.hand[0] + lerp(20, -90, sw), hero.hand[1] + lerp(110, 10, sw), lerp(0.1, 1.5, sw), T, 0.85); }
      else pencil(q, hero.hand[0] - 50, hero.hand[1] + 75, 0.62, T, 0.72);
      if (t > 21.3 && t < 24.4) { // it comes back
        const inn = ease(prog(t, 21.3, 21.9)), rush = ease(prog(t, 22.7, 23)), f = Math.max(0, t - 23.0);
        target = f > 0 ? [900 + 900 * f, GROUND - 330 - 1300 * f + 700 * f * f, -0.35 + 11 * f] : [lerp(lerp(1500, 930, inn), 905, rush) + (t < 22.7 ? Math.sin(t * 5) * 10 : 0), lerp(lerp(200, GROUND - 620, inn), GROUND - 330, rush), -0.35];
        if (f > 0 && f < 0.35) { E.glow(q, 850, GROUND - 330, 500, `rgba(255,240,180,${1 - f / 0.35})`); sk(q, 12); q.strokeStyle = '#ffc53d'; for (let i = 0; i < 10; i++) { const a = i * 0.63, r0 = 90 + f * 500; q.beginPath(); q.moveTo(850 + Math.cos(a) * r0, GROUND - 330 + Math.sin(a) * r0); q.lineTo(850 + Math.cos(a) * (r0 + 70), GROUND - 330 + Math.sin(a) * (r0 + 70)); q.stroke(); } crumbs(q, 850, GROUND - 330, t, 23, 31); }
      }
    }
    if (target && t < 10.2) eraser(q, ...target, T);
  });
  if (dark > 0) { // the room closes in around the head
    const x = W / 2 + (620 - W / 2 - cam.x) * cam.z, y = GROUND - 200 + (GROUND - 60 - (GROUND - 200) - cam.y) * cam.z, f = g.createRadialGradient(x, y, 120, x, y, 900);
    f.addColorStop(0, 'rgba(14,10,40,.05)'); f.addColorStop(0.5, `rgba(14,10,40,${0.72 * dark})`); f.addColorStop(1, `rgba(14,10,40,${0.88 * dark})`); g.fillStyle = f; g.fillRect(0, 0, W, H);
  }
  let tip = null; if (target && t >= 10.2) { E.layer(g, cam, 1, q => eraser(q, ...target, T)); tip = target; }
  if (t > 24.3) E.confetti(g, t, 24.3);
  E.finish(g, frame, { vignette: lerp(0.12, 0.6, dark), handle: t > 24 || dark > 0.5 ? story.handle : null });
  if (story.handle && t <= 24 && dark <= 0.5) { g.save(); g.globalAlpha = 0.35; g.font = font(30); g.fillStyle = INK; g.textAlign = 'center'; g.fillText(story.handle, W / 2, 1800); g.restore(); }
  const flash = t >= 16 && t < 16.25 ? 0.85 * (1 - (t - 16) / 0.25) : t >= 23 && t < 23.18 ? 0.6 * (1 - (t - 23) / 0.18) : 0;
  if (flash) { g.fillStyle = `rgba(255,252,240,${flash})`; g.fillRect(0, 0, W, H); }

  const scr = p => [W / 2 + (p[0] - W / 2 - cam.x) * cam.z, GROUND - 200 + (p[1] - (GROUND - 200) - cam.y) * cam.z], h = scr(head);
  meter(g, percent(t), t);
  caption(g, [{ text: T.hook1, size: 124 }, { text: T.hook2, size: 134, color: '#ff5a4f' }], t, 0, 9.9, 380);
  for (const [, at, , key, from] of RUBS) bubble(g, T[key], t, from, at + 0.15, 340, 780, [h[0] + 10, h[1] - 125], { size: 66 });
  caption(g, [{ text: T.left, size: 150, color: '#ff5a4f' }], t, 10.8, 13.9, 390);
  if (tip && t < 16) { const s = scr(tip); bubble(g, T.tempt, t, 11.9, 13.9, 640, 640, [s[0], s[1] - 120], { dark: true, size: 74 }); }
  bubble(g, T.no, t, 14.5, 15.9, 430, 900, [h[0], h[1] - 150], { size: 130 });
  caption(g, [{ text: T.small1, size: 112 }, { text: T.small2, size: 140, color: '#ffc53d' }], t, 16.15, 21.3, 380);
  if (tip && t > 16) { const s = scr(tip); bubble(g, T.skip, t, 21.75, 22.7, 700, 430, [s[0], s[1] - 105], { dark: true, size: 78 }); }
  bubble(g, T.never, t, 22.1, 22.95, 330, 690, [h[0], h[1] - 140], { size: 70 });
  caption(g, [{ text: T.end1, size: 134, color: '#ffc53d' }, { text: T.end2, size: 118 }], t, 24.25, 99, 380);
}
