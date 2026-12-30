// Drawing toolkit for the stickman shorts: easing, camera, characters, text, street sets.
export const W = 1080, H = 1920, GROUND = 1380, INK = '#1b1a26';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, k) => a + (b - a) * k;
export const prog = (t, a, b) => clamp((t - a) / (b - a));
export const ease = k => k * k * (3 - 2 * k);
export const outBack = k => 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2);
export const move = (t, a, b, from, to) => lerp(from, to, ease(prog(t, a, b)));
export function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}

export function rr(g, x, y, w, h, r) { g.beginPath(); g.roundRect(x, y, w, h, r); }

export function box(g, x, y, w, h, r, fill, stroke = INK, lw = 7) {
  rr(g, x, y, w, h, r);
  if (fill) { g.fillStyle = fill; g.fill(); }
  if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); }
}

export function glow(g, x, y, r, color, alpha = 1) {
  const f = g.createRadialGradient(x, y, 0, x, y, r);
  f.addColorStop(0, color); f.addColorStop(1, 'rgba(0,0,0,0)');
  g.save(); g.globalCompositeOperation = 'screen'; g.globalAlpha *= alpha;
  g.fillStyle = f; g.fillRect(x - r, y - r, 2 * r, 2 * r); g.restore();
}

export function rays(g, x, y, r, n, rot, color, alpha) {
  g.save(); g.translate(x, y); g.rotate(rot); g.globalAlpha *= alpha;
  const f = g.createRadialGradient(0, 0, 0, 0, 0, r);
  f.addColorStop(0, color); f.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = f; g.beginPath();
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2, d = Math.PI / n / 1.9;
    g.moveTo(0, 0); g.lineTo(Math.cos(a - d) * r, Math.sin(a - d) * r);
    g.lineTo(Math.cos(a + d) * r, Math.sin(a + d) * r); g.closePath();
  }
  g.fill(); g.restore();
}

// Draw a layer through the camera. depth 0 = pinned to the lens, 1 = the actors' plane.
export function layer(g, cam, depth, draw) {
  g.save();
  const z = 1 + (cam.z - 1) * depth;
  g.translate(W / 2, GROUND - 200); g.scale(z, z);
  g.translate(-W / 2 - cam.x * depth, -(GROUND - 200) - cam.y * depth);
  draw(g); g.restore();
}

// ---------- characters ----------
// First k (0..1) of a polyline's length: lets a limb be rubbed out from its far end, or drawn in.
function cut(pts, k) {
  const len = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); let left = len.reduce((a, b) => a + b, 0) * k; const out = [pts[0]];
  for (let i = 0; i < len.length && left > 0; i++) { const q = Math.min(1, left / len[i]); out.push([lerp(pts[i][0], pts[i + 1][0], q), lerp(pts[i][1], pts[i + 1][1], q)]); left -= len[i]; }
  return out;
}

const fk = (x, y, a, l, dir) => [x + Math.sin(a) * l * dir, y + Math.cos(a) * l];

export function limb(g, pts, w, color, shade) {
  const path = (dx = 0) => {
    g.beginPath(); pts.forEach((p, i) => g[i ? 'lineTo' : 'moveTo'](p[0] + dx, p[1]));
  };
  g.lineCap = g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = w + 13; path(); g.stroke();
  g.strokeStyle = shade; g.lineWidth = w; path(); g.stroke();
  g.strokeStyle = color; g.lineWidth = w * 0.62; path(-w * 0.14); g.stroke();
}

export const stand = (t = 0) => {
  const b = Math.sin(t * 3) * 0.03;
  return { legs: [[0.13, 0.05], [-0.13, -0.17]], arms: [[0.18 + b, 0.35], [-0.22 - b, -0.05]], lean: 0.02, head: 0 };
};

export function walk(phase, amp = 1) {
  const leg = p => {
    const th = 0.58 * amp * Math.sin(p), bend = 0.1 + 0.85 * amp * Math.max(0, Math.cos(p));
    return [th, th - bend];
  };
  const arm = p => { const u = -0.62 * amp * Math.sin(p); return [u, u + 0.3 + 0.5 * amp]; };
  return { legs: [leg(phase), leg(phase + Math.PI)], arms: [arm(phase), arm(phase + Math.PI)], lean: 0.05 + 0.12 * (amp - 0.6), head: 0 };
}

export function mix(a, b, k) {
  const m = (p, q) => p.map((v, i) => Array.isArray(v) ? m(v, q[i]) : lerp(v, q[i], k));
  return { legs: m(a.legs, b.legs), arms: m(a.arms, b.arms), lean: lerp(a.lean, b.lean, k), head: lerp(a.head, b.head, k) };
}

/* o: {x, y, s, dir, pose, skin, shade, top, topShade, pants, apron, hat, hair, tie, bag, hold, blink}
   Angles are measured from straight down, positive = towards `dir`. Returns joint positions.
   parts: {legF, legB, armF, armB, torso} 0..1 draws a partly erased body; hipY overrides the hip height. */
