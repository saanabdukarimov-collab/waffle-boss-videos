import * as E from '../../src/engine.js';
const { W, H, GROUND, INK, prog, move, ease, lerp, person, walk, stand, mix, caption, bubble, tag } = E;

// The ragged builder from the channel banner, and the neighbour who always starts tomorrow.
const HERO = { hat: '#7b6550', top: '#8d7768', topShade: '#6f5c50', pants: '#4b4554', patches: true, s: 1.12 };
const LAZY = { top: '#ff8a5c', topShade: '#d96a42', pants: '#3b6fb5', hair: '#e2b04a', glasses: true, s: 1.12 };
const C = { hero: '#e2562f', lazy: '#3b6fd0', today: '#1f9d5c' };
const HOUSE = 600, TENT = 215;

let clock, sceneStart = 0;
const hop = (t, i = 0, h = 30) => Math.abs(Math.sin((t + sceneStart - clock.from) * Math.PI * clock.bpm / 60 + i * 1.7)) * h;
const lounge = t => ({ legs: [[1.38, 0.35], [1.2, 0.12 + 0.08 * Math.sin(t * 5)]], arms: [[0.9, 2.2 + 0.08 * Math.sin(t * 3)], [-2.2, -3.6]], lean: -0.42, head: 0.16 });
const place = { legs: [[1.25, -0.1], [0.1, -1.15]], arms: [[0.85, 1.05], [0.6, 0.8]], lean: 0.55, head: 0.1 };
const carry = p => ({ ...p, arms: [[0.55, 1.5], [0.4, 1.4]] });
const tired = t => ({ legs: [[1.35, -0.1], [-0.05, -1.3]], arms: [[0.35, 0.5], [0.15, 0.2]], lean: 0.42 + 0.03 * Math.sin(t * 4), head: 0.45 });
const cheer = (t, i = 0) => { const p = stand(t), a = Math.sin(t * 11 + i) * 0.2; p.arms = [[2.3 + a, 2.75 + a], [-2.3 + a, -2.75 + a]]; return p; };
const over = (h, dy) => [h[0], h[1] + dy];

function neighbour(q, t, o = {}) {
  E.tent(q, TENT - 40, GROUND - 40); E.deckchair(q, TENT + 45, GROUND + 26);
  return person(q, { ...LAZY, x: TENT + 40, y: GROUND + 26, dir: 1, hold: 'cup', pose: lounge(t), ...o });
}

// One day of work: walk in from the left of the wall with a brick, kneel, set it, stand up. k runs 0..1.
function layOne(q, k, t, x0 = 430, x1 = 560) {
  const x = lerp(x0, x1, ease(prog(k, 0, 0.45))), down = ease(prog(k, 0.45, 0.62)) * (1 - ease(prog(k, 0.82, 1)));
  return person(q, { ...HERO, x, y: GROUND + 22, dir: 1, hold: k < 0.68 ? 'brick' : undefined, pose: mix(k < 0.45 ? carry(walk(x / 60, 0.7)) : carry(stand(t)), place, down) });
}

function opening(g, t, T) {
  const cam = { x: move(t, 0, 5, -14, 16), y: 0, z: lerp(1.12, 1.02, ease(prog(t, 0, 4))) };
  E.drawStreet(g, cam, E.lot('day', 2), q => { E.rays(q, 800, 500, 950, 12, t * 0.06, 'rgba(255,250,215,1)', 0.4); q.fillStyle = '#fff6cf'; E.dot(q, [800, 500], 72); });
  let a, b; const n = t < 1.55 ? 0 : t < 3.6 ? 1 : 2;
  E.layer(g, cam, 1, q => {
    b = neighbour(q, t); E.house(q, HOUSE, n / 171);
    a = layOne(q, t < 2.1 ? prog(t, -0.6, 2.4) : prog(t, 2.2, 4.4), t);
    if (t > 1.55 && t < 2) puff(q, HOUSE + 10, GROUND - 8, prog(t, 1.55, 2));
    if (t > 3.6 && t < 4.05) puff(q, HOUSE + 50, GROUND - 8, prog(t, 3.6, 4.05));
    tag(q, T.tagHero, a.head[0], a.head[1] - 150, C.hero); tag(q, T.tagLazy, b.head[0], b.head[1] - 125, C.lazy, t, 0, 1.5); tag(q, T.tagLazy, b.head[0], b.head[1] - 125, C.lazy, t, 4.0);
  });
  return { vignette: 0.35, over: () => {
    E.hud(g, [T.day, n < 2 ? 1 : 2], [T.off, '0']);
    caption(g, [{ text: T.hook1, size: 124 }, { text: T.hook2, size: 104, color: '#ffc53d' }], t, 0, 4.9, 380);
    bubble(g, T.lazy1, t, 1.5, 3.9, 210, 920, over(b.head, -58), { size: 42 });
  } };
}

