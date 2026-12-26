// Channel art: banner (2560x1440, phones show only the middle 1546x423) and profile picture.
import { INK, rng, makeCanvas, box, rr, glow, rays, dot, person, star, awning } from '../src/engine.js';

export const NAME = ['RAGS TO', 'STICKS'], TAGLINE = 'STICKMAN STORIES. BIG DREAMS.';
const font = px => `900 ${px}px Rubik`;

function text(g, s, x, y, px, color) {
  g.font = font(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
  g.strokeStyle = INK; g.lineWidth = px * 0.24; g.strokeText(s, x, y + px * 0.07); g.strokeText(s, x, y);
  g.fillStyle = color; g.fillText(s, x, y);
}

// The U.S. flag: 13 stripes, 50 stars, canton 7 stripes high and 0.4 of the fly.
function flag(g, x, y, h) {
  const w = h * 1.9, s = h / 13, cw = w * 0.4, ch = s * 7;
  g.save(); g.translate(x, y);
  for (let i = 0; i < 13; i++) { g.fillStyle = i % 2 ? '#fff' : '#d8293a'; g.fillRect(0, i * s, w, s + 0.5); }
  g.fillStyle = '#23408e'; g.fillRect(0, 0, cw, ch); g.fillStyle = '#fff';
  for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) star(g, cw * (1 + 2 * c + r % 2) / 12, ch * (r + 1) / 10, h * 0.031);
  g.strokeStyle = INK; g.lineWidth = 7; g.lineJoin = 'round'; g.strokeRect(0, 0, w, h); g.restore();
}

function flagpole(g, x, y, h) {
  g.fillStyle = INK; g.fillRect(x - 13, y - 14, 14, h + 150); g.fillStyle = '#ffc53d'; g.strokeStyle = INK; g.lineWidth = 6;
  g.beginPath(); g.arc(x - 6, y - 22, 13, 0, 7); g.fill(); g.stroke(); flag(g, x, y, h);
}

function building(g, x, base, w, h, wall, trim, sign, r) {
  const top = base - h;
  box(g, x, top, w, h, 4, wall, INK, 8); g.fillStyle = 'rgba(20,10,50,.13)'; g.fillRect(x + w * 0.74, top + 4, w * 0.26 - 4, h - 8);
  box(g, x - 13, top - 28, w + 26, 36, 6, wall, INK, 8);
  for (let yy = top + 46; yy < base - 380; yy += 128) for (let i = 0; i < 3; i++) {
    const wx = x + 36 + i * (w - 72 - 70) / 2; box(g, wx, yy, 70, 86, 6, r() < 0.3 ? '#fff0a8' : '#cdeeff', INK, 6);
    g.fillStyle = INK; g.fillRect(wx + 32, yy, 6, 86); box(g, wx - 8, yy + 84, 86, 13, 4, '#efe6df', INK, 5);
  }
  box(g, x + 22, base - 352, w - 44, 74, 10, trim, INK, 7);
  g.font = font(44); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(sign, x + w / 2, base - 312);
  box(g, x + 28, base - 186, w - 160, 150, 6, '#fff0a8', INK, 7); box(g, x + w - 110, base - 192, 80, 190, 6, '#6b4a5e', INK, 7);
  awning(g, x + 14, base - 262, w - 28, 50, ['#fff3e6', trim]);
}

function skyline(g, color, base, hmin, hmax, seed) {
  const r = rng(seed);
  for (let x = -20; x < 2560;) {
    const w = 80 + r() * 90, h = hmin + r() * (hmax - hmin); g.fillStyle = color; g.fillRect(x, base - h, w + 1, h);
    g.fillStyle = 'rgba(255,240,170,.5)';
    for (let a = x + 16; a < x + w - 20; a += 28) for (let b = base - h + 22; b < base; b += 38) if (r() < 0.25) g.fillRect(a, b, 11, 17);
    x += w;
  }
}

// Stepped Art Deco tower with a mast.
function tower(g, x, base, h, color) {
  g.fillStyle = color;
  for (const [w, k] of [[190, 0.5], [140, 0.72], [96, 0.84], [52, 0.9]]) g.fillRect(x - w / 2, base - h * k, w, h * k);
  g.beginPath(); g.moveTo(x - 12, base - h * 0.89); g.lineTo(x, base - h); g.lineTo(x + 12, base - h * 0.89); g.fill();
}