export function person(g, o) {
  const { x, s = 1, dir = 1, pose } = o, y = o.y ?? GROUND;
  const skin = o.skin || '#ffffff', shade = o.shade || '#c9cede';
  const L = { th: 86, sh: 88, to: 128, ua: 66, fa: 64 };
  const legs = pose.legs.map(([a, b]) => {
    const k = fk(0, 0, a, L.th, dir); return [[0, 0], k, fk(k[0], k[1], b, L.sh, dir)];
  });
  const hipY = o.hipY ?? -Math.max(...legs.map(l => l[2][1])) - 12, part = k => o.parts?.[k] ?? 1;
  const at = p => [p[0], p[1] + hipY];
  const sh = [Math.sin(pose.lean) * L.to * dir, hipY - Math.cos(pose.lean) * L.to];
  const arms = pose.arms.map(([a, b]) => {
    const q = [sh[0], sh[1] + 16], k = fk(q[0], q[1], a, L.ua, dir); return [q, k, fk(k[0], k[1], b, L.fa, dir)];
  });
  const ha = pose.lean + pose.head, big = o.big || 1;
  const head = [sh[0] + Math.sin(ha) * 56 * big * dir, sh[1] - Math.cos(ha) * 50 * big];

  g.save(); g.translate(x, y);
  g.fillStyle = 'rgba(10,8,30,.28)'; g.beginPath(); g.ellipse(0, 2, 88 * s, 15 * s, 0, 0, 7); g.fill();
  g.scale(s, s);
  const sleeve = o.top || skin, sleeveS = o.topShade || o.top || shade;
  const pants = o.pants || skin, pantsS = o.pants || shade;
  const drawArm = (a, k) => {
    if (k <= 0) return; limb(g, cut(a, k), 25, sleeve, sleeveS);
    if (o.top && k === 1) { g.fillStyle = INK; dot(g, a[2], 18); g.fillStyle = skin; dot(g, a[2], 12.5); }
  };
  const drawLeg = (l, k) => {
    if (k <= 0) return;
    const p = l.map(at), f = p[2];
    limb(g, cut([...p, [f[0] + 20 * dir, f[1]]], k), 27, pants, pantsS);
  };
  drawArm(arms[1], part('armB')); if (o.holdBack) held(g, arms[1][2], o.holdBack, dir);
  drawLeg(legs[1], part('legB')); drawLeg(legs[0], part('legF'));
  if (part('torso') > 0) limb(g, cut([sh, [0, hipY]], part('torso')), 38, sleeve, sleeveS);
  if (o.tie) {
    g.fillStyle = o.tie; g.beginPath(); g.moveTo(sh[0] + 10 * dir, sh[1] + 8);
    g.lineTo(sh[0] + 19 * dir, sh[1] + 70); g.lineTo(sh[0] + 8 * dir, sh[1] + 84); g.lineTo(sh[0], sh[1] + 66); g.fill();
  }
  if (o.patches && part('torso') === 1) {
    g.save(); g.translate(0, hipY); g.rotate(pose.lean * dir); g.strokeStyle = INK; g.lineWidth = 4;
    for (const [px, py, c, r] of [[-13, -44, '#e0a83f', 0.15], [0, -88, '#4f8f8a', -0.12]]) { g.save(); g.translate(px * dir, py); g.rotate(r); g.fillStyle = c; g.fillRect(-9, -9, 19, 19); g.strokeRect(-9, -9, 19, 19); g.restore(); }
    g.restore();
  }
  if (o.apron) {
    g.save(); g.translate(0, hipY); g.rotate(pose.lean * dir);
    g.beginPath(); g.moveTo(-6 * dir, -98); g.lineTo(27 * dir, -98); g.lineTo(34 * dir, 46); g.lineTo(-20 * dir, 46); g.closePath();
    g.fillStyle = o.apron; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.lineJoin = 'round'; g.stroke();
    g.beginPath(); g.moveTo(-23 * dir, -28); g.lineTo(31 * dir, -28); g.stroke();
    g.restore();
  }
  face(g, { ...o, x: head[0], y: head[1], s: big, rot: ha * dir });
  if (o.hold) held(g, arms[0][2], o.hold, dir);
  drawArm(arms[0], part('armF'));
  g.restore();
  const out = p => [x + p[0] * s, y + p[1] * s];
  return { head: out(head), hand: out(arms[0][2]), hand2: out(arms[1][2]) };
}

// Just a head, with whatever it wears.
export function face(g, o) {
  const dir = o.dir || 1, skin = o.skin || '#ffffff', shade = o.shade || '#c9cede';
  g.save(); g.translate(o.x, o.y); g.rotate(o.rot || 0); g.scale(o.s, o.s);
  if (o.hair) { g.fillStyle = INK; dot(g, [-8 * dir, -8], 53); g.fillStyle = o.hair; dot(g, [-8 * dir, -8], 46); }
  g.fillStyle = INK; dot(g, [0, 0], 49);
  const f = g.createRadialGradient(-12, -16, 6, 0, 0, 46);
  f.addColorStop(0, skin); f.addColorStop(0.55, skin); f.addColorStop(1, shade);
  g.fillStyle = f; dot(g, [0, 0], 42);
  if (o.glasses) {
    g.fillStyle = INK; for (const x of [2, 30]) { rr(g, x * dir - 13, -13, 26, 19, 7); g.fill(); }
    g.fillRect(Math.min(-34 * dir, 34 * dir), -11, 68, 6); g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(-1 + 2 * dir, -9, 7, 4); g.fillRect(-1 + 30 * dir, -9, 7, 4);
  }
  if (o.hat) hat(g, o.hat, dir);
  g.restore();
}

export function dot(g, p, r) { g.beginPath(); g.arc(p[0], p[1], r, 0, 7); g.fill(); }

function hat(g, kind, dir) {
  g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round';
  if (kind === 'chef') {
    g.fillStyle = '#ffc53d';
    g.beginPath(); g.moveTo(-34, -32); g.lineTo(-38, -64);
    g.bezierCurveTo(-74, -78, -56, -118, -28, -106); g.bezierCurveTo(-14, -134, 24, -130, 28, -106);
    g.bezierCurveTo(60, -116, 72, -76, 38, -64); g.lineTo(34, -32); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = '#e2562f'; rr(g, -39, -46, 78, 20, 7); g.fill(); g.stroke();
  } else if (kind === 'top') {
    g.fillStyle = '#2d2b3d'; rr(g, -34, -104, 68, 70, 6); g.fill(); g.stroke();
    g.fillStyle = '#8b2f3f'; g.fillRect(-31, -56, 62, 14); g.fillStyle = '#2d2b3d'; rr(g, -58, -42, 116, 15, 7); g.fill(); g.stroke();
  } else { // beanie / cap in the given colour
    g.fillStyle = kind; g.beginPath(); g.arc(0, -6, 45, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    rr(g, -50, -17, 100, 19, 9); g.fill(); g.stroke();
    g.fillStyle = '#fff'; g.beginPath(); g.arc(0, -56, 13, 0, 7); g.fill(); g.stroke();
  }
}

export function waffle(g, x, y, r, rot = 0) {
  g.save(); g.translate(x, y); g.rotate(rot);
  box(g, -r, -r, 2 * r, 2 * r, r * 0.4, '#f0a93b', INK, Math.max(5, r * 0.14));
  g.fillStyle = '#c87722'; const c = r * 0.42;
  for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) {
    rr(g, -r * 0.78 + i * r * 0.56, -r * 0.78 + j * r * 0.56, c, c, c * 0.25); g.fill();
  }
  g.fillStyle = '#fff1a8'; rr(g, -r * 0.3, -r * 0.34, r * 0.6, r * 0.5, r * 0.12); g.fill();
  g.strokeStyle = INK; g.lineWidth = Math.max(3, r * 0.08); g.stroke();
  g.restore();
}

