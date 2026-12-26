import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, prog, move, ease, lerp, person, walk, stand, mix, caption, bubble } = E;

const HERO = { apron: '#ffb52e', hat: 'chef', s: 1.2 };
const KID = { hat: '#3fb7a6', s: 0.74, big: 1.22 };
const PEOPLE = [
  ['#6d8fd6', '#5673b5', '#3d4568'], ['#d9727a', '#b85861', '#4b3d5c'], ['#62b596', '#4b9279', '#37505a'],
  ['#e3a24f', '#c08439', '#51405a'], ['#9a7fd1', '#7c64b0', '#34385c'], ['#e8e2d6', '#c5bdb0', '#5a4a52'],
].map(([top, topShade, pants], i) => ({ top, topShade, pants, skin: '#e4e6f0', shade: '#b4b9cc', hair: [0, '#5a3b2e', 0, '#e2b04a', '#2e2a3a', 0][i] || undefined }));

const C = { hero: '#e2562f', kid: '#1f9d8c', rival: '#6a4fd0' }; // name plate colours

const waving = t => { const p = stand(t); p.arms[0] = [2.15 + 0.1 * Math.sin(t * 13), 2.55 + 0.42 * Math.sin(t * 13)]; return p; };
const sad = t => ({ legs: [[0.1, 0.02], [-0.08, -0.14]], arms: [[0.16, 0.1], [0.02, 0.06]], lean: 0.2 + 0.015 * Math.sin(t * 2), head: 0.38 });
const reach = up => { const p = stand(0); p.arms[0] = [0.95 + up, 1.3 + up]; p.lean = 0.1; return p; };
const cheer = (t, i = 0) => { const p = stand(t), a = Math.sin(t * 11 + i) * 0.22; p.arms = [[2.3 + a, 2.75 + a], [-2.3 + a, -2.75 + a]]; return p; };
let clock = { bpm: 90, from: 0 }, sceneStart = 0; // the music's beat grid, from story.json
const hop = (t, i = 0, h = 34) => Math.abs(Math.sin((t + sceneStart - clock.from) * Math.PI * clock.bpm / 60 + i * 1.7)) * h; // one hop per beat

// Someone crossing the frame at a constant speed, feet matched to the ground.
function walker(g, i, t, t0, from, v, y = GROUND - 26, extra = {}) {
  const x = from + v * (t - t0), s = extra.s || 1.14;
  if (x < -700 || x > W + 700) return;
  return person(g, { ...PEOPLE[i % 6], s, x, y, dir: Math.sign(v), pose: walk((Math.abs(x) * Math.sign(v) * Math.sign(x || 1)) / (62 * s) + i, 0.95), ...extra });
}

function opening(g, t, T) {
  const cam = { x: move(t, 0, 4, -34, 26), y: 0, z: lerp(1.12, 1.03, ease(prog(t, 0, 3.4))) };
  E.drawStreet(g, cam, E.street('day', 2), q => { E.rays(q, 850, 420, 900, 12, t * 0.06, 'rgba(255,250,215,1)', 0.4); q.fillStyle = '#fff6cf'; E.dot(q, [850, 420], 74); clouds(q, t); });
  let tip;
  E.layer(g, cam, 1, q => {
    walker(q, 0, t, 0, 900, -330); walker(q, 1, t, 1.1, -200, 360); walker(q, 5, t, 2.3, 1250, -370);
    tip = person(q, { ...HERO, x: 225, dir: 1, pose: t < 3.1 ? waving(t) : mix(waving(t), sad(t), ease(prog(t, 3.1, 3.6))) }).head;
    E.tag(q, T.tagHero, tip[0], tip[1] - 215, C.hero, t, 0, 2.3);
    E.cart(q, 640, { sign: T.cart, stock: 4 });
    walker(q, 3, t, 0.5, 1400, -480, GROUND + 92, { s: 1.32 });
  });
  const over = () => {
    E.hud(g, [T.day, 1 + Math.floor(29 * ease(prog(t, 1.4, 3.9)))], [T.sold, '0']);
    caption(g, [{ text: T.hook1, size: 128 }, { text: T.hook2, size: 118, color: '#ff5a4f' }], t, 0, 3.95, 390);
    bubble(g, T.call, t, 2.3, 3.4, 300, 690, [tip[0] + 14, tip[1] - 150]);
  };
  return { vignette: 0.35, over };
}