function taxi(g, x, y) {
  g.save(); g.translate(x, y); g.lineJoin = 'round'; g.strokeStyle = INK; g.lineWidth = 9;
  g.fillStyle = 'rgba(10,8,30,.3)'; g.beginPath(); g.ellipse(0, 4, 330, 20, 0, 0, 7); g.fill();
  box(g, -62, -262, 124, 42, 8, '#fff3dc', INK, 7); g.font = font(32); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = INK; g.fillText('TAXI', 0, -239);
  g.fillStyle = '#ffc53d'; g.beginPath(); g.moveTo(-180, -122); g.lineTo(-128, -218); g.lineTo(110, -218); g.lineTo(186, -122); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = '#cdeeff'; g.lineWidth = 7;
  for (const p of [[-148, -126, -112, -198, -14, -198, -14, -126], [10, -126, 10, -198, 98, -198, 150, -126]]) { g.beginPath(); for (let i = 0; i < 8; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); g.stroke(); }
  rr(g, -300, -130, 600, 96, 30); g.fillStyle = '#ffc53d'; g.fill(); g.lineWidth = 9; g.stroke();
  for (let i = 0; i < 22; i++) { g.fillStyle = i % 2 ? '#fff' : INK; g.fillRect(-220 + i * 20, -92, 20, 12); g.fillStyle = i % 2 ? INK : '#fff'; g.fillRect(-220 + i * 20, -80, 20, 12); }
  box(g, 268, -112, 30, 28, 8, '#fff6c9', INK, 6); box(g, -298, -112, 24, 28, 8, '#d8293a', INK, 6);
  for (const w of [-180, 180]) { g.fillStyle = INK; dot(g, [w, -34], 52); g.fillStyle = '#c9cede'; dot(g, [w, -34], 27); g.fillStyle = INK; dot(g, [w, -34], 9); }
  g.restore();
}

function moneyBag(g, x, y, s) {
  g.save(); g.translate(x, y); g.scale(s, s); g.strokeStyle = INK; g.lineWidth = 8; g.lineJoin = 'round'; g.fillStyle = '#3fae6b';
  g.beginPath(); g.moveTo(-20, 14); g.lineTo(-32, -16); g.lineTo(32, -16); g.lineTo(20, 14); g.closePath(); g.fill(); g.stroke();
  g.beginPath(); g.moveTo(-20, 14); g.bezierCurveTo(-92, 70, -76, 132, 0, 132); g.bezierCurveTo(76, 132, 92, 70, 20, 14); g.closePath(); g.fill(); g.stroke();
  box(g, -27, 5, 54, 16, 7, '#ffc53d', INK, 6); g.font = font(74); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText('$', 0, 80); g.restore();
}

const SUIT = { top: '#2f55b8', topShade: '#23408e', pants: '#23264a', tie: '#d8293a', hat: 'sam', shades: true };