export function brick(g, x, y, w, h, color = '#d9623f', lw = 6) {
  box(g, x, y, w, h, Math.min(5, h / 5), color, INK, lw);
  g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(x + lw, y + lw * 0.8, w - 2 * lw, h * 0.16);
}

function held(g, p, what, dir) {
  if (what === 'waffle') waffle(g, p[0] + 14 * dir, p[1] - 20, 32, 0.15 * dir);
  if (what === 'brick') brick(g, p[0] - 30 + 10 * dir, p[1] - 34, 62, 32);
  if (what === 'cup') { box(g, p[0] - 4, p[1] - 44, 34, 46, 5, '#f6f1e7', INK, 6); g.fillStyle = '#7a4a2b'; g.fillRect(p[0], p[1] - 30, 26, 15); }
  if (what === 'umbrella') {
    g.strokeStyle = INK; g.lineWidth = 9; g.beginPath(); g.moveTo(p[0], p[1] + 14); g.lineTo(p[0], p[1] - 215); g.stroke();
    g.fillStyle = '#39364f'; g.lineWidth = 8; g.beginPath(); g.arc(p[0], p[1] - 180, 138, Math.PI, 0);
    for (let i = 3; i >= 0; i--) g.quadraticCurveTo(p[0] - 138 + 69 * i + 34, p[1] - 206, p[0] - 138 + 69 * i, p[1] - 180);
    g.fill(); g.stroke();
  }
}

// ---------- the dog ----------
// Poses are joint positions, facing right, origin on the ground under the belly. Blend them with mixDog().
const leg4 = (x, y, a, b, l = 40) => [[x, y], [x + Math.sin(a) * l, y + Math.cos(a) * l], [x + Math.sin(a) * l + Math.sin(b) * l, y + Math.cos(a) * l + Math.cos(b) * l]];
export function dogWalk(p, amp = 1) {
  const f = (x, y, q) => { const a = 0.55 * amp * Math.sin(q); return leg4(x, y, a, a - 0.15 - 0.8 * amp * Math.max(0, Math.cos(q))); }, bob = 5 * amp * Math.sin(p * 2);
  return { hip: [-62, -92 + bob], sho: [56, -96 - bob], head: [104, -164 - bob], legs: [f(56, -78, p), f(-62, -78, p + Math.PI * 0.9), f(48, -78, p + Math.PI), f(-68, -78, p + 1.9 * Math.PI)], tail: [-124, -160] };
}
export const dogSit = () => ({ hip: [-40, -46], sho: [26, -110], head: [64, -188], legs: [[[34, -92], [38, -46], [42, 0]], [[-36, -40], [8, -34], [14, 0]], [[26, -92], [28, -46], [28, 0]], [[-46, -40], [-6, -30], [0, 0]]], tail: [-104, -34] });
export const dogLie = () => ({ hip: [-70, -38], sho: [48, -40], head: [116, -46], legs: [[[44, -26], [84, -12], [124, -8]], [[-60, -30], [-34, -12], [2, -8]], [[38, -26], [74, -10], [108, -6]], [[-74, -30], [-48, -10], [-14, -6]]], tail: [-138, -18] });
export function mixDog(a, b, k) { const m = (p, q) => Array.isArray(p) ? p.map((v, i) => m(v, q[i])) : lerp(p, q, k); return Object.fromEntries(Object.keys(a).map(n => [n, m(a[n], b[n])])); }

/* o: {x, y, s, dir, pose, t, wag 0..1, old 0..1, sleep, leash: carried in the mouth, ears: extra lift}. Returns mouth and collar. */
export function dog(g, o) {
  const { x, y = GROUND, s = 1, dir = 1, pose: P, t = 0, wag = 0.5, old = 0 } = o, fur = '#e8a853', shade = '#c4843a', pale = old ? '#f1ece2' : '#fbe3b8';
  g.save(); g.translate(x, y); g.fillStyle = 'rgba(10,8,30,.28)'; g.beginPath(); g.ellipse(0, 2, 112 * s, 14 * s, 0, 0, 7); g.fill(); g.scale(s * dir, s);
  const w = Math.sin(t * 16) * 26 * wag, tail = [[P.hip[0] - 26, P.hip[1] - 8], [lerp(P.hip[0] - 26, P.tail[0], 0.6), lerp(P.hip[1], P.tail[1], 0.4)], [P.tail[0] + w, P.tail[1] - Math.abs(w) * 0.2]];
  limb(g, tail, 15, fur, shade); limb(g, P.legs[2], 19, shade, '#a86d2d'); limb(g, P.legs[3], 19, shade, '#a86d2d');
  limb(g, [P.sho, [lerp(P.sho[0], P.head[0], 0.8), lerp(P.sho[1], P.head[1], 0.8)]], 40, fur, shade); limb(g, [P.hip, P.sho], 58, fur, shade);
  limb(g, P.legs[1], 21, fur, shade); limb(g, P.legs[0], 21, fur, shade);
  const cx = lerp(P.sho[0], P.head[0], 0.42), cy = lerp(P.sho[1], P.head[1], 0.42), an = Math.atan2(P.head[1] - P.sho[1], P.head[0] - P.sho[0]) + Math.PI / 2;
  g.save(); g.translate(cx, cy); g.rotate(an); box(g, -28, -9, 56, 18, 8, '#e23b3b', INK, 5); g.fillStyle = '#ffd36b'; dot(g, [22, 13], 9); g.restore();
  const [hx, hy] = P.head; g.save(); g.translate(hx, hy); g.rotate(o.tilt || 0);
  limb(g, [[8, 8], [42, 12]], 28, pale, '#d9c39c'); g.fillStyle = INK; dot(g, [0, 0], 43); const f = g.createRadialGradient(-8, -14, 5, 0, 0, 42); f.addColorStop(0, fur); f.addColorStop(0.6, fur); f.addColorStop(1, shade); g.fillStyle = f; dot(g, [0, 0], 36);
  g.save(); g.beginPath(); g.arc(0, 0, 36, 0, 7); g.clip(); g.fillStyle = pale; g.beginPath(); g.ellipse(30, 18, 34, 22, 0, 0, 7); g.fill(); g.restore();
  g.fillStyle = INK; g.beginPath(); g.ellipse(57, 3, 10, 8, 0, 0, 7); g.fill();
  if (o.sleep) { g.strokeStyle = INK; g.lineWidth = 5; g.lineCap = 'round'; g.beginPath(); g.arc(17, -8, 8, 0.3, 2.8); g.stroke(); } else { dot(g, [17, -8], 6.5); g.fillStyle = '#fff'; dot(g, [19, -11], 2.4); }
  g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.fillStyle = '#9a5f26'; g.save(); g.translate(-12, -24); g.rotate(-(o.ears || 0)); g.beginPath(); g.moveTo(10, -8); g.quadraticCurveTo(-30, -16, -32, 26); g.quadraticCurveTo(-24, 52, -6, 36); g.quadraticCurveTo(8, 12, 10, -8); g.closePath(); g.fill(); g.stroke(); g.restore();
  g.restore();
  const ct = Math.cos(o.tilt || 0), st = Math.sin(o.tilt || 0), mouth = [hx + 40 * ct - 22 * st, hy + 40 * st + 22 * ct];
  if (o.leash) { const down = Math.min(16, mouth[1] + 190), sw = Math.sin(t * 7) * 5; strap(g, [[mouth[0] - 5, mouth[1]], [mouth[0] - 62 + sw, down], [mouth[0] + 8, mouth[1] + 4]]); strap(g, [[mouth[0], mouth[1]], [mouth[0] + 30 + sw, down * 0.5 + mouth[1] * 0.5], [mouth[0] + 40 + sw, Math.min(-4, mouth[1] + 70)]]); }
  g.restore();
  return { mouth: [x + mouth[0] * s * dir, y + mouth[1] * s], collar: [x + cx * s * dir, y + cy * s], head: [x + hx * s * dir, y + hy * s] };
}
export function strap(g, [a, b, c], w = 10) { g.lineCap = 'round'; for (const [k, col] of [[w + 9, INK], [w, '#2fb4e8']]) { g.strokeStyle = col; g.lineWidth = k; g.beginPath(); g.moveTo(...a); g.quadraticCurveTo(...b, ...c); g.stroke(); } }