function puff(g, x, y, k) { g.save(); g.globalAlpha = 1 - k; g.fillStyle = '#fff3dc'; for (let i = 0; i < 7; i++) { const a = -Math.PI * (i / 6); E.dot(g, [x + Math.cos(a) * 70 * k, y + Math.sin(a) * 46 * k], 13 * (1 - k * 0.5)); } g.restore(); }

// Five seconds, 300 days: the weather changes, the work doesn't.
const SPELLS = [['gold', 0], ['rain', 1.26], ['night', 2.52], ['day', 3.78]];
const wall = t => lerp(0.02, 0.86, prog(t, 0, 5));
function grind(g, t, T) {
  const cam = { x: move(t, 0, 5, 0, 26), y: 0, z: 1.03 }; let i = 3; while (SPELLS[i][1] > t) i--;
  const [name, from] = SPELLS[i], u = t - from;
  E.drawStreet(g, cam, E.lot(name, 2)); let a, b;
  E.layer(g, cam, 1, q => {
    if (name === 'night') { q.save(); q.fillStyle = '#eef2ff'; q.beginPath(); q.ellipse(540, GROUND + 60, 900, 40, 0, 0, 7); q.fill(); q.restore(); }
    b = neighbour(q, t, name === 'rain' ? { holdBack: 'umbrella' } : {});
    E.house(q, HOUSE, wall(t), {});
    const k = (t % 0.63) / 0.63; a = layOne(q, k, t, 480, 575);
    if (k > 0.66) puff(q, HOUSE + 60, GROUND - wall(t) * 475, (k - 0.66) / 0.34);
    tag(q, T.tagHero, a.head[0], a.head[1] - 150, C.hero); tag(q, T.tagLazy, b.head[0], b.head[1] - 125, C.lazy, t, 0, 1.3); tag(q, T.tagLazy, b.head[0], b.head[1] - 125, C.lazy, t, 4.6);
  });
  if (name === 'rain') E.rain(g, t); if (name === 'night') E.drift(g, t, { n: 130, speed: 260 });
  if (i && u < 0.1) { g.fillStyle = `rgba(255,250,235,${0.5 * (1 - u / 0.1)})`; g.fillRect(0, 0, W, H); }
  return { vignette: name === 'day' || name === 'gold' ? 0.4 : 0.7, over: () => {
    E.hud(g, [T.day, 3 + Math.floor(297 * prog(t, 0, 5))], [T.off, '0']);
    const word = [T.grind1, T.grind2, T.grind3, null][i];
    if (word) caption(g, [{ text: word, size: 120, color: '#8fd0ff' }, { text: T.grindA, size: 128 }], u + 0.01, 0.01, 1.4, 380);
    else caption(g, [{ text: T.grind4, size: 150, color: '#ffc53d' }], u, 0.02, 1.4, 420);
    if (i > 0) bubble(g, T.lazy2, t, 1.4, 4.5, 200, 945, over(b.head, -58), { size: 44 });
  } };
}