function clouds(g, t, a = 1) {
  g.save(); g.globalAlpha = a; g.fillStyle = '#fff';
  for (const [x, y, s] of [[180, 560, 1], [640, 660, 0.75], [980, 300, 0.9]]) {
    const X = x + t * 11 * s; for (const [dx, dy, r] of [[-60, 8, 38], [0, -16, 58], [62, 6, 42]]) E.dot(g, [X + dx * s, y + dy * s], r * s);
    E.rr(g, X - 98 * s, y + 2, 202 * s, 44 * s, 22 * s); g.fill();
  }
  g.restore();
}

function rival(g, t, T) {
  const cam = { x: 0, y: 0, z: lerp(1.02, 1.1, ease(prog(t, 0, 4))) };
  E.drawStreet(g, cam, E.street('rain', 5));
  let a, b; const laugh = t > 2.1 ? Math.sin(t * 24) * 0.05 : 0;
  E.layer(g, cam, 1, q => {
    E.cart(q, 790, { sign: T.cart, stock: 4 });
    a = person(q, { ...HERO, x: 520, dir: -1, pose: mix(stand(t), sad(t), ease(prog(t, 0.9, 2.2))) });
    const x = move(t, 0, 0.75, -190, 235), w = walk(x / 74, 0.95), p = stand(t); p.arms[0] = [0.55, 2.3]; p.lean = laugh - (t > 2.1 ? 0.12 : 0); p.head = laugh * 2;
    b = person(q, { x, s: 1.36, dir: 1, top: '#34314a', topShade: '#262338', pants: '#2b2940', tie: '#c33d4a', skin: '#c9ccda', shade: '#989db4', hat: 'top', hold: 'umbrella', pose: mix(w, p, ease(prog(t, 0.6, 0.85))) });
    E.tag(q, T.tagRival, b.head[0] + 60, b.head[1] - 345, C.rival);
  });
  E.rain(g, t);
  const over = () => {
    E.hud(g, [T.day, 30 + Math.floor(t * 9)], [T.sold, '0']);
    caption(g, [{ text: T.laughed, size: 104 }], t, 0.1, 3.95, 365);
    bubble(g, T.rival, t, 0.9, 2.5, 700, 590, [b.head[0] + 66, b.head[1] - 22], { dark: true, size: 74 });
    if (t > 2.2) for (let i = 0; i < 7; i++) {
      const k = prog(t, 2.2 + i * 0.2, 3.1 + i * 0.2); if (k <= 0 || k >= 1) continue;
      g.save(); g.translate(400 + (i % 3) * 190 + k * 70, 900 - k * 300 - (i % 2) * 50); g.rotate(-0.2 + (i % 3) * 0.2); g.globalAlpha = Math.min(1, 4 * (1 - k));
      g.font = `900 ${84 + (i % 3) * 22}px Rubik`; g.textAlign = 'center'; g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 22; g.strokeText(T.laugh, 0, 0);
      g.fillStyle = i % 2 ? '#fff' : '#ff5a4f'; g.fillText(T.laugh, 0, 0); g.restore();
    }
  };
  return { tint: 'rgba(70,95,140,.35)', vignette: 0.75, over };
}