export function wagon(g, x, y, roll, s = 1) {
  g.save(); g.translate(x, y); g.scale(s, s); g.fillStyle = 'rgba(10,8,30,.28)'; g.beginPath(); g.ellipse(0, 2, 170, 15, 0, 0, 7); g.fill();
  box(g, -150, -112, 300, 72, 12, '#e23b3b', INK, 8); g.fillStyle = 'rgba(255,255,255,.3)'; g.fillRect(-138, -102, 276, 9); box(g, -160, -122, 320, 20, 8, '#c42f2f', INK, 7);
  for (const wx of [-96, 96]) { g.save(); g.translate(wx, -32); g.rotate(roll); g.fillStyle = '#2d2b3d'; g.strokeStyle = INK; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 32, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#f4efe4'; dot(g, [0, 0], 18); g.lineWidth = 5; for (let i = 0; i < 3; i++) { g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(-17, 0); g.lineTo(17, 0); g.stroke(); } g.restore(); }
  g.restore();
}

// ---------- text ----------
export const font = px => `900 ${px}px Rubik`;

export function caption(g, lines, t, t0, t1, y) {
  if (t < t0 || t > t1) return;
  const k = t0 === 0 ? 1 : outBack(prog(t, t0, t0 + 0.28)), out = 1 - prog(t, t1 - 0.14, t1);
  g.save(); g.translate(W / 2, y); g.scale(k * (0.9 + 0.1 * out), k * (0.9 + 0.1 * out)); g.rotate(-0.012); g.globalAlpha = out;
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  let yy = 0;
  for (const { text, size = 120, color = '#fff', gap = 0 } of lines) {
    let px = size; g.font = font(px);
    const w = g.measureText(text).width; if (w > 930) { px *= 930 / w; g.font = font(px); }
    g.strokeStyle = INK; g.lineWidth = px * 0.24;
    g.strokeText(text, 0, yy + px * 0.07); g.strokeText(text, 0, yy);
    g.fillStyle = color; g.fillText(text, 0, yy); yy += px * 1.12 + gap;
  }
  g.restore();
}

export function bubble(g, text, t, t0, t1, x, y, tip, o = {}) {
  if (t < t0 || t > t1) return;
  const k = outBack(prog(t, t0, t0 + 0.22)) * (1 - prog(t, t1 - 0.1, t1)); if (k <= 0) return;
  const px = o.size || 62; g.save(); g.font = font(px);
  const rows = text.split('\n'), w = Math.max(...rows.map(r => g.measureText(r).width)) + 80, h = rows.length * px * 1.12 + 52;
  const cx = clamp(x, w / 2 + 45, W - w / 2 - 45);
  g.translate(tip[0], tip[1]); g.scale(k, k); g.translate(-tip[0], -tip[1]);
  const fill = o.dark ? '#201d30' : '#fff', bx = clamp(tip[0], cx - w / 2 + 60, cx + w / 2 - 60);
  const tail = () => { g.beginPath(); g.moveTo(bx - 27, y + h / 2 - 5); g.lineTo(tip[0], tip[1]); g.lineTo(bx + 27, y + h / 2 - 5); };
  g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 16;
  rr(g, cx - w / 2, y - h / 2, w, h, 34); g.stroke(); tail(); g.closePath(); g.stroke();
  g.fillStyle = fill; rr(g, cx - w / 2, y - h / 2, w, h, 34); g.fill(); tail(); g.fill();
  g.fillStyle = o.dark ? '#fff' : INK; g.textAlign = 'center'; g.textBaseline = 'middle';
  rows.forEach((r, i) => g.fillText(r, cx, y + (i - (rows.length - 1) / 2) * px * 1.12 + 4));
  g.restore();
}

// Coloured name plate over a character's head.
export function tag(g, text, x, y, color, t = 1, t0 = 0, t1 = 99) {
  if (t < t0 || t > t1) return;
  const k = (t0 ? outBack(prog(t, t0, t0 + 0.2)) : 1) * (1 - prog(t, t1 - 0.1, t1)); if (k <= 0) return;
  g.save(); g.translate(x, y); g.scale(k, k); g.font = font(40); const w = g.measureText(text).width + 44;
  g.lineJoin = 'round'; g.fillStyle = INK; g.beginPath(); g.moveTo(-20, 26); g.lineTo(0, 54); g.lineTo(20, 26); g.fill();
  box(g, -w / 2, -32, w, 64, 14, color, INK, 8); g.fillStyle = color; g.beginPath(); g.moveTo(-11, 25); g.lineTo(0, 42); g.lineTo(11, 25); g.fill();
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 0, 3); g.restore();
}