function doubt(g, t, T) {
  const cam = { x: move(t, 0.4, 2.6, 0, 20), y: 0, z: lerp(1.04, 1.22, ease(prog(t, 0.2, 3))) };
  E.drawStreet(g, cam, E.lot('night', 2), q => { E.glow(q, 230, 470, 330, 'rgba(180,190,255,.6)'); q.fillStyle = '#f5f1e0'; E.dot(q, [230, 470], 66); }); let a, b;
  E.layer(g, cam, 1, q => {
    b = neighbour(q, t); E.house(q, HOUSE, t < 3.3 ? 0.985 : 1);
    const up = ease(prog(t, 2.0, 2.45)), set = ease(prog(t, 2.9, 3.25));
    const reach = { ...stand(t), arms: [[1.9, 2.3], [1.5, 1.9]], lean: 0.12 };
    a = person(q, { ...HERO, x: 520, y: GROUND + 22, dir: 1, hold: t < 3.3 && t > 2.1 ? 'brick' : undefined, pose: mix(mix(tired(t), carry(stand(t)), up), reach, set) });
    if (t <= 2.1) E.brick(q, 566, GROUND - 6, 62, 32); if (t > 3.3) E.glow(q, HOUSE + 420, GROUND - 470, 260 * E.outBack(prog(t, 3.3, 3.6)), 'rgba(255,200,90,.8)');
    tag(q, T.tagHero, a.head[0], a.head[1] - 150, C.hero, t, 0, 2.2); tag(q, T.tagLazy, b.head[0], b.head[1] - 125, C.lazy, t, 0, 0.7);
  });
  E.drift(g, t, { n: 50, speed: 70 });
  return { tint: 'rgba(60,60,160,.2)', vignette: 0.75, over: () => {
    E.hud(g, [T.day, 364 + (t > 3.3 ? 1 : 0)], [T.off, '0'], 0);
    caption(g, [{ text: T.quit, size: 96, color: '#ffc53d' }], t, 0.1, 3.95, 350);
    bubble(g, T.skip, t, 0.7, 2.2, 290, 740, over(b.head, -66), { size: 62 });
    bubble(g, T.no, t, 2.35, 3.8, 520, 660, over(a.head, -88), { size: 104 });
  } };
}

function calm(g, t, T) { // two quiet seconds: roof on, sky closing in
  const cam = { x: Math.sin(t * 40) * 3 * prog(t, 1, 2), y: 0, z: lerp(1.12, 1.0, ease(t / 2)) };
  E.drawStreet(g, cam, E.lot('storm', 2)); let a, b;
  E.layer(g, cam, 1, q => {
    b = neighbour(q, t, { pose: mix(lounge(t), { ...lounge(t), lean: 0.05, head: -0.35 }, ease(prog(t, 0.8, 1.2))) });
    E.house(q, HOUSE, 1, { roof: ease(prog(t, 0, 0.35)) });
    a = person(q, { ...HERO, x: 500, y: GROUND + 22, dir: 1, pose: { ...stand(t), head: -0.3 } });
    tag(q, T.tagHero, a.head[0], a.head[1] - 150, C.hero); tag(q, T.tagLazy, b.head[0], b.head[1] - 125, C.lazy);
  });
  leaves(g, t, 0.5 + t);
  return { tint: 'rgba(30,45,80,.4)', vignette: 0.9, over: () => { E.hud(g, [T.day, 365], [T.off, '0']); caption(g, [{ text: T.storm, size: 124 }], t, 0.3, 1.95, 390); } };
}

function leaves(g, t, wind) {
  const r = E.rng(21); for (let i = 0; i < 34; i++) { const v = 500 + r() * 900, y0 = 500 + r() * 1100, x = W + 100 - ((r() * 1500 + t * v * wind) % 1500), y = y0 + Math.sin(t * 5 + i) * 40; g.save(); g.translate(x, y); g.rotate(t * 7 + i); g.fillStyle = i % 2 ? '#a9803f' : '#5f7a48'; g.beginPath(); g.ellipse(0, 0, 15, 7, 0, 0, 7); g.fill(); g.restore(); }
}