function gift(g, t, T) {
  const cam = { x: move(t, 1.2, 3, 0, 20), y: move(t, 1.2, 3.4, 0, 30), z: lerp(1.03, 1.3, ease(prog(t, 1.2, 3.6))) };
  E.drawStreet(g, cam, E.street('night', 3), q => { E.glow(q, 800, 440, 330, 'rgba(180,190,255,.6)'); q.fillStyle = '#f5f1e0'; E.dot(q, [800, 440], 72); q.fillStyle = '#ddd8c8'; E.dot(q, [778, 422], 15); E.dot(q, [826, 460], 20); });
  let a, b; const give = ease(prog(t, 2.9, 3.5)), took = t > 3.55;
  E.layer(g, cam, 1, q => {
    E.lamp(q, 95, true); E.cart(q, 800, { sign: T.cart });
    const kx = move(t, 0.1, 1.35, -110, 270), kw = mix(walk(kx / 46, 0.75), sad(t), ease(prog(t, 1.2, 1.45)));
    const bite = stand(t); bite.arms[0] = [0.75, 2.35 + 0.12 * Math.sin(t * 15)];
    const kp = t < 3 ? kw : mix(mix(sad(t), reach(0.2), ease(prog(t, 3, 3.45))), bite, ease(prog(t, 3.8, 4.2)));
    b = person(q, { ...KID, x: kx, y: GROUND - (t > 4.4 ? hop(t, 0, 22) : 0), dir: 1, hold: took ? 'waffle' : undefined, pose: kp });
    const look = stand(t); look.arms[0] = [0.5, 1.75]; look.head = 0.15; const g1 = reach(-0.42); g1.lean = 0.3; g1.head = 0.12;
    a = person(q, { ...HERO, x: move(t, 2.7, 3.3, 545, 505), dir: -1, hold: took ? undefined : 'waffle', pose: took ? mix(g1, stand(t), ease(prog(t, 3.9, 4.4))) : mix(look, g1, give) });
    E.tag(q, T.tagKid, b.head[0], b.head[1] - 150, C.kid, t, 0, 1.55); E.tag(q, T.tagHero, a.head[0], a.head[1] - 215, C.hero, t, 0, 1.55);
    if (took) { E.glow(q, b.hand[0], b.hand[1] - 20, 260 * E.outBack(prog(t, 3.55, 3.95)), 'rgba(255,190,80,.7)'); }
    if (t > 4.2) for (let i = 0; i < 5; i++) { const k = prog(t, 4.2 + i * 0.22, 5.6 + i * 0.22); if (k > 0 && k < 1) heart(q, b.head[0] - 60 + i * 34 + Math.sin(k * 6 + i) * 18, b.head[1] - 80 - k * 210, 17 + (i % 3) * 5, 1 - k); }
  });
  E.drift(g, t, { n: 110, speed: 130 });
  const over = () => {
    E.hud(g, [T.day, 99], [T.sold, '0']);
    caption(g, [{ text: T.last, size: 104, color: '#ffc53d' }], t, 0.15, 5.9, 335);
    bubble(g, T.poor, t, 1.55, 2.8, 330, 700, [b.head[0], b.head[1] - 125]);
    bubble(g, T.free, t, 3.1, 5.8, 700, 510, [a.head[0] + 12, a.head[1] - 205], { size: 82 });
  };
  return { tint: 'rgba(60,60,160,.22)', vignette: 0.7, over };
}

function heart(g, x, y, s, a) {
  g.save(); g.translate(x, y); g.scale(s / 16, s / 16); g.globalAlpha = Math.min(1, a * 2.5); g.beginPath(); g.moveTo(0, 14);
  g.bezierCurveTo(-26, -4, -14, -24, 0, -10); g.bezierCurveTo(14, -24, 26, -4, 0, 14); g.closePath();
  g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.stroke(); g.fillStyle = '#ff5a6e'; g.fill(); g.restore();
}

export const soldAt = t => Math.floor(1000 * Math.pow(prog(t, 16.8, 19.8), 2.2));