export function hud(g, left, right, pulse = 0) {
  g.save(); g.textBaseline = 'middle'; g.textAlign = 'left';
  const cell = (x, w, [label, value], accent, p) => {
    g.save(); g.translate(x + w / 2, 178); g.scale(1 + p * 0.1, 1 + p * 0.1); g.translate(-w / 2, 0);
    box(g, 0, -42, w, 84, 24, '#211f33', accent, 6);
    g.font = font(38); g.fillStyle = '#b9b7cf'; g.fillText(label, 28, 4);
    g.font = font(54); g.fillStyle = accent; g.textAlign = 'right'; g.fillText(value, w - 28, 4); g.restore();
  };
  cell(110, 370, left, '#ffffff', 0); cell(510, 460, right, '#ffc53d', pulse);
  g.restore();
}

// ---------- street ----------
export const PAL = {
  day: { sky: ['#3fa4ec', '#a9dcf9', '#fff1cf'], far: '#8cc3e2', mid: '#6ea3cd', walls: ['#f2a65e', '#e8786a', '#7fc2b0', '#f4cf73'], lit: 0.1, win: '#cdeeff', on: '#fff3b0', walk: ['#c9c3d6', '#a49db8'], road: '#6f6a86', line: '#5b5672' },
  rain: { sky: ['#4a5668', '#77859a', '#a2adba'], far: '#6b788c', mid: '#59667b', walls: ['#7f7686', '#7a7f92', '#6b8088', '#8a8086'], lit: 0.25, win: '#56657a', on: '#f3d68c', walk: ['#7d8496', '#5f6679'], road: '#444a5c', line: '#3b4152' },
  night: { sky: ['#0b1038', '#2a2968', '#5b4486'], far: '#28295f', mid: '#1e1f4c', walls: ['#4a3b78', '#3c3f7e', '#513a6d', '#35497c'], lit: 0.45, win: '#22234f', on: '#ffd36b', walk: ['#d7dcf5', '#9fa6d4'], road: '#565a92', line: '#474b80' },
  gold: { sky: ['#6a63c8', '#f58f86', '#ffe19a'], far: '#d98a9c', mid: '#b76c94', walls: ['#f2a05c', '#d96a6d', '#a77fc0', '#f3c068'], lit: 0.35, win: '#8d6aa6', on: '#fff0a8', walk: ['#efc9b4', '#c594a0'], road: '#8b6288', line: '#755077' },
};

const cache = {};
export function street(name, seed, shopSign) {
  const key = name + seed + shopSign; if (cache[key]) return cache[key];
  const p = PAL[name], r = rng(seed), M = 500, CW = W + 2 * M;
  const mk = fn => { const c = makeCanvas(CW, H), g = c.getContext('2d'); fn(g); return c; };
  const sky = mk(g => {
    const f = g.createLinearGradient(0, 0, 0, GROUND - 100); p.sky.forEach((c, i) => f.addColorStop(i / 2, c));
    g.fillStyle = f; g.fillRect(0, 0, CW, H);
    if (name === 'night') for (let i = 0; i < 130; i++) { g.fillStyle = `rgba(255,255,255,${0.2 + r() * 0.7})`; dot(g, [r() * CW, r() * 900], 1.5 + r() * 2.5); }
  });
  const skyline = (color, base, hmin, hmax, lit) => mk(g => {
    for (let x = -30; x < CW;) {
      const w = 110 + r() * 120, h = hmin + r() * (hmax - hmin); g.fillStyle = color; g.fillRect(x, base - h, w + 1, h + 400);
      if (r() < 0.4) g.fillRect(x + w / 2 - 5, base - h - 60, 10, 60);
      g.fillStyle = p.on; for (let a = x + 18; a < x + w - 24; a += 32) for (let b = base - h + 24; b < base; b += 42) if (r() < lit) { g.globalAlpha = 0.55; g.fillRect(a, b, 14, 20); g.globalAlpha = 1; }
      x += w;
    }
  });
  const far = skyline(p.far, GROUND - 150, 330, 700, p.lit * 0.5), mid = skyline(p.mid, GROUND - 130, 220, 500, p.lit * 0.6);
  const shops = mk(g => {
    let i = 0;
    for (let x = -60; x < CW; i++) {
      const w = 330 + r() * 90, h = 520 + r() * 170, top = GROUND - 70 - h, wall = p.walls[(i + seed) % 4];
      box(g, x, top, w, h, 4, wall, INK, 8); g.fillStyle = 'rgba(20,10,50,.13)'; g.fillRect(x + w * 0.72, top + 4, w * 0.28 - 4, h);
      box(g, x - 12, top - 26, w + 24, 34, 6, wall, INK, 8);
      for (let a = 0; a < 3; a++) for (let b = 0; b < Math.floor((h - 300) / 120) + 1; b++) {
        const on = r() < p.lit, wx = x + 40 + a * (w - 80) / 3, wy = top + 44 + b * 122;
        box(g, wx, wy, 66, 82, 6, on ? p.on : p.win, INK, 6); g.fillStyle = INK; g.fillRect(wx + 30, wy, 6, 82);
        box(g, wx - 8, wy + 80, 82, 13, 4, '#efe6df', INK, 5);
      }
      const gy = GROUND - 70 - 230, lit = name === 'night' || name === 'gold';
      box(g, x + 26, gy + 40, w - 150, 150, 6, lit ? p.on : p.win, INK, 7);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.beginPath(); g.moveTo(x + 60, gy + 186); g.lineTo(x + 130, gy + 44); g.lineTo(x + 165, gy + 44); g.lineTo(x + 95, gy + 186); g.fill();
      box(g, x + w - 104, gy + 34, 78, 192, 6, '#6b4a5e', INK, 7); g.fillStyle = '#ffd36b'; dot(g, [x + w - 88, gy + 136], 6);
      awning(g, x + 12, gy - 6, w - 24, 52, ['#fff3e6', ['#e2562f', '#3b8f86', '#5b62b8', '#c9486b'][(i + seed) % 4]]);
      x += w + 14;
    }
  });
  const ground = mk(g => {
    g.fillStyle = p.walk[0]; g.fillRect(0, GROUND - 78, CW, 250);
    const f = g.createLinearGradient(0, GROUND - 78, 0, GROUND + 160); f.addColorStop(0, p.walk[1]); f.addColorStop(0.45, 'rgba(0,0,0,0)');
    g.fillStyle = f; g.fillRect(0, GROUND - 78, CW, 240);
    g.strokeStyle = p.walk[1]; g.lineWidth = 5;
    for (const y of [GROUND - 30, GROUND + 45]) { g.beginPath(); g.moveTo(0, y); g.lineTo(CW, y); g.stroke(); }
    for (let x = -800; x < CW + 800; x += 150) { g.beginPath(); g.moveTo(CW / 2 + (x - CW / 2) * 0.86, GROUND - 78); g.lineTo(CW / 2 + (x - CW / 2) * 1.12, GROUND + 160); g.stroke(); }
    g.fillStyle = p.walk[1]; g.fillRect(0, GROUND + 150, CW, 44); g.fillStyle = INK; g.fillRect(0, GROUND + 144, CW, 7); g.fillRect(0, GROUND + 190, CW, 7);
    const q = g.createLinearGradient(0, GROUND + 197, 0, H); q.addColorStop(0, p.road); q.addColorStop(1, p.line); g.fillStyle = q; g.fillRect(0, GROUND + 197, CW, H);
    g.fillStyle = 'rgba(255,240,200,.45)'; for (let x = 0; x < CW; x += 260) { g.beginPath(); g.moveTo(x, GROUND + 350); g.lineTo(x + 150, GROUND + 350); g.lineTo(x + 140, GROUND + 372); g.lineTo(x - 16, GROUND + 372); g.fill(); }
  });
  return (cache[key] = { sky, far, mid, shops, ground, M, edge: [p.sky[0], p.line] });
}