export function banner() {
  const c = makeCanvas(2560, 1440), g = c.getContext('2d'), base = 985, feet = 1050, r = rng(12);
  const f = g.createLinearGradient(0, 0, 0, base); ['#2f8fe0', '#8fd0f7', '#ffe9b8'].forEach((k, i) => f.addColorStop(i / 2, k));
  g.fillStyle = f; g.fillRect(0, 0, 2560, 1440);
  rays(g, 1280, 800, 1700, 22, 0.07, 'rgba(255,255,255,.95)', 0.5); glow(g, 1280, 760, 900, 'rgba(255,214,120,.8)', 0.8);
  skyline(g, '#8cc3e2', base, 210, 420, 4); tower(g, 960, base, 800, '#7db6da'); tower(g, 1640, base, 690, '#7db6da');
  skyline(g, '#6ea3cd', base, 90, 230, 8);
  building(g, -60, base, 360, 800, '#e8786a', '#23408e', 'DINER', r); building(g, 2262, base, 322, 830, '#f2a65e', '#d8293a', 'WAFFLES', r);
  building(g, 314, base, 300, 640, '#7fc2b0', '#d8293a', 'COFFEE', r); building(g, 1946, base, 300, 660, '#f4cf73', '#23408e', 'BANK', r);
  flagpole(g, 330, 150, 150); flagpole(g, 1962, 130, 150);
  // sidewalk, curb, road
  const w = g.createLinearGradient(0, base, 0, base + 170); w.addColorStop(0, '#a49db8'); w.addColorStop(0.5, '#c9c3d6'); g.fillStyle = w; g.fillRect(0, base, 2560, 200);
  g.strokeStyle = '#a49db8'; g.lineWidth = 5; for (let x = -1300; x < 3900; x += 170) { g.beginPath(); g.moveTo(1280 + (x - 1280) * 0.88, base); g.lineTo(1280 + (x - 1280) * 1.1, base + 160); g.stroke(); }
  g.fillStyle = INK; g.fillRect(0, base - 4, 2560, 8); g.fillStyle = '#a49db8'; g.fillRect(0, base + 150, 2560, 36); g.fillStyle = INK; g.fillRect(0, base + 145, 2560, 7); g.fillRect(0, base + 184, 2560, 7);
  g.fillStyle = '#6f6a86'; g.fillRect(0, base + 191, 2560, 500);
  g.fillStyle = 'rgba(255,240,200,.55)'; for (let x = 40; x < 2560; x += 260) { g.beginPath(); g.moveTo(x, 1392); g.lineTo(x + 150, 1392); g.lineTo(x + 138, 1414); g.lineTo(x - 18, 1414); g.fill(); }
  taxi(g, 1280, 1350);
  // before and after
  const poor = person(g, { x: 672, y: feet, s: 1.12, dir: 1, top: '#8d7f78', topShade: '#6d615c', pants: '#5b5560', hat: '#7a6a4f', hold: 'cup',
    pose: { legs: [[0.13, 0.02], [-0.12, -0.2]], arms: [[0.75, 1.5], [-0.12, 0.12]], lean: 0.16, head: 0.2 } });
  for (const [x, y, k, a] of [[-10, -290, '#c9a24f', 0.2], [4, -238, '#4f7f8a', -0.15]]) { g.save(); g.translate(672 + x, feet + y); g.rotate(a); box(g, -13, -13, 28, 28, 3, k, INK, 4); g.restore(); }
  const rich = person(g, { x: 1872, y: feet, s: 1.03, dir: -1, ...SUIT, pose: { legs: [[0.2, 0.1], [-0.2, -0.24]], arms: [[2.1, 2.75], [-0.42, -0.2]], lean: -0.03, head: 0 } });
  moneyBag(g, rich.hand2[0], rich.hand2[1] - 4, 0.8);
  text(g, NAME[0], 1280, 603, 158, '#fff'); text(g, NAME[1], 1280, 758, 176, '#ffc53d');
  g.font = font(42); const tw = g.measureText(TAGLINE).width + 56; box(g, 1280 - tw / 2, 860, tw, 62, 16, '#d8293a', INK, 7);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff'; g.fillText(TAGLINE, 1280, 893);
  return c;
}

// Profile picture backgrounds, each drawn on a 1024x1024 canvas.
const wash = (g, inner, outer) => {
  const f = g.createRadialGradient(512, 560, 80, 512, 512, 720); f.addColorStop(0, inner); f.addColorStop(1, outer);
  g.fillStyle = f; g.fillRect(0, 0, 1024, 1024);
};
export const BACKDROPS = {
  gold: g => { wash(g, '#ffe07a', '#f7a928'); rays(g, 512, 600, 900, 16, 0.1, '#fff', 0.6); },
  city: g => {
    const f = g.createLinearGradient(0, 0, 0, 1024); ['#2f8fe0', '#8fd0f7', '#ffe9b8'].forEach((k, i) => f.addColorStop(i / 2, k));
    g.fillStyle = f; g.fillRect(0, 0, 1024, 1024); rays(g, 512, 640, 900, 16, 0.1, '#fff', 0.45);
    skyline(g, '#7db6da', 1024, 260, 470, 4); tower(g, 215, 1024, 820, '#7db6da'); tower(g, 850, 1024, 700, '#7db6da'); skyline(g, '#5c93c4', 1024, 110, 260, 8);
  },
  red: g => { wash(g, '#ff6a5e', '#c3182c'); rays(g, 512, 600, 900, 16, 0.1, '#fff', 0.55); },
  night: g => {
    wash(g, '#3d55b8', '#0d1440'); const r = rng(21); g.fillStyle = '#fff';
    for (let i = 0; i < 34; i++) { const a = r() * 7, d = 330 + r() * 230; g.globalAlpha = 0.5 + r() * 0.5; star(g, 512 + Math.cos(a) * d, 512 + Math.sin(a) * d, 10 + r() * 16); }
    g.globalAlpha = 1; glow(g, 512, 520, 520, 'rgba(255,205,100,.95)');
  },
  green: g => { wash(g, '#8fe6a4', '#1f8f55'); rays(g, 512, 600, 900, 16, 0.1, '#fff', 0.45); },
};

export function avatar(backdrop = 'gold') {
  const c = makeCanvas(1024, 1024), g = c.getContext('2d'); BACKDROPS[backdrop](g);
  person(g, { x: 518, y: 2136, s: 4.1, dir: 1, ...SUIT, pose: { legs: [[0.1, 0.1], [-0.1, -0.1]], arms: [[0.85, 0.3], [-0.85, -0.3]], lean: 0, head: 0 } });
  return c;
}