function crowd(g, t, T) {
  const quit = t < 2, cam = quit ? { x: 0, y: 0, z: lerp(1.22, 1.14, t / 2) } : { x: move(t, 2, 3, 0, -90), y: move(t, 2, 3.2, 0, -110), z: lerp(1.14, 0.86, ease(prog(t, 2, 3.2))) };
  if (t > 2 && t < 2.35) cam.x += Math.sin(t * 90) * 14 * (2.35 - t) / 0.35;
  E.drawStreet(g, cam, E.street('gold', 4), q => { E.rays(q, 300, 900, 1300, 16, t * 0.07, 'rgba(255,240,180,1)', 0.45 * prog(t, 1.9, 2.6) + 0.12); E.glow(q, 300, 900, 500, 'rgba(255,220,140,.8)'); });
  let hero, kid;
  E.layer(g, cam, 1, q => {
    const cx = 700 + move(t, 0, 1.75, -80, 40);
    // the kid leads, the crowd pours in behind
    if (t > 1.7) for (let row = 0; row < 3; row++) for (let i = 8; i >= 0; i--) {
      const id = i + row * 3, stop = 215 - i * 105 - row * 38, arrive = 2.55 + i * 0.13 + row * 0.12, x = stop - 720 * Math.max(0, arrive - t);
      if (x < -1000) continue; const y = GROUND - 64 + row * 46, k = ease(prog(t, arrive - 0.1, arrive + 0.15));
      person(q, { ...PEOPLE[(id * 5 + row) % 6], x, y: y - k * hop(t, id, 30), s: 1.02 + row * 0.08, dir: 1, pose: mix(walk(x / 66 + id, 1.15), cheer(t, id), k) });
    }
    E.cart(q, cx, { sign: T.cart, roll: cx / 47, stock: t > 2.9 ? 4 : 0 });
    const up = ease(prog(t, 1.95, 2.3)), push = walk(cx / 74, 0.55); push.lean = 0.3; push.head = 0.35; push.arms = [[1.1, 1.35], [1, 1.25]];
    const slow = mix(push, sad(t), ease(prog(t, 1.5, 1.8)));
    const joy = t > 3.1 ? cheer(t, 2) : stand(t);
    hero = person(q, { ...HERO, x: cx - 262 , y: GROUND - (t > 3.1 ? hop(t, 0, 46) : 0), dir: t > 2.05 ? -1 : 1, pose: t < 2.05 ? slow : mix(sad(t), joy, up) });
    const kx = t < 1.2 ? -200 : move(t, 1.2, 1.95, -200, 215), pt = stand(t); pt.arms[0] = [1.75, 1.7];
    kid = person(q, { ...KID, x: kx, y: GROUND + 66 - (t > 3.1 ? hop(t, 1, 40) : 0), dir: 1, pose: t > 3.1 ? cheer(t, 1) : mix(walk(kx / 40, 1.2), pt, ease(prog(t, 1.85, 2.05))) });
    E.tag(q, T.tagKid, kid.head[0], kid.head[1] - 150, C.kid, t, 1.2, 1.95); E.tag(q, T.tagKid, kid.head[0], kid.head[1] - 150, C.kid, t, 3.25);
  });
  if (t > 3) E.confetti(g, t, 3);
  const over = () => {
    const sold = soldAt(t + 14);
    E.hud(g, [T.day, 100], [T.sold, sold.toLocaleString('en-US')], t > 2.8 && t < 5.8 ? 0.5 + 0.5 * Math.sin(t * 25) : 0);
    caption(g, [{ text: T.done, size: 108 }], t, 0.25, 1.75, 410);
    caption(g, [{ text: T.back1, size: 112 }, { text: T.back2, size: 122, color: '#ffc53d' }], t, 3.3, 5.95, 390);
    bubble(g, T.found, t, 1.95, 3.2, 420, 680, [kid.head[0], kid.head[1] - 125], { size: 96 });
  };
  return { vignette: lerp(0.8, 0.35, prog(t, 1.9, 2.4)), over };
}