// An empty lot at the edge of town. Same layer structure as street(), so drawStreet() draws either.
const LAND = {
  day: ['#9fd3a0', '#7fbf80', '#8fce6a', '#62a04c', '#c59a6b', '#a27a50'], rain: ['#6f8590', '#5c7280', '#6f8a6d', '#4f6853', '#7d7068', '#5f544f'],
  night: ['#333a78', '#282e66', '#3f5f86', '#2c4569', '#5d5a80', '#444266'], gold: ['#c98aa0', '#ac6f95', '#b9a558', '#8f7a4c', '#c98f72', '#a26e62'],
  storm: ['#333c4a', '#29313e', '#435447', '#2f3d36', '#544d4c', '#3c3738'],
};
PAL.storm = { ...PAL.rain, sky: ['#141a26', '#2c3644', '#4b5866'], far: '#2b3441', mid: '#222a36', lit: 0.12 };
export function lot(name, seed = 1) {
  const key = 'lot' + name + seed; if (cache[key]) return cache[key];
  const base = street(name === 'storm' ? 'storm' : name, seed), c = LAND[name], r = rng(seed + 40), M = base.M, CW = W + 2 * M;
  const mk = fn => { const k = makeCanvas(CW, H), g = k.getContext('2d'); fn(g); return k; };
  const hills = mk(g => {
    g.lineWidth = 8; g.strokeStyle = INK;
    [[c[0], 330, 120, 0.0042], [c[1], 215, 80, 0.0061]].forEach(([col, up, amp, f], j) => {
      g.beginPath(); g.moveTo(-20, H); for (let x = -20; x <= CW + 20; x += 20) g.lineTo(x, GROUND - up - amp * Math.sin(x * f + j * 2 + seed)); g.lineTo(CW + 20, H); g.fillStyle = col; g.fill(); g.stroke();
    });
    for (let i = 0; i < 9; i++) { const x = 60 + i * (CW / 9) + r() * 90, s = 0.8 + r() * 0.5, y = GROUND - 95; g.save(); g.translate(x, y); g.scale(s, s); box(g, -11, -70, 22, 80, 3, '#6b4a3e', INK, 7); g.fillStyle = c[3]; for (const k of [0, 1, 2]) { g.beginPath(); g.moveTo(-78 + k * 14, -50 - k * 55); g.lineTo(0, -165 - k * 50); g.lineTo(78 - k * 14, -50 - k * 55); g.closePath(); g.fill(); g.stroke(); } g.restore(); }
    for (let x = 0; x < CW; x += 92) { box(g, x, GROUND - 200, 26, 130, 5, '#d8c3a5', INK, 6); }
    for (const y of [170, 118]) box(g, -20, GROUND - y, CW + 40, 20, 3, '#c9b190', INK, 6);
    if (name !== 'day') { g.globalCompositeOperation = 'source-atop'; g.fillStyle = { rain: 'rgba(60,75,100,.35)', night: 'rgba(30,30,100,.45)', gold: 'rgba(190,80,100,.2)', storm: 'rgba(15,22,40,.6)' }[name]; g.fillRect(0, GROUND - 330, CW, 400); }
  });
  const ground = mk(g => {
    g.fillStyle = c[2]; g.fillRect(0, GROUND - 84, CW, H); g.fillStyle = INK; g.fillRect(0, GROUND - 88, CW, 7);
    const f = g.createLinearGradient(0, GROUND + 60, 0, H); f.addColorStop(0, c[4]); f.addColorStop(1, c[5]);
    g.beginPath(); g.moveTo(0, GROUND + 130); for (let x = 0; x <= CW; x += 30) g.lineTo(x, GROUND + 122 + 13 * Math.sin(x * 0.021) + 7 * Math.sin(x * 0.053)); g.lineTo(CW, H); g.lineTo(0, H); g.fillStyle = f; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke();
    g.strokeStyle = c[3]; g.lineWidth = 6; g.lineCap = 'round'; for (let i = 0; i < 130; i++) { const x = r() * CW, y = GROUND - 60 + r() * 165; for (const d of [-9, 0, 9]) { g.beginPath(); g.moveTo(x, y); g.lineTo(x + d, y - 16); g.stroke(); } }
    for (let i = 0; i < 46; i++) { const x = r() * CW, y = GROUND + 190 + r() * 320, q = 8 + r() * 20; g.fillStyle = c[5]; g.beginPath(); g.ellipse(x, y, q * 1.5, q * 0.8, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,255,255,.12)'; g.beginPath(); g.ellipse(x - q * 0.3, y - q * 0.2, q * 0.8, q * 0.35, 0, 0, 7); g.fill(); }
  });
  return (cache[key] = { ...base, shops: hills, ground, edge: [PAL[name].sky[0], c[5]] });
}

// A brick house that goes up brick by brick. k = share of bricks laid; x is the left edge.
export function house(g, x, k, o = {}) {
  const cols = 9, rows = 19, bw = 50, bh = 25, w = cols * bw, y0 = GROUND + 4, r = rng(4), total = cols * rows, n = Math.floor(k * total + 1e-6);
  g.save(); g.translate(x, 0);
  if (n >= cols) { g.fillStyle = 'rgba(10,8,30,.28)'; g.beginPath(); g.ellipse(w / 2, y0, w * 0.56, 16, 0, 0, 7); g.fill(); }
  for (let i = 0; i < Math.min(n, total); i++) {
    const row = Math.floor(i / cols), col = i % cols, off = row % 2 ? 0 : -bw / 2, bx = Math.max(0, col * bw + off), wide = row % 2 || col ? bw : bw / 2;
    const c = ['#d9623f', '#cc5636', '#e27350', '#c94f33'][Math.floor(r() * 4)];
    brick(g, bx, y0 - (row + 1) * bh, wide, bh, c, 4); if (row % 2 === 0 && col === cols - 1) brick(g, w - bw / 2, y0 - (row + 1) * bh, bw / 2, bh, c, 4);
  }
  const done = row => n >= row * cols;
  const lit = o.lit ? '#ffe08a' : '#3a4a6b';
  if (done(9)) { // door
    box(g, 62, y0 - 9 * bh, 118, 9 * bh, 6, o.open ? '#ffe9a6' : '#6b4a3e', INK, 8);
    if (!o.open) { box(g, 78, y0 - 9 * bh + 20, 86, 80, 5, '#7d5849', INK, 5); g.fillStyle = '#ffd36b'; dot(g, [160, y0 - 100], 8); }
  }
  if (done(13)) { box(g, 250, y0 - 11.5 * bh, 140, 120, 6, lit, INK, 8); g.fillStyle = INK; g.fillRect(316, y0 - 11.5 * bh, 8, 120); g.fillRect(250, y0 - 11.5 * bh + 56, 140, 8); box(g, 238, y0 - 11.5 * bh + 116, 164, 18, 5, '#efe6df', INK, 6); }
  if (o.roof) {
    const y = y0 - rows * bh, up = (1 - o.roof) * -260; g.save(); g.translate(0, up); g.globalAlpha = Math.min(1, o.roof * 3);
    box(g, w - 120, y - 215, 62, 130, 4, '#b84a30', INK, 8); box(g, w - 130, y - 228, 82, 26, 5, '#d9623f', INK, 7);
    g.beginPath(); g.moveTo(-46, y + 8); g.lineTo(w / 2, y - 205); g.lineTo(w + 46, y + 8); g.closePath(); g.fillStyle = '#3f5f8f'; g.strokeStyle = INK; g.lineWidth = 10; g.lineJoin = 'round'; g.fill(); g.stroke();
    g.fillStyle = lit; g.beginPath(); g.arc(w / 2, y - 72, 34, 0, 7); g.fill(); g.lineWidth = 8; g.stroke(); g.beginPath(); g.moveTo(w / 2 - 34, y - 72); g.lineTo(w / 2 + 34, y - 72); g.moveTo(w / 2, y - 106); g.lineTo(w / 2, y - 38); g.stroke();
    g.restore();
  }
  if (o.lit) { glow(g, 320, y0 - 230, 330, 'rgba(255,190,90,.55)'); if (o.open) glow(g, 121, y0 - 90, 380, 'rgba(255,200,110,.8)'); }
  g.restore();
}

export function tent(g, x, y = GROUND, rot = 0, flap = 0) {
  g.save(); g.translate(x, y); g.rotate(rot); g.strokeStyle = INK; g.lineWidth = 9; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(-170, 0); g.lineTo(-30 + flap, -260); g.lineTo(60 + flap, -260); g.lineTo(185, 0); g.closePath(); g.fillStyle = '#2f77c9'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-170, 0); g.lineTo(-30 + flap, -260); g.lineTo(100, 0); g.closePath(); g.fillStyle = '#4b9be8'; g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-85, 0); g.lineTo(-32 + flap * 0.8, -185); g.lineTo(25, 0); g.closePath(); g.fillStyle = '#1c2c4c'; g.fill(); g.stroke();
  g.restore();
}