function storm(g, t, T) {
  const hit = [0, 1.26, 2.52].map(b => t - b).filter(d => d >= 0).pop(), jolt = Math.max(0, 1 - hit / 0.45);
  const cam = { x: move(t, 1.9, 3, -40, 75) + Math.sin(t * 70) * 12 * jolt, y: Math.cos(t * 61) * 9 * jolt, z: move(t, 1.9, 3.2, 0.98, 1.1) };
  E.drawStreet(g, cam, E.lot('storm', 2), q => {
    if (hit < 0.35) { q.save(); q.strokeStyle = '#fff'; q.lineJoin = 'round'; q.shadowColor = '#9fd0ff'; q.shadowBlur = 40; q.lineWidth = 13 * (1 - hit / 0.4); const r = E.rng(3 + Math.floor(t / 1.26)); let x = 180 + r() * 600, y = 0; q.beginPath(); q.moveTo(x, y); while (y < 1000) { x += (r() - 0.5) * 170; y += 70 + r() * 70; q.lineTo(x, y); } q.stroke(); q.restore(); }
  });
  E.layer(g, cam, 1, q => {
    const f = Math.max(0, t - 0.25), fly = (x, y, vx, vy, w) => [x - vx * f * f, y - vy * f * f + 60 * Math.sin(f * 5), -w * f];
    const T1 = fly(TENT - 40, GROUND - 40, 330, 420, 2.4); E.tent(q, T1[0], T1[1], T1[2], 24 * Math.sin(t * 30));
    const D1 = fly(TENT + 45, GROUND + 26, 420, 260, 5); E.deckchair(q, D1[0], D1[1], D1[2]);
    // clinging to the fence post, legs in the wind
    E.box(q, 468, GROUND - 330, 30, 360, 6, '#c9a26e', INK, 8);
    q.save(); q.translate(478, GROUND - 235); q.rotate(1.25 + 0.09 * Math.sin(t * 17));
    const s = LAZY.s; person(q, { ...LAZY, s, glasses: false, x: -6, y: 372, dir: 1, pose: { legs: [[0.25 + 0.35 * Math.sin(t * 21), 0.1], [-0.25 + 0.35 * Math.sin(t * 21 + 2), -0.3]], arms: [[2.75, 2.95], [2.5, 2.8]], lean: 0.04, head: -0.2 } }); q.restore();
    E.house(q, HOUSE, 1, { roof: 1, lit: true });
    q.save(); q.beginPath(); q.rect(HOUSE + 254, GROUND - 279, 132, 112); q.clip(); // the builder, safe behind the glass
    person(q, { ...HERO, s: 0.62, x: HOUSE + 290, y: GROUND + 2, dir: -1, pose: stand(t) }); q.restore();
  });
  E.rain(g, t, 230, 0.55); leaves(g, t, 1.6);
  if (hit < 0.22) { g.fillStyle = `rgba(225,238,255,${0.75 * (1 - hit / 0.22)})`; g.fillRect(0, 0, W, H); }
  return { tint: 'rgba(60,80,130,.25)', vignette: 0.6, over: () => { E.hud(g, [T.day, 365], [T.off, '0']); caption(g, [{ text: T.stands1, size: 112 }, { text: T.stands2, size: 106, color: '#ffc53d' }], t, 1.26, 3.95, 380); } };
}

function door(g, t, T) {
  const cam = { x: move(t, 0, 4, -20, 10), y: 0, z: lerp(1, 1.08, ease(t / 4)) }; let a, b;
  E.drawStreet(g, cam, E.lot('storm', 5));
  const give = ease(prog(t, 2.0, 2.5)), took = t > 2.6;
  E.layer(g, cam, 1, q => {
    q.save(); q.translate(0, GROUND); q.scale(1.75, 1.75); q.translate(0, -GROUND); E.house(q, 290, 1, { roof: 1, lit: true, open: t > 0.3 }); q.restore();
    const lk = carry(stand(t)), gv = { ...stand(t), arms: [[1.05, 1.25], [0.9, 1.15]], lean: 0.2 };
    if (t > 0.3) a = person(q, { ...HERO, s: 1.2, x: move(t, 0.3, 0.8, 730, 690), y: GROUND + 14, dir: -1, hold: t > 1.7 && !took ? 'brick' : undefined, pose: took ? mix(gv, stand(t), ease(prog(t, 2.9, 3.3))) : mix(t > 1.7 ? lk : stand(t), gv, give) });
    const shiver = Math.sin(t * 46) * 0.035 * (1 - prog(t, 2.6, 3)); const cold = { legs: [[0.12, -0.1], [-0.05, -0.25]], arms: [[0.5, 2.3 + shiver], [0.4, 2.1]], lean: 0.2 + shiver, head: 0.3 };
    const get = { ...stand(t), arms: [[1.15, 1.35], [0.95, 1.2]], lean: 0.12 }, own = { ...carry(stand(t)), head: 0.25 };
    b = person(q, { ...LAZY, glasses: false, s: 1.14, x: 330, y: GROUND + 30, dir: 1, hold: took ? 'brick' : undefined, pose: t < 2 ? cold : mix(mix(cold, get, give), own, ease(prog(t, 2.9, 3.3))) });
    if (took) E.glow(q, b.hand[0] + 10, b.hand[1] - 20, 270 * E.outBack(prog(t, 2.6, 3)), 'rgba(255,190,80,.8)');
    tag(q, T.tagLazy, b.head[0], b.head[1] - 115, C.lazy, t, 0, 2.6); tag(q, T.tagToday, b.head[0], b.head[1] - 115, C.today, t, 2.85);
  });
  E.rain(g, t, 150, 0.2);
  return { tint: 'rgba(30,45,80,.2)', vignette: 0.75, over: () => { E.hud(g, [T.day, 365], [T.off, '0']); if (a) { bubble(g, T.come, t, 0.65, 1.85, 640, 640, over(a.head, -92), { size: 88 }); bubble(g, T.start, t, 2.0, 3.9, 620, 640, over(a.head, -92), { size: 88 }); } } };
}