function shop(g, t, T) {
  const cam = { x: move(t, 0, 2.6, 150, 0), y: 0, z: lerp(1.0, 1.1, ease(prog(t, 1, 4))) };
  if (t > 4) cam.z = lerp(1.1, 1, ease(prog(t, 4, 5)));
  E.drawStreet(g, cam, E.street('night', 1));
  let hero, kid, little; const give = ease(prog(t, 2.3, 2.8)), took = t > 2.85, joy = t > 4.1;
  E.layer(g, cam, 1, q => {
    const x0 = 60, w = 960, top = GROUND - 760, base = GROUND - 62;
    E.box(q, x0, top, w, base - top, 10, '#d9534a', INK, 10); q.fillStyle = 'rgba(40,10,50,.18)'; for (let y = top + 40; y < base; y += 44) q.fillRect(x0 + 6, y, w - 12, 5);
    E.box(q, x0 - 22, top - 30, w + 44, 44, 8, '#ffb52e', INK, 9);
    const f = q.createLinearGradient(0, base - 330, 0, base); f.addColorStop(0, '#fff3bf'); f.addColorStop(1, '#ffc562');
    E.box(q, x0 + 50, base - 330, 560, 262, 10, f, INK, 9); E.box(q, x0 + 670, base - 330, 220, 326, 10, f, INK, 9);
    q.fillStyle = INK; q.fillRect(x0 + 776, base - 330, 9, 326); q.fillRect(x0 + 325, base - 330, 9, 262);
    for (let i = 0; i < 6; i++) E.waffle(q, x0 + 108 + i * 88, base - 102, 31, 0.06 * (i % 3 - 1));
    E.awning(q, x0 + 20, base - 392, w - 40, 74, ['#fff3e6', '#ffb52e']);
    q.save(); q.font = '900 112px Rubik'; q.textAlign = 'center'; q.textBaseline = 'middle'; const m = q.measureText(T.shop).width, k = Math.min(1, 820 / m);
    E.box(q, x0 + 40, top + 48, w - 80, 172, 26, '#2a2140', INK, 9);
    for (let i = 0; i < 30; i++) { const u = i / 30 * 2 * (w - 110 + 142), W1 = w - 110, H1 = 142; let bx, by; if (u < W1) [bx, by] = [u, 0]; else if (u < W1 + H1) [bx, by] = [W1, u - W1]; else if (u < 2 * W1 + H1) [bx, by] = [2 * W1 + H1 - u, H1]; else [bx, by] = [0, 2 * (W1 + H1) - u];
      q.fillStyle = (i + Math.floor(t * 4)) % 2 ? '#fff3bf' : '#a8763a'; E.dot(q, [x0 + 55 + bx, top + 63 + by], 7); }
    q.translate(x0 + w / 2, top + 140); q.scale(k, k); q.shadowColor = '#ff9d2e'; q.shadowBlur = 34; q.fillStyle = '#ffd76a'; q.fillText(T.shop, 0, 0); q.shadowBlur = 0; q.fillStyle = '#fff6d6'; q.globalAlpha = 0.5; q.fillText(T.shop, 0, -2); q.restore();
    E.glow(q, 540, top + 140, 640, 'rgba(255,150,50,.38)'); E.glow(q, 390, base - 60, 560, 'rgba(255,190,90,.42)');
    // happy customers behind
    for (let i = 0; i < 3; i++) person(q, { ...PEOPLE[i + 1], x: 820 + i * 125, y: GROUND - 34 - hop(t, i, joy ? 30 : 7), s: 1.02, dir: -1, hold: 'waffle', pose: joy ? cheer(t, i) : (p => { p.arms[0] = [0.7, 2.1]; return p; })(stand(t + i)) });
    hero = person(q, { ...HERO, s: 1.24, x: 690, y: GROUND + 14 - (joy ? hop(t, 0, 34) : 0), dir: -1, pose: joy ? cheer(t, 4) : (p => { p.arms = [[0.5, 1.9], [-0.5, 0.9]]; return p; })(stand(t)) });
    // the kid from day 99, grown up and in an apron, now does the giving
    const lk = stand(t); lk.arms[0] = [0.5, 1.75]; const gv = reach(-0.4); gv.lean = 0.28;
    kid = person(q, { s: 1.08, hat: KID.hat, apron: '#ffb52e', x: 505, y: GROUND + 40 - (joy ? hop(t, 1, 34) : 0), dir: -1, hold: took ? undefined : 'waffle', pose: joy ? cheer(t, 3) : took ? mix(gv, stand(t), ease(prog(t, 3.2, 3.7))) : mix(lk, gv, give) });
    E.tag(q, T.tagGrown, kid.head[0], kid.head[1] - 140, C.kid, t, 0, 1.12); E.tag(q, T.tagGrown, kid.head[0], kid.head[1] - 140, C.kid, t, 4.05);
    const lx = move(t, 0, 1.05, -120, 265), bite = stand(t); bite.arms[0] = [0.8, 2.35];
    const lp = t < 2.4 ? mix(walk(lx / 42, 0.75), sad(t), ease(prog(t, 0.95, 1.15))) : mix(mix(sad(t), reach(0.4), ease(prog(t, 2.4, 2.8))), bite, ease(prog(t, 3.1, 3.5)));
    little = person(q, { s: 0.7, big: 1.22, hat: '#d9727a', x: lx, y: GROUND + 58 - (joy ? hop(t, 2, 34) : 0), dir: 1, hold: took ? 'waffle' : undefined, pose: lp });
    if (took) E.glow(q, little.hand[0], little.hand[1] - 20, 230 * E.outBack(prog(t, 2.85, 3.2)), 'rgba(255,190,80,.7)');
    if (t > 3.1) for (let i = 0; i < 9; i++) { const k = prog(t, 3.1 + i * 0.3, 4.5 + i * 0.3); if (k > 0 && k < 1) heart(q, little.head[0] - 60 + (i % 5) * 34, little.head[1] - 80 - k * 220, 17 + (i % 3) * 5, 1 - k); }
  });
  E.drift(g, t, { n: 60, speed: 70, color: '#ffd98a', up: true, size: 5 });
  if (joy) E.confetti(g, t, 4.1);
  const over = () => {
    bubble(g, T.poor2, t, 1.1, 2.25, 210, 960, [little.head[0], little.head[1] - 120], { size: 56 });
    bubble(g, T.free, t, 2.45, 3.95, 400, 900, [kid.head[0], kid.head[1] - 110], { size: 82 });
    caption(g, [{ text: T.later, size: 108 }], t, 0.15, 2.2, 400);
    caption(g, [{ text: T.end1, size: 138 }, { text: T.end2, size: 150, color: '#ffc53d' }], t, 4.05, 99, 300);
  };
  return { vignette: 0.6, over };
}

export const SCENES = [[0, opening], [4, rival], [8, gift], [14, crowd], [20, shop]];

export function draw(g, frame, story) {
  const t = frame / story.fps; let i = SCENES.length - 1; while (SCENES[i][0] > t) i--;
  const [t0, scene] = SCENES[i], local = t - t0;
  clock = story.beat || clock; sceneStart = t0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const look = scene(g, local, story.text);
  E.finish(g, frame, { ...look, handle: story.handle });
  look.over();
  // quick flash on every cut, bigger on the turn at 16 s
  const flash = i && local < 0.13 ? 0.55 * (1 - local / 0.13) : t >= 16 && t < 16.2 ? 0.7 * (1 - (t - 16) / 0.2) : 0;
  if (flash) { g.fillStyle = `rgba(255,250,235,${flash})`; g.fillRect(0, 0, W, H); }
}