export function deckchair(g, x, y = GROUND, rot = 0, dir = 1) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(dir, 1); g.lineCap = 'round';
  const l = (a, b, c, d, w, col) => { g.strokeStyle = INK; g.lineWidth = w + 11; g.beginPath(); g.moveTo(a, b); g.lineTo(c, d); g.stroke(); g.strokeStyle = col; g.lineWidth = w; g.stroke(); };
  l(-52, 0, 46, -96, 10, '#c98f55'); l(60, 0, -40, -96, 10, '#c98f55'); l(-34, -92, -110, -262, 17, '#ffc53d'); l(-34, -92, 68, -92, 17, '#ffc53d');
  g.restore();
}

export function drawStreet(g, cam, st, between) {
  g.fillStyle = st.edge[0]; g.fillRect(0, 0, W, H / 2); g.fillStyle = st.edge[1]; g.fillRect(0, H / 2, W, H / 2);
  const put = c => q => q.drawImage(c, -st.M, 0);
  layer(g, cam, 0.05, put(st.sky)); if (between) between(g);
  layer(g, cam, 0.25, put(st.far)); layer(g, cam, 0.45, put(st.mid));
  layer(g, cam, 0.8, put(st.shops)); layer(g, cam, 1, q => { put(st.ground)(q); q.fillStyle = st.edge[1]; q.fillRect(-st.M, H - 2, W + 2 * st.M, 600); });
}

export function awning(g, x, y, w, h, [a, b]) {
  const n = Math.max(4, Math.round(w / 52)), c = w / n;
  for (let i = 0; i < n; i++) {
    g.beginPath(); g.moveTo(x + i * c, y); g.lineTo(x + (i + 1) * c, y); g.lineTo(x + (i + 1) * c, y + h);
    g.arc(x + (i + 0.5) * c, y + h, c / 2, 0, Math.PI); g.closePath();
    g.fillStyle = i % 2 ? a : b; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke();
  }
}