function morning(g, t, T) {
  const cam = { x: 0, y: 0, z: lerp(1.1, 1.0, ease(prog(t, 0, 1.6))) }; let a, b; const set = t > 1.1;
  E.drawStreet(g, cam, E.lot('day', 2), q => { E.rays(q, 560, 760, 1300, 16, t * 0.07, 'rgba(255,246,200,1)', 0.55); q.fillStyle = '#fff6cf'; E.dot(q, [560, 760], 80); });
  E.layer(g, cam, 1, q => {
    E.house(q, HOUSE, 1, { roof: 1 });
    for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1; q.fillStyle = `rgba(255,255,255,${0.7 * (1 - k)})`; E.dot(q, [HOUSE + 362 + k * 70, GROUND - 700 - k * 190], 18 + k * 34); }
    a = person(q, { ...HERO, x: 520, y: GROUND + 24 - (t > 1.9 ? hop(t) : 0), dir: -1, hold: t > 1.9 ? undefined : 'cup', pose: t > 1.9 ? cheer(t) : { ...stand(t), arms: [[0.7, 2.1], [-0.2, -0.05]] } });
    if (set) E.brick(q, 262, GROUND + 6, 62, 32);
    b = person(q, { ...LAZY, glasses: false, x: 170, y: GROUND + 34 - (t > 1.9 ? hop(t, 1) : 0), dir: 1, hold: set ? undefined : 'brick', pose: t > 1.9 ? cheer(t, 2) : mix(carry(stand(t)), place, ease(prog(t, 0.45, 0.95)) * (1 - ease(prog(t, 1.4, 1.85)))) });
    if (set) puff(q, 293, GROUND + 30, prog(t, 1.1, 1.6));
    tag(q, T.tagHero, a.head[0], a.head[1] - 150, C.hero); tag(q, T.tagToday, b.head[0], b.head[1] - 115, C.today);
  });
  E.confetti(g, t, 1.9);
  return { vignette: 0.35, over: () => { E.hud(g, [T.day, 1], [T.off, '0']); caption(g, [{ text: T.end1, size: 112 }, { text: T.end2, size: 112, color: '#ffc53d' }], t, 0.3, 99, 380); } };
}

export const SCENES = [[0, opening], [5, grind], [10, doubt], [14, calm], [16, storm], [20, door], [24, morning]];

export function draw(g, frame, story) {
  const t = frame / story.fps; let i = SCENES.length - 1; while (SCENES[i][0] > t) i--;
  const [t0, scene] = SCENES[i], local = t - t0; clock = story.beat; sceneStart = t0;
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
  const look = scene(g, local, story.text);
  E.finish(g, frame, { ...look, handle: story.handle }); look.over();
  const flash = i && i !== 3 && local < 0.13 ? 0.5 * (1 - local / 0.13) : 0;
  if (flash) { g.fillStyle = `rgba(255,250,235,${flash})`; g.fillRect(0, 0, W, H); }
}