export function lamp(g, x, on) {
  g.fillStyle = INK; g.fillRect(x - 9, GROUND - 640, 18, 600); box(g, x - 26, GROUND - 62, 52, 26, 6, '#39364f', INK, 6);
  box(g, x - 34, GROUND - 712, 68, 78, 12, on ? '#ffe9a0' : '#d6dbe8', INK, 8); box(g, x - 42, GROUND - 728, 84, 20, 8, '#39364f', INK, 6);
  if (on) { glow(g, x, GROUND - 670, 420, 'rgba(255,190,90,.75)'); }
}

export function cart(g, x, o = {}) {
  g.save(); g.translate(x, GROUND + 6); if (o.tilt) g.rotate(o.tilt);
  g.fillStyle = 'rgba(10,8,30,.28)'; g.beginPath(); g.ellipse(0, 0, 210, 18, 0, 0, 7); g.fill();
  g.fillStyle = INK; for (const px of [-158, 148]) g.fillRect(px, -440, 12, 270);
  box(g, -180, -200, 360, 140, 12, '#c7703c', INK, 8);
  g.fillStyle = '#a85a2e'; g.fillRect(-176, -110, 352, 46); g.strokeStyle = '#8f4a25'; g.lineWidth = 4;
  for (const a of [-100, -20, 60, 130]) { g.beginPath(); g.moveTo(a, -196); g.lineTo(a, -64); g.stroke(); }
  box(g, -118, -176, 236, 82, 12, '#fff3dc', INK, 6);
  g.font = font(44); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#e2562f'; g.fillText(o.sign || 'WAFFLES', 0, -133);
  box(g, -198, -222, 396, 26, 8, '#e9a565', INK, 7);
  if (o.stock) for (let i = 0; i < o.stock; i++) waffle(g, 82 + (i % 2) * 58 - (i > 1 ? 0 : 0), -248 - Math.floor(i / 2) * 26, 25, 0.05 * (i % 3 - 1));
  awning(g, -205, -486, 410, 66, ['#fff3e6', '#ffb52e']);
  for (const wx of [-105, 105]) {
    g.save(); g.translate(wx, -48); g.rotate(o.roll || 0); g.fillStyle = '#5a3a2a'; g.strokeStyle = INK; g.lineWidth = 8;
    g.beginPath(); g.arc(0, 0, 47, 0, 7); g.fill(); g.stroke(); g.fillStyle = '#d79a5e'; dot(g, [0, 0], 34);
    g.lineWidth = 7; for (let i = 0; i < 4; i++) { g.rotate(Math.PI / 4); g.beginPath(); g.moveTo(-34, 0); g.lineTo(34, 0); g.stroke(); }
    g.fillStyle = INK; dot(g, [0, 0], 11); g.restore();
  }
  g.restore();
}

// ---------- weather and finish ----------
export function rain(g, t, n = 170, slant = 0) {
  const r = rng(5); g.save(); if (slant) { g.translate(W / 2, H / 2); g.rotate(slant); g.scale(1.5, 1.5); g.translate(-W / 2, -H / 2); } g.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const d = 0.4 + r() * 0.8, x0 = r() * 1300, v = 2300 * d, y = (r() * 2100 + t * v) % 2100 - 100;
    g.strokeStyle = `rgba(215,230,250,${0.22 * d})`; g.lineWidth = 3.4 * d; g.beginPath(); g.moveTo(x0 - y * 0.12, y); g.lineTo(x0 - y * 0.12 - 9 * d, y + 78 * d); g.stroke();
  }
  for (let i = 0; i < 26; i++) {
    const ph = (t * 2.2 + r()) % 1, x = r() * W, y = GROUND - 40 + r() * 170;
    g.strokeStyle = `rgba(225,238,255,${0.45 * (1 - ph)})`; g.lineWidth = 3; g.beginPath(); g.ellipse(x, y, 34 * ph, 8 * ph, 0, 0, 7); g.stroke();
  }
  g.restore();
}

export function drift(g, t, { n = 90, color = '#fff', speed = 90, size = 7, up = false, seed = 9 } = {}) {
  const r = rng(seed); g.save(); g.fillStyle = color;
  for (let i = 0; i < n; i++) {
    const d = 0.35 + r() * 0.9, y0 = r() * 2000, x0 = r() * W, sway = Math.sin(t * (0.6 + d) + i) * 32;
    let y = (y0 + t * speed * d) % 2000; if (up) y = 2000 - y;
    g.globalAlpha = 0.25 + 0.6 * r(); dot(g, [x0 + sway, y - 40], size * d);
  }
  g.restore();
}

export function confetti(g, t, t0) {
  if (t < t0) return; const r = rng(77), cols = ['#ffc53d', '#e2562f', '#3fb7a6', '#fff', '#7d74e0'];
  for (let i = 0; i < 110; i++) {
    const k = t - t0 - r() * 0.7, x = r() * W + Math.sin(k * 3 + i) * 40, y = -60 + k * (330 + r() * 320), a = k * 6 + i; const c = cols[i % 5];
    if (k < 0 || y > H) continue; g.save(); g.translate(x, y); g.rotate(a); g.scale(1, Math.cos(a * 1.4)); g.fillStyle = c; g.fillRect(-11, -7, 22, 14); g.restore();
  }
}

let vig, grains;
export function finish(g, frame, { tint, vignette = 0.5, handle } = {}) {
  if (!vig) {
    vig = makeCanvas(W, H); const v = vig.getContext('2d'), f = v.createRadialGradient(W / 2, H * 0.52, 520, W / 2, H * 0.52, 1230);
    f.addColorStop(0, 'rgba(8,4,28,0)'); f.addColorStop(1, 'rgba(8,4,28,1)'); v.fillStyle = f; v.fillRect(0, 0, W, H);
    const r = rng(3); grains = [0, 1, 2].map(() => { const c = makeCanvas(270, 480), q = c.getContext('2d'), d = q.createImageData(270, 480); for (let i = 0; i < d.data.length; i += 4) { d.data[i] = d.data[i + 1] = d.data[i + 2] = r() * 255; d.data[i + 3] = 7; } q.putImageData(d, 0, 0); return c; });
  }
  g.save(); if (tint) { g.globalCompositeOperation = 'soft-light'; g.fillStyle = tint; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'source-over'; }
  g.globalAlpha = vignette; g.drawImage(vig, 0, 0); g.globalAlpha = 1; g.drawImage(grains[frame % 3], 0, 0, W, H);
  if (handle) { g.globalAlpha = 0.4; g.font = font(30); g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText(handle, W / 2, 1800); }
  g.restore();
}
