// Twinlight Atelier — fifteen procedural canvas-painted scenes.
// Every painter takes (ctx, mutated, t): `mutated(id)` is true only on the
// right-hand panel when that difference is active in this round, so the two
// panels are pixel-identical except for the defined differences. Animation
// time `t` is shared by both panels, so motion never creates fake diffs.
// Panel space is 600x500. All art is original vector painting; no assets.
import { rr, circ, poly, line, text, grad, mulberry32, SANS } from './util.js';

export const PW = 600, PH = 500;

function cloud(ctx, x, y, s, col = 'rgba(255,255,255,0.92)') {
  ctx.fillStyle = col;
  for (const [dx, dy, r] of [[0, 0, 26], [-28, 6, 19], [28, 6, 20], [-8, -12, 20], [14, -10, 17]]) {
    ctx.beginPath(); ctx.arc(x + dx * s, y + dy * s, r * s, 0, Math.PI * 2); ctx.fill();
  }
  rr(ctx, x - 42 * s, y - 2 * s, 84 * s, 18 * s, 9 * s); ctx.fill();
}
function gull(ctx, x, y, s, col = '#33475b') {
  ctx.strokeStyle = col; ctx.lineWidth = 3 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(x - 11 * s, y, 11 * s, Math.PI * 1.15, Math.PI * 1.95); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 11 * s, y, 11 * s, Math.PI * 1.05, Math.PI * 1.85); ctx.stroke();
}
function lamp(ctx, x, y, h, lit, sway = 0) {
  line(ctx, x, y, x, y - h, '#2e4053', 5);
  line(ctx, x, y - h, x + 16, y - h, '#2e4053', 4);
  const lx = x + 16 + sway, ly = y - h + 12;
  if (lit) { const g = ctx.createRadialGradient(lx, ly, 2, lx, ly, 34); g.addColorStop(0, 'rgba(255,214,110,0.85)'); g.addColorStop(1, 'rgba(255,214,110,0)'); circ(ctx, lx, ly, 34, g); }
  poly(ctx, [[lx - 9, ly - 8], [lx + 9, ly - 8], [lx + 6, ly + 10], [lx - 6, ly + 10]], lit ? '#ffd66e' : '#9fb4c4');
  ctx.strokeStyle = '#2e4053'; ctx.lineWidth = 2; ctx.stroke();
  circ(ctx, lx, ly + 1, 3.5, lit ? '#fff3c4' : '#d7e3ec');
}
function cat(ctx, x, y, s, col = '#f28c38') {
  ctx.fillStyle = col;
  ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill(); // body
  circ(ctx, x + 15 * s, y - 9 * s, 9 * s, col); // head
  poly(ctx, [[x + 8 * s, y - 15 * s], [x + 11 * s, y - 24 * s], [x + 15 * s, y - 16 * s]], col);
  poly(ctx, [[x + 17 * s, y - 16 * s], [x + 22 * s, y - 24 * s], [x + 23 * s, y - 14 * s]], col);
  ctx.strokeStyle = col; ctx.lineWidth = 5 * s; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 15 * s, y - 2 * s); ctx.quadraticCurveTo(x - 28 * s, y - 14 * s, x - 22 * s, y - 26 * s); ctx.stroke();
  circ(ctx, x + 18 * s, y - 10 * s, 1.8 * s, '#263238');
  line(ctx, x - 4 * s, y + 8 * s, x - 4 * s, y + 13 * s, col, 5 * s);
  line(ctx, x + 9 * s, y + 8 * s, x + 9 * s, y + 13 * s, col, 5 * s);
}
function signBoard(ctx, x, y, w, h, board, label, size = 17, ink = '#fff8e7') {
  ctx.fillStyle = 'rgba(0,0,0,0.18)'; rr(ctx, x - w / 2 + 3, y - h / 2 + 4, w, h, 7); ctx.fill();
  ctx.fillStyle = board; rr(ctx, x - w / 2, y - h / 2, w, h, 7); ctx.fill();
  ctx.strokeStyle = 'rgba(255,248,231,0.85)'; ctx.lineWidth = 2; rr(ctx, x - w / 2 + 4, y - h / 2 + 4, w - 8, h - 8, 5); ctx.stroke();
  text(ctx, label, x, y + 1, size, ink, 'center', 800, SANS);
}
function flowers(ctx, x, y, n, cols, rng, spread = 46) {
  for (let i = 0; i < n; i++) {
    const fx = x + (rng() - 0.5) * spread, fy = y + (rng() - 0.5) * 16;
    line(ctx, fx, fy + 12, fx, fy, '#2e7d4f', 2.5);
    for (let p = 0; p < 5; p++) { const a = p / 5 * Math.PI * 2; circ(ctx, fx + Math.cos(a) * 5, fy + Math.sin(a) * 5, 4.2, cols[i % cols.length]); }
    circ(ctx, fx, fy, 3, '#ffd93b');
  }
}
function pine(ctx, x, y, s, col = '#1f6f50', col2 = '#2a8a63') {
  ctx.fillStyle = '#6d4c2f'; ctx.fillRect(x - 4 * s, y - 16 * s, 8 * s, 16 * s);
  for (let i = 0; i < 3; i++) {
    const w = (34 - i * 8) * s, ty = y - 14 * s - i * 26 * s;
    poly(ctx, [[x - w, ty], [x + w, ty], [x, ty - 40 * s]], i % 2 ? col2 : col);
  }
}

/* ---------------- 1. Harbor Dawn ---------------- */
function paintHarbor(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 270, [[0, '#7ec8f7'], [0.55, '#bfe6fb'], [1, '#ffe3b3']]);
  ctx.fillRect(0, 0, PW, 270);
  // sun with rays
  const sg = ctx.createRadialGradient(92, 78, 6, 92, 78, 78);
  sg.addColorStop(0, 'rgba(255,224,130,0.95)'); sg.addColorStop(1, 'rgba(255,224,130,0)');
  circ(ctx, 92, 78, 78, sg); circ(ctx, 92, 78, 34, '#ffd93b'); circ(ctx, 92, 78, 34, null);
  ctx.strokeStyle = '#f4b942'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(92, 78, 34, 0, Math.PI * 2); ctx.stroke();
  const drift = (t * 6) % 680;
  cloud(ctx, ((150 + drift) % 680) - 40, 62, 0.9);
  cloud(ctx, ((430 + drift * 0.7) % 680) - 40, 44, 0.7);
  cloud(ctx, ((300 + drift * 0.5) % 680) - 40, 118, 0.55, 'rgba(255,255,255,0.75)');
  // gulls (diff: one gull missing on right)
  gull(ctx, 150, 130, 0.9); gull(ctx, 255, 70, 0.7);
  if (!M('gull')) gull(ctx, 212, 102, 1.05);
  gull(ctx, 420, 96, 0.8); gull(ctx, 468, 140, 0.6);
  // distant hills + shore houses
  poly(ctx, [[0, 262], [90, 205], [190, 248], [300, 215], [420, 255], [600, 230], [600, 275], [0, 275]], '#7fb069');
  const houses = [[36, '#ff8fa3'], [92, '#ffd166'], [148, '#8ecae6'], [204, '#ffb703'], [258, '#90e0a8']];
  houses.forEach(([hx, col], i) => {
    ctx.fillStyle = col; ctx.fillRect(hx, 222, 46, 42);
    poly(ctx, [[hx - 5, 224], [hx + 51, 224], [hx + 23, 200]], '#c1443c');
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(hx + 17, 240, 13, 24);
    const litWin = i === 2 ? !M('window') : i % 2 === 0;
    ctx.fillStyle = litWin ? '#fff3a6' : '#33566e';
    ctx.fillRect(hx + 5, 230, 11, 12); ctx.fillRect(hx + 30, 230, 11, 12);
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.6;
    ctx.strokeRect(hx + 5, 230, 11, 12); ctx.strokeRect(hx + 30, 230, 11, 12);
  });
  // lighthouse (diff: stripe colour)
  const lx = 508;
  poly(ctx, [[lx - 30, 268], [lx + 30, 268], [lx + 20, 130], [lx - 20, 130]], '#ffffff');
  ctx.save(); ctx.beginPath(); poly(ctx, [[lx - 30, 268], [lx + 30, 268], [lx + 20, 130], [lx - 20, 130]], null); ctx.clip();
  ctx.fillStyle = M('lighthouse') ? '#12a5a5' : '#e63946';
  ctx.fillRect(lx - 32, 150, 64, 26); ctx.fillRect(lx - 32, 202, 64, 26); ctx.fillRect(lx - 32, 252, 64, 20);
  ctx.restore();
  ctx.fillStyle = '#264653'; ctx.fillRect(lx - 16, 108, 32, 24);
  circ(ctx, lx, 120, 8, '#ffe66d');
  poly(ctx, [[lx - 22, 110], [lx + 22, 110], [lx, 84]], '#c1443c');
  ctx.fillStyle = '#264653'; ctx.fillRect(lx - 7, 236, 14, 32);
  // sea
  ctx.fillStyle = grad(ctx, 0, 264, 0, 438, [[0, '#2ec4e6'], [0.5, '#1593c9'], [1, '#0b6fa4']]);
  ctx.fillRect(0, 264, PW, 176);
  const rng = mulberry32(41);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
  for (let i = 0; i < 46; i++) {
    const wx = rng() * PW, wy = 278 + rng() * 148, wl = 14 + rng() * 30;
    const off = Math.sin(t * 1.6 + i * 1.7) * 4;
    ctx.beginPath(); ctx.moveTo(wx + off, wy); ctx.quadraticCurveTo(wx + wl / 2 + off, wy - 4, wx + wl + off, wy); ctx.stroke();
  }
  // sun glitter path
  ctx.fillStyle = 'rgba(255,217,59,0.35)';
  for (let i = 0; i < 12; i++) { const gy = 276 + i * 13; rr(ctx, 92 - 26 + Math.sin(t * 2 + i) * 7, gy, 52 - i * 2, 5, 3); ctx.fill(); }
  // big sailboat centre (diff: sail colour)
  const bob = Math.sin(t * 1.4) * 3, bx = 318, by = 356 + bob;
  line(ctx, bx, by - 118, bx, by, '#5d4037', 5);
  poly(ctx, [[bx + 4, by - 116], [bx + 4, by - 14], [bx + 66, by - 14]], M('sail') ? '#ff6b6b' : '#ffffff');
  ctx.strokeStyle = 'rgba(38,70,83,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  if (M('sail')) { ctx.save(); ctx.beginPath(); poly(ctx, [[bx + 4, by - 116], [bx + 4, by - 14], [bx + 66, by - 14]], null); ctx.clip(); ctx.fillStyle = '#ffffff'; for (let i = 0; i < 4; i++) ctx.fillRect(bx, by - 100 + i * 24, 70, 9); ctx.restore(); }
  poly(ctx, [[bx - 4, by - 104], [bx - 4, by - 14], [bx - 48, by - 14]], '#ffd166');
  ctx.stroke();
  poly(ctx, [[bx - 4, by - 118], [bx + 26, by - 110], [bx - 4, by - 100]], '#e63946');
  poly(ctx, [[bx - 62, by], [bx + 72, by], [bx + 52, by + 26], [bx - 42, by + 26]], '#8d5a2b');
  ctx.fillStyle = '#c1443c'; ctx.fillRect(bx - 58, by + 2, 126, 7);
  circ(ctx, bx - 44, by + 16, 6, '#ffe66d'); circ(ctx, bx + 52, by + 16, 6, '#ffe66d');
  text(ctx, 'SS TWIN', bx + 4, by + 16, 12, '#fff8e7', 'center', 800, SANS);
  // bunting from mast to lighthouse side pole (diff: middle flag colour)
  const flagCols = ['#ff6b6b', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2'];
  ctx.strokeStyle = 'rgba(38,70,83,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(bx, by - 116); ctx.quadraticCurveTo(410, 238, 486, 268); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const ft = (i + 0.5) / 7;
    const fx = (1 - ft) * (1 - ft) * bx + 2 * (1 - ft) * ft * 410 + ft * ft * 486;
    const fy = (1 - ft) * (1 - ft) * (by - 116) + 2 * (1 - ft) * ft * 238 + ft * ft * 268;
    const col = i === 3 && M('flag') ? '#7b2ff7' : flagCols[i % flagCols.length];
    poly(ctx, [[fx - 9, fy], [fx + 9, fy], [fx, fy + 17]], col);
  }
  // small boat left (diff: hull colour)
  const sx = 118, sy = 378 + Math.sin(t * 1.4 + 2) * 3;
  line(ctx, sx, sy - 62, sx, sy, '#5d4037', 4);
  poly(ctx, [[sx + 3, sy - 60], [sx + 3, sy - 8], [sx + 38, sy - 8]], '#a8e6ff');
  poly(ctx, [[sx - 52, sy], [sx + 54, sy], [sx + 38, sy + 20], [sx - 36, sy + 20]], M('hull') ? '#7b2ff7' : '#12a5a5');
  ctx.fillStyle = '#ffffff'; ctx.fillRect(sx - 48, sy + 2, 98, 5);
  circ(ctx, sx, sy - 18, 8, '#f4a261'); ctx.fillStyle = '#264653'; ctx.fillRect(sx - 7, sy - 10, 14, 12);
  // fishing boat right
  const fx2 = 468, fy2 = 392 + Math.sin(t * 1.4 + 4) * 2.5;
  poly(ctx, [[fx2 - 56, fy2], [fx2 + 60, fy2], [fx2 + 42, fy2 + 22], [fx2 - 40, fy2 + 22]], '#e76f51');
  ctx.fillStyle = '#fff8e7'; ctx.fillRect(fx2 - 26, fy2 - 30, 44, 30);
  ctx.fillStyle = '#33566e'; ctx.fillRect(fx2 - 19, fy2 - 24, 13, 12); ctx.fillRect(fx2 + 1, fy2 - 24, 13, 12);
  poly(ctx, [[fx2 - 32, fy2 - 30], [fx2 + 24, fy2 - 30], [fx2 - 4, fy2 - 46]], '#264653');
  line(ctx, fx2 + 34, fy2 - 44, fx2 + 34, fy2, '#5d4037', 4);
  circ(ctx, fx2 + 34, fy2 - 48, 5, '#ffd93b');
  // buoys (diff: extra buoy on right)
  const buoy = (x, y) => { poly(ctx, [[x - 12, y + 8], [x + 12, y + 8], [x + 6, y - 14], [x - 6, y - 14]], '#e63946'); ctx.fillStyle = '#fff'; ctx.fillRect(x - 9, y - 4, 18, 6); circ(ctx, x, y - 18, 4, '#ffd93b'); };
  buoy(216, 416 + Math.sin(t * 2) * 2); buoy(548, 352 + Math.sin(t * 2 + 1) * 2);
  if (M('buoy')) buoy(402, 422 + Math.sin(t * 2 + 2) * 2);
  // quay foreground
  ctx.fillStyle = '#c98f5f'; ctx.fillRect(0, 436, PW, 64);
  ctx.strokeStyle = 'rgba(122,74,33,0.55)'; ctx.lineWidth = 2;
  for (let x = 0; x <= PW; x += 48) line(ctx, x, 436, x - 10, 500, 'rgba(122,74,33,0.55)', 2);
  line(ctx, 0, 452, PW, 452, 'rgba(122,74,33,0.4)', 2); line(ctx, 0, 476, PW, 476, 'rgba(122,74,33,0.4)', 2);
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(0, 432, PW, 8);
  // sign post (diff: number)
  line(ctx, 80, 500, 80, 408, '#5d4037', 7);
  signBoard(ctx, 80, 422, 118, 34, '#14666b', M('sign') ? 'HARBOR 9' : 'HARBOR 7', 19);
  // crates, barrels, rope, lamp, cat (diff: cat missing)
  const crate = (x, y, s) => { ctx.fillStyle = '#d9a05b'; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s); line(ctx, x, y, x + s, y + s, '#8d5a2b', 2.5); line(ctx, x + s, y, x, y + s, '#8d5a2b', 2.5); };
  crate(150, 452, 44); crate(196, 462, 34); crate(492, 456, 42);
  const barrel = (x, y) => { ctx.fillStyle = '#a9713f'; rr(ctx, x - 15, y - 36, 30, 38, 8); ctx.fill(); ctx.fillStyle = '#5d4037'; ctx.fillRect(x - 15, y - 28, 30, 5); ctx.fillRect(x - 15, y - 12, 30, 5); };
  barrel(262, 496); barrel(296, 496); barrel(452, 496);
  ctx.strokeStyle = '#e9d8a6'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(356, 478, 17, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(356, 478, 9, 0, Math.PI * 2); ctx.stroke();
  lamp(ctx, 398, 498, 74, false);
  if (!M('cat')) cat(ctx, 512, 444, 1);
  flowers(ctx, 96, 486, 5, ['#ff6b6b', '#ffd93b', '#ff8fa3'], mulberry32(7), 60);
}

/* ---------------- 2. Glasshouse ---------------- */
function paintGlasshouse(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#d8f7dc'], [0.6, '#a7e8b0'], [1, '#6fbf73']]);
  ctx.fillRect(0, 0, PW, PH);
  // glass dome panes
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4;
  for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(300 + i * 40, 0); ctx.quadraticCurveTo(300 + i * 150, 170, 300 + i * 175, 430); ctx.stroke(); }
  for (const y of [70, 150, 240, 340]) { ctx.beginPath(); ctx.moveTo(0, y + 40); ctx.quadraticCurveTo(300, y - 55, 600, y + 40); ctx.stroke(); }
  circ(ctx, 516, 66, 30, '#ffd93b');
  ctx.fillStyle = 'rgba(255,236,160,0.30)';
  poly(ctx, [[486, 40], [546, 40], [420, 500], [240, 500]], 'rgba(255,236,160,0.28)');
  poly(ctx, [[520, 90], [570, 70], [560, 500], [470, 500]], 'rgba(255,236,160,0.20)');
  // back shelf with pots
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(28, 196, 544, 10); ctx.fillRect(28, 306, 544, 10);
  const rng = mulberry32(99);
  const potPlant = (x, y, s, potCol, leafCol) => {
    poly(ctx, [[x - 16 * s, y], [x + 16 * s, y], [x + 11 * s, y + 24 * s], [x - 11 * s, y + 24 * s]], potCol);
    ctx.fillStyle = potCol; ctx.fillRect(x - 18 * s, y - 6 * s, 36 * s, 8 * s);
    for (let i = 0; i < 7; i++) {
      const a = -Math.PI / 2 + (i - 3) * 0.38;
      ctx.strokeStyle = leafCol; ctx.lineWidth = 4 * s; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - 4 * s);
      ctx.quadraticCurveTo(x + Math.cos(a) * 22 * s, y - 4 * s + Math.sin(a) * 22 * s, x + Math.cos(a) * 34 * s, y - 2 * s + Math.sin(a) * 36 * s);
      ctx.stroke();
    }
  };
  const potCols = ['#e76f51', '#f4a261', '#2a9d8f', '#e9c46a', '#ef476f', '#118ab2'];
  for (let i = 0; i < 7; i++) potPlant(70 + i * 76, 170, 0.95, potCols[i % 6], i % 2 ? '#1f7a4d' : '#2a9d5c');
  for (let i = 0; i < 7; i++) if (i !== 3) potPlant(70 + i * 76, 280, 0.9, potCols[(i + 3) % 6], i % 2 ? '#2a9d5c' : '#177245');
  // hanging baskets (diff: one basket missing)
  const basket = (x, sway) => {
    line(ctx, x, 0, x + sway, 74, '#5d4037', 2.5);
    poly(ctx, [[x + sway - 24, 74], [x + sway + 24, 74], [x + sway + 14, 100], [x + sway - 14, 100]], '#a9713f');
    for (let i = 0; i < 6; i++) { const a = Math.PI * (0.15 + i * 0.14); line(ctx, x + sway, 76, x + sway + Math.cos(a) * 34, 76 + Math.sin(a) * 30, '#2a9d5c', 3.5); circ(ctx, x + sway + Math.cos(a) * 34, 76 + Math.sin(a) * 30, 5, '#57cc7a'); }
    circ(ctx, x + sway - 10, 70, 7, '#ff8fa3'); circ(ctx, x + sway + 8, 66, 7, '#ffd93b'); circ(ctx, x + sway + 18, 74, 6, '#ff6b6b');
  };
  basket(96, Math.sin(t * 1.2) * 4);
  if (!M('basket')) basket(300, Math.sin(t * 1.2 + 2) * 4);
  basket(492, Math.sin(t * 1.2 + 4) * 4);
  // sign (diff: number)
  line(ctx, 300, 306, 300, 258, '#5d4037', 6);
  signBoard(ctx, 300, 246, 150, 36, '#1f7a4d', M('sign') ? 'FERNS · 15' : 'FERNS · 12', 20);
  // floor tiles
  ctx.fillStyle = '#e9d8a6'; ctx.fillRect(0, 428, PW, 72);
  ctx.strokeStyle = 'rgba(160,120,60,0.5)'; ctx.lineWidth = 2;
  for (let x = 0; x <= PW; x += 60) line(ctx, x, 428, x - 14, 500, 'rgba(160,120,60,0.5)', 2);
  line(ctx, 0, 462, PW, 462, 'rgba(160,120,60,0.5)', 2);
  // big monstera left, palm right
  const bigLeaf = (x, y, a, s, col) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, -34 * s, 17 * s, 38 * s, 0, 0, Math.PI * 2); ctx.fill();
    line(ctx, 0, 0, 0, -66 * s, 'rgba(255,255,255,0.45)', 2.5);
    ctx.restore();
  };
  poly(ctx, [[52, 428], [118, 428], [106, 486], [64, 486]], '#c1443c');
  ctx.fillStyle = '#a93430'; ctx.fillRect(46, 416, 78, 14);
  for (let i = 0; i < 6; i++) bigLeaf(85, 420, (i - 2.5) * 0.34 + Math.sin(t + i) * 0.02, 1.05, i % 2 ? '#1f9d63' : '#27b873');
  poly(ctx, [[486, 428], [552, 428], [540, 486], [498, 486]], '#118ab2');
  ctx.fillStyle = '#0d6e8f'; ctx.fillRect(480, 416, 78, 14);
  for (let i = 0; i < 6; i++) bigLeaf(519, 420, (i - 2.5) * 0.36 + Math.sin(t + i + 3) * 0.02, 1.0, i % 2 ? '#2a9d5c' : '#1f7a4d');
  // flower bed centre (diff: flower colour)
  ctx.fillStyle = '#7a4a21'; rr(ctx, 168, 440, 264, 44, 10); ctx.fill();
  flowers(ctx, 300, 438, 15, M('flowers') ? ['#7b2ff7', '#b388ff', '#5e35b1'] : ['#ff4757', '#ff8fa3', '#ff6b81'], mulberry32(5), 240);
  // watering can (diff: colour)
  const wc = M('can') ? '#ef476f' : '#118ab2';
  ctx.fillStyle = wc; rr(ctx, 150, 372, 52, 40, 9); ctx.fill();
  poly(ctx, [[150, 384], [116, 362], [124, 352], [154, 372]], wc);
  circ(ctx, 120, 356, 9, wc);
  ctx.strokeStyle = wc; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(176, 372, 18, Math.PI, 0); ctx.stroke();
  ctx.fillStyle = 'rgba(120,200,255,0.8)';
  for (let i = 0; i < 5; i++) circ(ctx, 112 - i * 3, 368 + i * 9 + Math.sin(t * 6 + i) * 1.5, 2.6, 'rgba(120,200,255,0.85)');
  // bench + frog (diff: frog missing) + mushrooms (diff: extra mushroom)
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(392, 396, 128, 10); ctx.fillRect(392, 376, 128, 8);
  ctx.fillRect(400, 406, 10, 30); ctx.fillRect(502, 406, 10, 30);
  if (!M('frog')) {
    circ(ctx, 448, 366, 14, '#57cc7a');
    circ(ctx, 440, 354, 6, '#57cc7a'); circ(ctx, 456, 354, 6, '#57cc7a');
    circ(ctx, 440, 354, 3, '#fff'); circ(ctx, 456, 354, 3, '#fff');
    circ(ctx, 440, 354, 1.6, '#263238'); circ(ctx, 456, 354, 1.6, '#263238');
    ctx.strokeStyle = '#1f7a4d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(448, 366, 8, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  const mush = (x, y, s) => { ctx.fillStyle = '#fff3e0'; ctx.fillRect(x - 5 * s, y - 14 * s, 10 * s, 14 * s); ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(x, y - 14 * s, 15 * s, Math.PI, 0); ctx.fill(); circ(ctx, x - 6 * s, y - 20 * s, 3 * s, '#fff'); circ(ctx, x + 5 * s, y - 24 * s, 2.6 * s, '#fff'); };
  mush(140, 492, 1); mush(462, 494, 0.8);
  if (M('mushroom')) mush(330, 496, 1.15);
  // butterfly (diff: missing) — same flight path both panels
  if (!M('butterfly')) {
    const bx2 = 205 + Math.sin(t * 0.9) * 42, by2 = 120 + Math.sin(t * 2.3) * 16, flap = Math.abs(Math.sin(t * 10)) * 0.7 + 0.25;
    ctx.save(); ctx.translate(bx2, by2);
    ctx.fillStyle = '#ff9f1c';
    ctx.beginPath(); ctx.ellipse(-11 * flap, -4, 12, 8, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(11 * flap, -4, 12, 8, 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(-9 * flap, 6, 9, 6, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(9 * flap, 6, 9, 6, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4037'; ctx.beginPath(); ctx.ellipse(0, 0, 3.4, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // striped pot front-left (diff: pattern stripes -> dots)
  poly(ctx, [[238, 372], [286, 372], [278, 414], [246, 414]], '#ffd166');
  ctx.save(); ctx.beginPath(); poly(ctx, [[238, 372], [286, 372], [278, 414], [246, 414]], null); ctx.clip();
  if (M('pot')) { ctx.fillStyle = '#e63946'; for (const [dx, dy] of [[250, 384], [268, 380], [258, 398], [274, 402], [246, 404]]) circ(ctx, dx, dy, 5, '#e63946'); }
  else { ctx.fillStyle = '#e63946'; ctx.fillRect(236, 382, 52, 7); ctx.fillRect(236, 398, 52, 7); }
  ctx.restore();
  for (let i = 0; i < 5; i++) bigLeaf(262, 374, (i - 2) * 0.4, 0.55, '#27b873');
  void rng;
}

/* ---------------- 3. Night Market ---------------- */
function paintMarket(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#3b2d8f'], [0.45, '#7b3fa0'], [0.75, '#e85d75'], [1, '#ffb26b']]);
  ctx.fillRect(0, 0, PW, PH);
  const rng = mulberry32(1234);
  for (let i = 0; i < 70; i++) { const sx = rng() * PW, sy = rng() * 200; circ(ctx, sx, sy, rng() * 1.8 + 0.6, `rgba(255,255,255,${0.45 + 0.4 * Math.sin(t * 2 + i)})`); }
  // moon (diff: crescent vs full)
  circ(ctx, 532, 62, 27, '#ffeec2');
  if (!M('moon')) circ(ctx, 545, 54, 23, '#4a3395');
  else { circ(ctx, 524, 54, 5, '#f2d492'); circ(ctx, 540, 72, 4, '#f2d492'); }
  // rooftops silhouette
  ctx.fillStyle = '#2c2160';
  ctx.fillRect(0, 196, 120, 90); ctx.fillRect(430, 186, 170, 100); ctx.fillRect(150, 212, 90, 74);
  poly(ctx, [[-6, 198], [126, 198], [60, 158]], '#241a4e');
  poly(ctx, [[424, 188], [606, 188], [515, 142]], '#241a4e');
  ctx.fillStyle = '#ffd66e';
  for (const [wx, wy] of [[24, 220], [58, 240], [88, 216], [462, 214], [505, 238], [548, 210], [178, 234], [206, 252]]) ctx.fillRect(wx, wy, 13, 16);
  // lantern strings (diff: one lantern colour, one missing)
  const lantern = (x, y, col, s = 1) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 30 * s);
    g.addColorStop(0, 'rgba(255,205,110,0.55)'); g.addColorStop(1, 'rgba(255,205,110,0)');
    circ(ctx, x, y, 30 * s, g);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 13 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,30,0.45)'; ctx.lineWidth = 1.6;
    for (const dx of [-7, 0, 7]) { ctx.beginPath(); ctx.ellipse(x, y, Math.abs(dx) * s + 2, 16 * s, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(x - 6 * s, y - 19 * s, 12 * s, 5 * s); ctx.fillRect(x - 6 * s, y + 14 * s, 12 * s, 5 * s);
    line(ctx, x, y + 19 * s, x, y + 28 * s, '#ffd93b', 2.5);
  };
  const stringRow = (y0, sag, n, cols, skipIdx = -1, colourIdx = -1) => {
    ctx.strokeStyle = 'rgba(20,12,50,0.8)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.moveTo(-6, y0); ctx.quadraticCurveTo(300, y0 + sag * 2, 606, y0); ctx.stroke();
    for (let i = 0; i < n; i++) {
      if (i === skipIdx) continue;
      const ft = (i + 0.5) / n;
      const x = (1 - ft) * (1 - ft) * -6 + 2 * (1 - ft) * ft * 300 + ft * ft * 606;
      const y = (1 - ft) * (1 - ft) * y0 + 2 * (1 - ft) * ft * (y0 + sag * 2) + ft * ft * y0;
      const sway = Math.sin(t * 1.6 + i * 1.3 + y0) * 3;
      const col = i === colourIdx && M('lantern') ? '#2ee6a8' : cols[i % cols.length];
      line(ctx, x, y, x + sway, y + 12, 'rgba(20,12,50,0.8)', 2);
      lantern(x + sway, y + 30, col, 0.95);
    }
  };
  stringRow(52, 34, 7, ['#ff5964', '#ffd93b', '#ff9f1c', '#ff70a6'], M('lanternGone') ? 5 : -1, 2);
  stringRow(128, 26, 8, ['#ffd93b', '#ff70a6', '#4ecdc4', '#ff5964']);
  // ground
  ctx.fillStyle = grad(ctx, 0, 420, 0, 500, [[0, '#5b3a6e'], [1, '#3d2752']]);
  ctx.fillRect(0, 420, PW, 80);
  ctx.strokeStyle = 'rgba(255,205,140,0.35)'; ctx.lineWidth = 2;
  for (let x = 10; x < PW; x += 54) { ctx.beginPath(); ctx.ellipse(x + 24, 452 + (x % 3) * 12, 24, 8, 0, 0, Math.PI * 2); ctx.stroke(); }
  // stalls
  const stall = (x, awnA, awnB, label, signCol) => {
    ctx.fillStyle = '#7a4a21'; ctx.fillRect(x, 330, 168, 96);
    ctx.fillStyle = '#96613a'; ctx.fillRect(x, 330, 168, 14);
    for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? awnA : awnB; poly(ctx, [[x - 10 + i * 31, 330], [x + 21 + i * 31, 330], [x + 12 + i * 31, 282], [x - 2 + i * 31, 282]], i % 2 ? awnA : awnB); }
    ctx.fillStyle = 'rgba(0,0,0,0.15)'; ctx.fillRect(x - 10, 326, 188, 6);
    signBoard(ctx, x + 84, 262, 128, 34, signCol, label, 20);
    line(ctx, x + 30, 279, x + 30, 262, '#3d2752', 3); line(ctx, x + 138, 279, x + 138, 262, '#3d2752', 3);
  };
  stall(24, M('awning') ? '#2ee6a8' : '#ff5964', '#fff6ec', M('teaSign') ? 'PIE · HOT' : 'TEA · HOT', '#14666b');
  stall(408, '#ffd93b', '#fff6ec', 'NOODLES', '#c1443c');
  // tea stall goods: teapots + cups
  const teapot = (x, y, col) => { ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(x, y, 17, 13, 0, 0, Math.PI * 2); ctx.fill(); poly(ctx, [[x + 14, y - 4], [x + 28, y - 12], [x + 16, y + 4]], col); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x - 17, y - 2, 8, Math.PI * 0.5, Math.PI * 1.6); ctx.stroke(); circ(ctx, x, y - 14, 4, '#5d4037'); };
  teapot(66, 362, '#4ecdc4'); teapot(118, 362, '#ff70a6'); teapot(162, 362, '#ffd93b');
  for (let i = 0; i < 5; i++) { ctx.fillStyle = ['#fff', '#ffd6e0', '#c8f4ff', '#fff3b0', '#d9f7c4'][i]; rr(ctx, 42 + i * 30, 388, 20, 15, 3); ctx.fill(); }
  signBoard(ctx, 108, 416, 92, 28, '#8d5a2b', M('price') ? 'TEA $5' : 'TEA $3', 17);
  // noodle stall: bowls with steam, hanging menu
  const bowl = (x, y) => {
    ctx.fillStyle = '#fff6ec'; ctx.beginPath(); ctx.arc(x, y, 19, 0, Math.PI); ctx.fill();
    ctx.fillStyle = '#f4a261'; ctx.beginPath(); ctx.ellipse(x, y, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
    for (const dx of [-8, 2]) { ctx.beginPath(); ctx.moveTo(x + dx, y - 10); ctx.quadraticCurveTo(x + dx + Math.sin(t * 3 + dx) * 4, y - 22, x + dx, y - 32); ctx.stroke(); }
    line(ctx, x + 6, y - 4, x + 24, y - 22, '#8d5a2b', 3); line(ctx, x + 11, y - 2, x + 28, y - 17, '#8d5a2b', 3);
  };
  bowl(452, 366); bowl(508, 366); bowl(552, 366);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff9f1c'][i]; rr(ctx, 430 + i * 36, 390, 26, 20, 4); ctx.fill(); text(ctx, String(i + 1), 443 + i * 36, 401, 14, '#3d2752', 'center', 800, SANS); }
  // centre fruit cart (diff: orange count)
  ctx.fillStyle = '#8d5a2b'; rr(ctx, 226, 366, 150, 52, 8); ctx.fill();
  ctx.fillStyle = '#a9713f'; ctx.fillRect(226, 366, 150, 10);
  circ(ctx, 252, 432, 17, '#3d2752'); circ(ctx, 252, 432, 7, '#ffd93b');
  circ(ctx, 352, 432, 17, '#3d2752'); circ(ctx, 352, 432, 7, '#ffd93b');
  line(ctx, 226, 392, 202, 372, '#8d5a2b', 6); line(ctx, 376, 392, 400, 372, '#8d5a2b', 6);
  const oranges = M('fruit') ? 5 : 8;
  for (let i = 0; i < oranges; i++) { const ox = 248 + (i % 4) * 34, oy = 356 - Math.floor(i / 4) * 24; circ(ctx, ox, oy, 14, '#ff9f1c'); circ(ctx, ox - 4, oy - 5, 4, '#ffc46b'); line(ctx, ox, oy - 13, ox + 5, oy - 19, '#2a9d5c', 3); }
  for (let i = 0; i < 4; i++) { const ax = 330 + (i % 2) * 28, ay = 352 - Math.floor(i / 2) * 22; circ(ctx, ax, ay, 12, '#e63946'); circ(ctx, ax - 4, ay - 4, 3.5, '#ff8fa3'); }
  signBoard(ctx, 301, 306, 130, 32, '#1f7a4d', 'FRESH FRUIT', 17);
  line(ctx, 258, 322, 258, 366, '#5d4037', 4); line(ctx, 344, 322, 344, 366, '#5d4037', 4);
  // umbrella over cart (diff: open vs closed)
  line(ctx, 301, 300, 301, 366, '#5d4037', 4);
  if (M('umbrella')) { poly(ctx, [[301, 224], [316, 292], [301, 300], [286, 292]], '#4ecdc4'); }
  else {
    for (let i = 0; i < 6; i++) { const a0 = Math.PI + i * Math.PI / 6, a1 = Math.PI + (i + 1) * Math.PI / 6; poly(ctx, [[301, 262], [301 + Math.cos(a0) * 86, 262 + Math.sin(a0) * 44], [301 + Math.cos(a1) * 86, 262 + Math.sin(a1) * 44]], i % 2 ? '#fff6ec' : '#4ecdc4'); }
    circ(ctx, 301, 254, 5, '#ffd93b');
  }
  // people silhouettes + cat (diff: extra cat on right)
  const person = (x, y, col, hat) => {
    circ(ctx, x, y - 52, 11, '#f2c49b');
    if (hat) { ctx.fillStyle = hat; ctx.beginPath(); ctx.ellipse(x, y - 60, 17, 6, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillRect(x - 10, y - 74, 20, 14); }
    ctx.fillStyle = col; rr(ctx, x - 13, y - 42, 26, 42, 9); ctx.fill();
    line(ctx, x - 6, y, x - 8, y + 26, '#2c2160', 7); line(ctx, x + 6, y, x + 9, y + 26, '#2c2160', 7);
  };
  person(206, 446, '#ff5964', '#ffd93b'); person(398, 450, '#4ecdc4', null); person(112, 462, '#7b2ff7', '#ff9f1c');
  if (M('cat')) cat(ctx, 540, 452, 0.95, '#3d3d5c');
  lantern(196, 330, '#ff5964', 0.8); lantern(404, 330, '#ffd93b', 0.8);
}

/* ---------------- 4. Observatory Hill ---------------- */
function paintObservatory(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#1d2a6b'], [0.55, '#3a4a9e'], [0.8, '#7a6fc0'], [1, '#c9a0c8']]);
  ctx.fillRect(0, 0, PW, PH);
  const rng = mulberry32(777);
  for (let i = 0; i < 130; i++) { const sx = rng() * PW, sy = rng() * 320; circ(ctx, sx, sy, rng() * 1.9 + 0.6, `rgba(255,255,255,${0.4 + 0.5 * Math.abs(Math.sin(t * 1.8 + i * 2))})`); }
  // constellation (diff: one star missing)
  const cons = [[70, 70], [118, 48], [164, 82], [208, 60], [244, 104]];
  ctx.strokeStyle = 'rgba(190,220,255,0.65)'; ctx.lineWidth = 2;
  ctx.beginPath();
  cons.forEach(([x, y], i) => { if (i === 0) ctx.moveTo(x, y); else if (!(M('star') && i === 3)) ctx.lineTo(x, y); });
  ctx.stroke();
  cons.forEach(([x, y], i) => {
    if (M('star') && i === 3) return;
    circ(ctx, x, y, 5, '#fff7cc');
    line(ctx, x - 10, y, x + 10, y, 'rgba(255,247,204,0.8)', 2);
    line(ctx, x, y - 10, x, y + 10, 'rgba(255,247,204,0.8)', 2);
  });
  // moon (diff: phase)
  circ(ctx, 96, 168, 30, '#ffeec2');
  if (!M('moon')) circ(ctx, 110, 158, 26, '#2c3a82');
  else { circ(ctx, 86, 158, 6, '#f2d492'); circ(ctx, 104, 180, 5, '#f2d492'); circ(ctx, 92, 182, 3.5, '#f2d492'); }
  // comet (diff: missing)
  if (!M('comet')) {
    const cx = 452 + Math.sin(t * 0.25) * 8, cy = 84;
    const cg = ctx.createLinearGradient(cx, cy, cx - 120, cy - 44);
    cg.addColorStop(0, 'rgba(190,240,255,0.95)'); cg.addColorStop(1, 'rgba(190,240,255,0)');
    poly(ctx, [[cx, cy - 7], [cx, cy + 7], [cx - 126, cy - 48]], cg);
    circ(ctx, cx, cy, 10, '#eafcff'); circ(ctx, cx, cy, 6, '#ffffff');
  }
  // hills
  poly(ctx, [[0, 360], [140, 300], [300, 344], [450, 306], [600, 348], [600, 500], [0, 500]], '#2e5e4e');
  poly(ctx, [[0, 420], [180, 372], [380, 410], [600, 380], [600, 500], [0, 500]], '#3d7a5c');
  // observatory building + dome (diff: dome colour)
  ctx.fillStyle = '#e8e2f4'; ctx.fillRect(330, 300, 190, 108);
  ctx.fillStyle = '#cfc4e8'; ctx.fillRect(330, 300, 190, 14);
  for (let i = 0; i < 4; i++) { ctx.fillStyle = i % 2 ? '#ffd66e' : '#33566e'; rr(ctx, 348 + i * 44, 330, 26, 34, 11); ctx.fill(); ctx.strokeStyle = '#8d84b8'; ctx.lineWidth = 2.5; ctx.stroke(); }
  ctx.fillStyle = '#5d4a8a'; rr(ctx, 406, 362, 38, 46, 6); ctx.fill();
  circ(ctx, 436, 386, 3.5, '#ffd93b');
  const domeCol = M('dome') ? '#ff8c42' : '#4ecdc4';
  ctx.fillStyle = domeCol; ctx.beginPath(); ctx.arc(425, 302, 86, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(20,40,60,0.35)'; ctx.lineWidth = 3;
  for (const dx of [-56, -28, 0, 28, 56]) { ctx.beginPath(); ctx.moveTo(425 + dx, 302); ctx.quadraticCurveTo(425 + dx * 0.72, 238, 425 + dx * 0.28, 222 + Math.abs(dx) * 0.35); ctx.stroke(); }
  ctx.fillStyle = '#264653'; ctx.fillRect(337, 296, 176, 10);
  // telescope through dome slit (diff: longer / angled differently)
  ctx.save(); ctx.translate(452, 262); ctx.rotate(M('scope') ? -0.28 : -0.62);
  ctx.fillStyle = '#ffd93b'; rr(ctx, -12, -13, M('scope') ? 118 : 92, 26, 10); ctx.fill();
  ctx.fillStyle = '#e0a81c'; ctx.fillRect((M('scope') ? 92 : 68), -15, 16, 30);
  ctx.fillStyle = '#264653'; ctx.fillRect(-26, -6, 16, 12);
  ctx.restore();
  circ(ctx, 452, 262, 11, '#264653');
  // pines, fence, path, lamps (diff: lamp lit)
  pine(ctx, 52, 404, 1.15); pine(ctx, 112, 424, 0.9); pine(ctx, 566, 420, 1.05); pine(ctx, 300, 398, 0.75);
  pine(ctx, 168, 386, 0.8, '#256b4a', '#2f8560');
  ctx.strokeStyle = '#8d6e4c'; ctx.lineWidth = 5;
  line(ctx, 0, 448, 600, 432, '#8d6e4c', 5); line(ctx, 0, 466, 600, 450, '#8d6e4c', 5);
  for (let x = 16; x < 600; x += 52) line(ctx, x, 478 - x * 0.027, x, 436 - x * 0.027, '#75572f', 6);
  poly(ctx, [[392, 500], [430, 500], [424, 408], [402, 408]], '#d9c9a3');
  lamp(ctx, 238, 474, 62, true, Math.sin(t * 1.5) * 2);
  lamp(ctx, 548, 466, 62, !M('lamp'), Math.sin(t * 1.5 + 2) * 2);
  // sign (diff: number)
  line(ctx, 150, 500, 150, 442, '#5d4037', 7);
  signBoard(ctx, 150, 456, 132, 34, '#2c3a82', M('sign') ? 'OBS · 24' : 'OBS · 42', 19);
  // owl on branch (diff: missing)
  line(ctx, 36, 318, 128, 300, '#5d4037', 8);
  if (!M('owl')) {
    const ox = 88, oy = 282;
    ctx.fillStyle = '#a9713f'; ctx.beginPath(); ctx.ellipse(ox, oy, 17, 21, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, ox - 7, oy - 9, 8, '#f2e2c4'); circ(ctx, ox + 7, oy - 9, 8, '#f2e2c4');
    circ(ctx, ox - 7, oy - 9, 3.6, '#263238'); circ(ctx, ox + 7, oy - 9, 3.6, '#263238');
    poly(ctx, [[ox - 4, oy - 2], [ox + 4, oy - 2], [ox, oy + 4]], '#f4a261');
    poly(ctx, [[ox - 15, oy - 22], [ox - 8, oy - 30], [ox - 4, oy - 20]], '#8d5a2b');
    poly(ctx, [[ox + 15, oy - 22], [ox + 8, oy - 30], [ox + 4, oy - 20]], '#8d5a2b');
    ctx.fillStyle = '#c98f5f'; ctx.beginPath(); ctx.ellipse(ox, oy + 9, 10, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  flowers(ctx, 250, 486, 9, ['#ff8fa3', '#ffd93b', '#c8b6ff'], mulberry32(31), 170);
  // fireflies (identical both panels)
  const fr = mulberry32(55);
  for (let i = 0; i < 16; i++) {
    const fx = fr() * PW, fy = 360 + fr() * 120;
    circ(ctx, fx + Math.sin(t * 1.3 + i * 2.4) * 9, fy + Math.cos(t * 1.7 + i) * 6, 2.6, `rgba(255,240,150,${0.35 + 0.55 * Math.abs(Math.sin(t * 2 + i))})`);
  }
}

/* ---------------- 5. Bakery Lane ---------------- */
function paintBakery(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, 300, [[0, '#8ed8ff'], [0.7, '#cdeffd'], [1, '#fff0d6']]);
  ctx.fillRect(0, 0, PW, 300);
  circ(ctx, 540, 58, 30, '#ffd93b');
  const drift = (t * 5) % 680;
  cloud(ctx, ((120 + drift) % 680) - 40, 54, 0.8);
  cloud(ctx, ((380 + drift * 0.6) % 680) - 40, 92, 0.6, 'rgba(255,255,255,0.8)');
  gull(ctx, 210, 66, 0.75); gull(ctx, 262, 92, 0.6);
  // buildings row
  const building = (x, w, col, roof) => {
    ctx.fillStyle = col; ctx.fillRect(x, 150, w, 262);
    poly(ctx, [[x - 8, 152], [x + w + 8, 152], [x + w / 2, 104]], roof);
    ctx.strokeStyle = 'rgba(90,50,30,0.25)'; ctx.lineWidth = 2;
    for (let y = 176; y < 400; y += 26) line(ctx, x + 4, y, x + w - 4, y, 'rgba(90,50,30,0.16)', 2);
  };
  building(8, 168, '#ffe3ec', '#c1443c');
  building(188, 224, '#fff3d6', '#8d5a2b');
  building(424, 168, '#d8f3dc', '#2a7d5c');
  // chimneys + smoke (diff: smoke ring count)
  ctx.fillStyle = '#b08968'; ctx.fillRect(128, 92, 26, 44); ctx.fillRect(478, 96, 24, 40);
  const smoke = (x, y, n) => { for (let i = 0; i < n; i++) { const sy = y - i * 20 - ((t * 12) % 20); circ(ctx, x + Math.sin(t * 1.6 + i * 1.8) * 6 + i * 4, sy, 8 + i * 3.4, `rgba(255,255,255,${0.75 - i * 0.16})`); } };
  smoke(141, 84, M('smoke') ? 2 : 4);
  smoke(490, 88, 3);
  // clock on centre building (diff: time)
  circ(ctx, 300, 196, 30, '#fffdf5');
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(300, 196, 30, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; circ(ctx, 300 + Math.cos(a) * 23, 196 + Math.sin(a) * 23, i % 3 ? 1.8 : 3, '#5d4037'); }
  const hourA = (M('clock') ? 10.15 : 4.15) / 12 * Math.PI * 2 - Math.PI / 2;
  const minA = (M('clock') ? 0.85 : 0.15) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 300, 196, 300 + Math.cos(hourA) * 15, 196 + Math.sin(hourA) * 15, '#263238', 5);
  line(ctx, 300, 196, 300 + Math.cos(minA) * 22, 196 + Math.sin(minA) * 22, '#263238', 3.5);
  circ(ctx, 300, 196, 3.5, '#c1443c');
  // upper windows + flower boxes (diff: flower colour on left box)
  const winBox = (x, y, cols, open) => {
    ctx.fillStyle = open ? '#ffe9a8' : '#9fd8ef'; ctx.fillRect(x, y, 42, 54);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.strokeRect(x, y, 42, 54);
    line(ctx, x + 21, y, x + 21, y + 54, '#ffffff', 3); line(ctx, x, y + 27, x + 42, y + 27, '#ffffff', 3);
    if (open) { poly(ctx, [[x, y], [x - 16, y + 8], [x - 16, y + 46], [x, y + 54]], 'rgba(159,216,239,0.85)'); }
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(x - 4, y + 54, 50, 12);
    flowers(ctx, x + 21, y + 52, 6, cols, mulberry32(x), 44);
  };
  winBox(34, 186, M('flowers') ? ['#7b2ff7', '#b388ff'] : ['#ff4757', '#ff8fa3'], false);
  winBox(108, 186, ['#ffd93b', '#ff9f1c'], false);
  winBox(216, 252, ['#ff70a6', '#ffd93b'], M('window'));
  winBox(342, 252, ['#4ecdc4', '#a8e6ff'], false);
  winBox(452, 186, ['#ff8fa3', '#ffd93b'], false);
  winBox(522, 186, ['#95d5b2', '#ffd93b'], false);
  // bakery shopfront centre: awning (diff: colour), sign (diff: number), window bread
  signBoard(ctx, 300, 330, 210, 40, '#c1443c', M('sign') ? 'BAKERY · 9' : 'BAKERY · 6', 26);
  const awn = M('awning') ? '#2a9d8f' : '#ff5964';
  for (let i = 0; i < 8; i++) { ctx.fillStyle = i % 2 ? '#fff6ec' : awn; poly(ctx, [[196 + i * 26, 356], [222 + i * 26, 356], [216 + i * 26, 386], [202 + i * 26, 386]], i % 2 ? '#fff6ec' : awn); }
  ctx.fillStyle = '#fff8e7'; ctx.fillRect(204, 386, 192, 64);
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 4; ctx.strokeRect(204, 386, 192, 64);
  // bread loaves + cakes in window (diff: extra loaf)
  const loaf = (x, y, s = 1) => { ctx.fillStyle = '#e8a856'; ctx.beginPath(); ctx.ellipse(x, y, 19 * s, 11 * s, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#b97a35'; ctx.lineWidth = 2.4; for (const dx of [-9, 0, 9]) { ctx.beginPath(); ctx.moveTo(x + dx * s - 4, y - 6 * s); ctx.lineTo(x + dx * s + 3, y + 2 * s); ctx.stroke(); } };
  loaf(238, 412); loaf(284, 412); loaf(330, 412);
  if (M('loaf')) loaf(368, 412, 0.9);
  const cake = (x, y, col) => { ctx.fillStyle = col; rr(ctx, x - 16, y - 12, 32, 20, 4); ctx.fill(); ctx.fillStyle = '#ffffff'; rr(ctx, x - 16, y - 18, 32, 9, 4); ctx.fill(); circ(ctx, x, y - 22, 5, '#e63946'); };
  cake(240, 440, '#ff8fa3'); cake(292, 440, '#8ecae6'); cake(344, 440, '#ffd166');
  // side shops
  signBoard(ctx, 92, 300, 132, 34, '#14666b', 'BOOKS', 20);
  ctx.fillStyle = '#eafcff'; ctx.fillRect(30, 330, 124, 84);
  ctx.strokeStyle = '#14666b'; ctx.lineWidth = 4; ctx.strokeRect(30, 330, 124, 84);
  const bookCols = ['#e63946', '#ffd93b', '#2a9d8f', '#7b2ff7', '#ff9f1c', '#118ab2'];
  for (let r2 = 0; r2 < 2; r2++) for (let i = 0; i < 6; i++) { ctx.fillStyle = bookCols[(i + r2 * 2) % 6]; ctx.fillRect(40 + i * 18, 342 + r2 * 38, 13, 30); }
  signBoard(ctx, 508, 300, 132, 34, '#2a7d5c', 'FLORIST', 20);
  ctx.fillStyle = '#f2fff5'; ctx.fillRect(446, 330, 124, 84);
  ctx.strokeStyle = '#2a7d5c'; ctx.lineWidth = 4; ctx.strokeRect(446, 330, 124, 84);
  flowers(ctx, 508, 386, 12, ['#ff4757', '#ffd93b', '#ff8fa3', '#b388ff'], mulberry32(9), 100);
  for (let i = 0; i < 3; i++) { poly(ctx, [[462 + i * 40, 398], [490 + i * 40, 398], [484 + i * 40, 420], [468 + i * 40, 420]], ['#e76f51', '#118ab2', '#ef476f'][i]); }
  // street
  ctx.fillStyle = '#9aa5b1'; ctx.fillRect(0, 450, PW, 50);
  ctx.fillStyle = '#c9d4de'; ctx.fillRect(0, 450, PW, 12);
  ctx.fillStyle = '#fff6ec';
  for (let x = 18; x < PW; x += 72) ctx.fillRect(x, 476, 38, 7);
  // bicycle (diff: basket flowers missing) + cat (diff: colour) + lamp
  const bx = 128, by = 470;
  ctx.strokeStyle = '#263238'; ctx.lineWidth = 4;
  circ(ctx, bx - 34, by, 19, null); ctx.stroke();
  circ(ctx, bx + 38, by, 19, null); ctx.stroke();
  line(ctx, bx - 34, by, bx - 2, by - 30, '#c1443c', 5);
  line(ctx, bx - 2, by - 30, bx + 38, by, '#c1443c', 5);
  line(ctx, bx - 2, by - 30, bx + 2, by - 2, '#c1443c', 5);
  line(ctx, bx - 34, by, bx + 2, by - 2, '#c1443c', 4);
  line(ctx, bx + 30, by - 38, bx + 38, by, '#c1443c', 5);
  line(ctx, bx + 22, by - 42, bx + 40, by - 42, '#263238', 5);
  line(ctx, bx - 14, by - 36, bx + 2, by - 36, '#5d4037', 6);
  poly(ctx, [[bx + 34, by - 36], [bx + 62, by - 36], [bx + 56, by - 16], [bx + 40, by - 16]], '#c98f5f');
  if (!M('basket')) flowers(ctx, bx + 48, by - 38, 5, ['#ff4757', '#ffd93b', '#ff8fa3'], mulberry32(3), 26);
  cat(ctx, 452, 470, 0.95, M('cat') ? '#5c6bc0' : '#f28c38');
  lamp(ctx, 566, 492, 96, false);
  lamp(ctx, 24, 492, 96, false);
  // bunting across street
  ctx.strokeStyle = 'rgba(60,50,90,0.55)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, 150); ctx.quadraticCurveTo(300, 206, 600, 150); ctx.stroke();
  const bc = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2'];
  for (let i = 0; i < 11; i++) {
    const ft = (i + 0.5) / 11;
    const fx = (1 - ft) * (1 - ft) * 0 + 2 * (1 - ft) * ft * 300 + ft * ft * 600;
    const fy = (1 - ft) * (1 - ft) * 150 + 2 * (1 - ft) * ft * 206 + ft * ft * 150;
    poly(ctx, [[fx - 10, fy], [fx + 10, fy], [fx, fy + 18]], bc[i % 5]);
  }
}

/* ---------------- 6. Coral Cove ---------------- */
function paintCoral(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#7fe7f2'], [0.4, '#2ec4d6'], [0.8, '#1293b8'], [1, '#0b6fa4']]);
  ctx.fillRect(0, 0, PW, PH);
  // light rays + surface
  ctx.fillStyle = 'rgba(255,255,255,0.20)';
  for (let i = 0; i < 5; i++) poly(ctx, [[60 + i * 120, 0], [110 + i * 120, 0], [60 + i * 120 + Math.sin(t + i) * 8, 500], [-10 + i * 120, 500]], 'rgba(255,255,255,0.13)');
  ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 4; ctx.lineCap = 'round';
  ctx.beginPath();
  for (let x = 0; x <= 600; x += 20) { const y = 18 + Math.sin(x / 46 + t * 2) * 6; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.stroke();
  // sandy floor
  poly(ctx, [[0, 438], [140, 420], [320, 442], [470, 422], [600, 440], [600, 500], [0, 500]], '#f6e3ae');
  const rng = mulberry32(2024);
  for (let i = 0; i < 60; i++) circ(ctx, rng() * PW, 438 + rng() * 56, rng() * 2.6 + 1, 'rgba(196,154,90,0.55)');
  // seaweed (sways identically)
  const weed = (x, h, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, 452);
    ctx.quadraticCurveTo(x + Math.sin(t * 1.4 + x) * 14, 452 - h * 0.55, x + Math.sin(t * 1.4 + x + 1) * 20, 452 - h);
    ctx.stroke();
  };
  weed(36, 150, '#1f9d63'); weed(62, 110, '#27b873'); weed(548, 160, '#1f9d63'); weed(574, 118, '#2a9d5c'); weed(300, 84, '#27b873');
  // corals (diff: big coral colour)
  const coral = (x, y, s, col) => {
    ctx.strokeStyle = col; ctx.lineCap = 'round';
    const branch = (bx2, by2, a, len, w, d) => {
      if (d === 0 || len < 8) { circ(ctx, bx2, by2, w * 0.8, col); return; }
      const nx = bx2 + Math.cos(a) * len, ny = by2 + Math.sin(a) * len;
      line(ctx, bx2, by2, nx, ny, col, w);
      branch(nx, ny, a - 0.45, len * 0.72, w * 0.74, d - 1);
      branch(nx, ny, a + 0.4, len * 0.7, w * 0.74, d - 1);
    };
    branch(x, y, -Math.PI / 2, 42 * s, 13 * s, 4);
  };
  coral(112, 452, 1.15, M('coral') ? '#7b2ff7' : '#ff5964');
  coral(492, 456, 0.95, '#ff9f1c');
  coral(398, 464, 0.7, '#ff70a6');
  // brain coral + anemone
  circ(ctx, 210, 452, 30, '#ffb26b');
  ctx.strokeStyle = '#e07b39'; ctx.lineWidth = 3.4;
  for (let r2 = 8; r2 < 30; r2 += 8) { ctx.beginPath(); ctx.arc(210, 452, r2, Math.PI, 0); ctx.stroke(); }
  for (let i = 0; i < 12; i++) { const a = Math.PI + i / 11 * Math.PI; line(ctx, 330, 458, 330 + Math.cos(a) * 26, 458 + Math.sin(a) * 26 + Math.sin(t * 3 + i) * 2, '#b388ff', 5); circ(ctx, 330 + Math.cos(a) * 26, 458 + Math.sin(a) * 26, 4, '#e1bee7'); }
  // fish
  const fish = (x, y, s, col, stripe, dir = 1) => {
    ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s);
    ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); ctx.fill();
    poly(ctx, [[-20, 0], [-38, -14], [-38, 14]], col);
    if (stripe) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 24, 13, 0, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = stripe; ctx.fillRect(-4, -14, 9, 28); ctx.fillRect(10, -14, 7, 28); ctx.restore(); }
    circ(ctx, 13, -3, 3.4, '#ffffff'); circ(ctx, 14, -3, 1.9, '#263238');
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(4, 0, 9, -1, 1); ctx.stroke();
    ctx.restore();
  };
  const swim = Math.sin(t * 0.8) * 16;
  fish(150 + swim, 150, 1.15, M('fish') ? '#2ee6a8' : '#ff9f1c', '#ffffff');
  fish(96 + swim, 196, 0.8, '#ffd93b', '#ff5964');
  fish(212 + swim, 206, 0.7, '#4ecdc4', '#ffffff');
  fish(452 - swim, 128, 1.0, '#ff70a6', '#ffffff', -1);
  fish(516 - swim, 176, 0.75, '#8ecae6', '#ffffff', -1);
  fish(396 - swim, 196, 0.62, '#ffd93b', '#7b2ff7', -1);
  // turtle (diff: shell spots)
  const tx = 300 + Math.sin(t * 0.55) * 22, ty = 262 + Math.sin(t * 1.1) * 7;
  ctx.fillStyle = '#57a773';
  ctx.beginPath(); ctx.ellipse(tx - 52, ty + 16, 22, 10, 0.7, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(tx + 46, ty + 20, 22, 10, -0.6, 0, Math.PI * 2); ctx.fill();
  circ(ctx, tx + 66, ty - 4, 15, '#7fc98f');
  circ(ctx, tx + 71, ty - 8, 3, '#263238');
  ctx.fillStyle = '#2e7d4f'; ctx.beginPath(); ctx.ellipse(tx, ty, 58, 36, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#57a773'; ctx.beginPath(); ctx.ellipse(tx, ty - 4, 48, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#1f5c3a'; ctx.lineWidth = 3;
  for (const [dx, dy, r2] of [[-26, -8, 13], [4, -14, 15], [30, -4, 12], [-8, 10, 12], [22, 12, 10]]) {
    ctx.beginPath(); ctx.arc(tx + dx, ty + dy, r2, 0, Math.PI * 2); ctx.stroke();
    if (M('turtle')) circ(ctx, tx + dx, ty + dy, 5.5, '#ffd93b');
  }
  // jellyfish (diff: extra on right)
  const jelly = (x, y, col) => {
    const yy = y + Math.sin(t * 1.8 + x) * 7;
    ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, yy, 22, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.beginPath(); ctx.ellipse(x - 7, yy - 12, 7, 5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.lineCap = 'round';
    for (const dx of [-14, -5, 5, 14]) { ctx.beginPath(); ctx.moveTo(x + dx, yy + 2); ctx.quadraticCurveTo(x + dx + Math.sin(t * 3 + dx) * 6, yy + 22, x + dx, yy + 42); ctx.stroke(); }
    circ(ctx, x - 6, yy - 6, 2.6, '#263238'); circ(ctx, x + 6, yy - 6, 2.6, '#263238');
  };
  jelly(84, 300, 'rgba(255,143,163,0.9)');
  if (M('jelly')) jelly(520, 282, 'rgba(140,200,255,0.92)');
  // treasure chest (diff: open with gems vs closed)
  const cx2 = 452, cy2 = 438;
  ctx.fillStyle = '#8d5a2b'; rr(ctx, cx2 - 42, cy2 - 6, 84, 42, 7); ctx.fill();
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3.4; ctx.stroke();
  if (M('chest')) {
    ctx.save(); ctx.translate(cx2 - 42, cy2 - 6); ctx.rotate(-0.85);
    ctx.fillStyle = '#a9713f'; ctx.beginPath(); ctx.arc(42, 0, 42, Math.PI, 0); ctx.fill(); ctx.stroke();
    ctx.restore();
    circ(ctx, cx2 - 18, cy2 - 12, 10, '#ffd93b'); circ(ctx, cx2 + 2, cy2 - 18, 11, '#ffe66d'); circ(ctx, cx2 + 22, cy2 - 10, 10, '#ffd93b');
    poly(ctx, [[cx2 - 4, cy2 - 34], [cx2 + 8, cy2 - 20], [cx2 - 4, cy2 - 8], [cx2 - 16, cy2 - 20]], '#4ecdc4');
    poly(ctx, [[cx2 + 24, cy2 - 30], [cx2 + 34, cy2 - 18], [cx2 + 24, cy2 - 6], [cx2 + 14, cy2 - 18]], '#ff5964');
  } else {
    ctx.fillStyle = '#a9713f'; ctx.beginPath(); ctx.arc(cx2, cy2 - 6, 42, Math.PI, 0); ctx.fill(); ctx.stroke();
    line(ctx, cx2 - 42, cy2 - 6, cx2 + 42, cy2 - 6, '#5d4037', 4);
  }
  ctx.fillStyle = '#ffd93b'; rr(ctx, cx2 - 9, cy2 - 16, 18, 24, 4); ctx.fill();
  circ(ctx, cx2, cy2 - 6, 4, '#8d5a2b');
  // pearl shell (diff: pearl missing)
  const shx = 168, shy = 470;
  ctx.fillStyle = '#ffb6c9'; ctx.beginPath(); ctx.ellipse(shx, shy, 34, 15, 0, 0, Math.PI); ctx.fill();
  ctx.save(); ctx.translate(shx - 30, shy - 4); ctx.rotate(-0.62);
  ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.ellipse(30, 0, 34, 15, 0, Math.PI, 0); ctx.fill();
  ctx.strokeStyle = 'rgba(190,60,100,0.5)'; ctx.lineWidth = 2.6;
  for (const dx of [12, 30, 48]) { ctx.beginPath(); ctx.moveTo(dx, 0); ctx.lineTo(dx, -13); ctx.stroke(); }
  ctx.restore();
  if (!M('pearl')) { circ(ctx, shx, shy - 10, 10, '#ffffff'); circ(ctx, shx - 3, shy - 14, 3.4, '#ffe3ec'); }
  // starfish (diff: one missing), anchor (diff: moved), bubbles (diff: count)
  const star = (x, y, s, col) => {
    ctx.fillStyle = col; ctx.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r2 = i % 2 ? 11 * s : 24 * s; const px = x + Math.cos(a) * r2, py = y + Math.sin(a) * r2; if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py); }
    ctx.closePath(); ctx.fill();
    circ(ctx, x, y, 3.4 * s, 'rgba(255,255,255,0.8)');
  };
  star(262, 472, 1, '#ff9f1c');
  if (!M('starfish')) star(64, 402, 0.85, '#ff70a6');
  star(560, 470, 0.8, '#ffd93b');
  const ax = M('anchor') ? 96 : 356, ay = 392;
  ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  line(ctx, ax, ay - 34, ax, ay + 30, '#546e7a', 8);
  line(ctx, ax - 20, ay - 18, ax + 20, ay - 18, '#546e7a', 7);
  ctx.beginPath(); ctx.arc(ax, ay + 6, 30, Math.PI * 0.15, Math.PI * 0.85); ctx.stroke();
  poly(ctx, [[ax - 38, ay + 22], [ax - 22, ay + 16], [ax - 30, ay + 34]], '#546e7a');
  poly(ctx, [[ax + 38, ay + 22], [ax + 22, ay + 16], [ax + 30, ay + 34]], '#546e7a');
  circ(ctx, ax, ay - 42, 9, null); ctx.strokeStyle = '#546e7a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(ax, ay - 42, 9, 0, Math.PI * 2); ctx.stroke();
  const bubbles = M('bubbles') ? 3 : 7;
  for (let i = 0; i < bubbles; i++) {
    const bx3 = 236 + (i % 3) * 16, by3 = 360 - ((t * 34 + i * 47) % 190);
    circ(ctx, bx3 + Math.sin(t * 3 + i) * 4, by3, 4 + (i % 3) * 2, 'rgba(255,255,255,0.35)');
    ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 1.8; ctx.beginPath(); ctx.arc(bx3 + Math.sin(t * 3 + i) * 4, by3, 4 + (i % 3) * 2, 0, Math.PI * 2); ctx.stroke();
  }
}


/* ---------------- 7. Rainy Tram Depot ---------------- */
function paintTram(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#274156'], [0.45, '#3d6a7a'], [0.72, '#c97e4f'], [1, '#2c3444']]);
  ctx.fillRect(0, 0, PW, PH);
  // distant city blocks with lit windows
  const rng = mulberry32(4242);
  const blocks = [[0, 150, 74], [150, 118, 92], [262, 142, 70], [352, 108, 96], [466, 138, 134]];
  for (const [bx, by, bw] of blocks) {
    ctx.fillStyle = '#22303f'; ctx.fillRect(bx, by, bw, 300 - by);
    for (let wy = by + 16; wy < 292; wy += 26) for (let wx = bx + 10; wx < bx + bw - 14; wx += 24) {
      ctx.fillStyle = rng() > 0.42 ? 'rgba(255,205,110,0.92)' : 'rgba(120,160,190,0.35)';
      ctx.fillRect(wx, wy, 13, 16);
    }
  }
  // clock tower (diff: clock hands)
  ctx.fillStyle = '#31465c'; ctx.fillRect(58, 118, 64, 186);
  poly(ctx, [[50, 120], [130, 120], [90, 62]], '#1d2c3d');
  circ(ctx, 90, 56, 5, '#ffd93b');
  ctx.fillStyle = '#3f5a76'; ctx.fillRect(66, 196, 48, 108);
  ctx.fillStyle = '#ffd66e'; rr(ctx, 80, 214, 20, 30, 9); ctx.fill(); rr(ctx, 80, 262, 20, 30, 9); ctx.fill();
  circ(ctx, 90, 152, 27, '#fff6dd');
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(90, 152, 27, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; circ(ctx, 90 + Math.cos(a) * 20, 152 + Math.sin(a) * 20, i % 3 ? 1.7 : 3, '#5d4037'); }
  const hA = (M('clock') ? 11.1 : 5.1) / 12 * Math.PI * 2 - Math.PI / 2;
  const mA = (M('clock') ? 0.92 : 0.12) * Math.PI * 2 - Math.PI / 2;
  line(ctx, 90, 152, 90 + Math.cos(hA) * 13, 152 + Math.sin(hA) * 13, '#263238', 5);
  line(ctx, 90, 152, 90 + Math.cos(mA) * 19, 152 + Math.sin(mA) * 19, '#263238', 3.5);
  circ(ctx, 90, 152, 3.4, '#c1443c');
  // overhead wires + poles
  ctx.strokeStyle = 'rgba(16,26,38,0.85)'; ctx.lineWidth = 2.6;
  for (const wy of [86, 108]) { ctx.beginPath(); ctx.moveTo(0, wy); ctx.quadraticCurveTo(300, wy + 30, 600, wy - 6); ctx.stroke(); }
  for (const px of [26, 574]) { line(ctx, px, 404, px, 78, '#1d2c3d', 7); line(ctx, px - 26, 96, px + 26, 96, '#1d2c3d', 5); circ(ctx, px, 74, 5, '#ffd93b'); }
  // string lights sagging over the platform
  ctx.strokeStyle = 'rgba(16,26,38,0.7)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(26, 132); ctx.quadraticCurveTo(300, 196, 574, 126); ctx.stroke();
  const bulbCols = ['#ffd93b', '#ff8fa3', '#4ecdc4', '#ffb26b'];
  for (let i = 0; i < 13; i++) {
    const ft = (i + 0.5) / 13;
    const bx = (1 - ft) * (1 - ft) * 26 + 2 * (1 - ft) * ft * 300 + ft * ft * 574;
    const by = (1 - ft) * (1 - ft) * 132 + 2 * (1 - ft) * ft * 196 + ft * ft * 126;
    const glow = 0.55 + 0.4 * Math.sin(t * 3 + i * 1.7);
    circ(ctx, bx, by + 10, 11, `rgba(255,214,110,${glow * 0.5})`);
    circ(ctx, bx, by + 10, 5.2, bulbCols[i % 4]);
  }
  // wet platform
  ctx.fillStyle = grad(ctx, 0, 402, 0, 500, [[0, '#3a4658'], [1, '#232c3a']]);
  ctx.fillRect(0, 402, PW, 98);
  ctx.strokeStyle = 'rgba(160,190,220,0.28)'; ctx.lineWidth = 2;
  for (let x = 0; x <= PW; x += 60) line(ctx, x, 404, x - 16, 500, 'rgba(160,190,220,0.22)', 2);
  line(ctx, 0, 438, PW, 438, 'rgba(160,190,220,0.2)', 2); line(ctx, 0, 472, PW, 472, 'rgba(160,190,220,0.16)', 2);
  // reflection streaks + puddles
  const streak = (x, w, col) => { ctx.fillStyle = col; for (let i = 0; i < 5; i++) { rr(ctx, x + Math.sin(t * 4 + i * 2 + x) * 3, 410 + i * 17, w - i * 3, 6, 3); ctx.fill(); } };
  streak(140, 44, 'rgba(255,205,110,0.34)'); streak(250, 52, 'rgba(78,205,196,0.30)');
  streak(368, 36, 'rgba(255,214,110,0.38)'); streak(500, 44, 'rgba(255,143,163,0.28)');
  const puddle = (x, y, w) => { ctx.fillStyle = 'rgba(140,190,230,0.30)'; ctx.beginPath(); ctx.ellipse(x, y, w, w * 0.22, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = 'rgba(190,225,255,0.5)'; ctx.lineWidth = 2; ctx.stroke(); };
  puddle(330, 460, 58); puddle(96, 478, 44); puddle(512, 482, 52);
  // tram: pantograph, roof, body (diff: body colour), windows (diff: passenger), route sign, headlight
  line(ctx, 218, 196, 252, 128, '#1d2c3d', 4.5); line(ctx, 286, 196, 252, 128, '#1d2c3d', 4.5);
  line(ctx, 226, 124, 282, 124, '#1d2c3d', 5);
  circ(ctx, 254, 122, 4, '#ffe66d');
  ctx.fillStyle = '#e8e2d4'; rr(ctx, 104, 184, 296, 26, 12); ctx.fill();
  ctx.fillStyle = '#fff6dd'; rr(ctx, 96, 204, 308, 76, 14); ctx.fill();
  ctx.fillStyle = M('body') ? '#e4572e' : '#0f8b8d'; rr(ctx, 96, 278, 308, 94, 14); ctx.fill();
  ctx.fillStyle = '#ffd93b'; ctx.fillRect(96, 296, 308, 9);
  ctx.fillStyle = 'rgba(255,255,255,0.20)'; ctx.fillRect(96, 330, 308, 7);
  const winX = [118, 172, 226, 280, 334];
  winX.forEach((wx, i) => {
    ctx.fillStyle = '#ffe9b0'; rr(ctx, wx, 220, 44, 52, 8); ctx.fill();
    ctx.strokeStyle = '#7a5c38'; ctx.lineWidth = 3.4; rr(ctx, wx, 220, 44, 52, 8); ctx.stroke();
    if (!(i === 2 && M('passenger'))) {
      circ(ctx, wx + 22, 244, 9, '#5d4037');
      ctx.fillStyle = ['#c1443c', '#2a6f97', '#7b2ff7', '#1f7a4d', '#e07b39'][i];
      ctx.beginPath(); ctx.ellipse(wx + 22, 268, 13, 10, 0, Math.PI, 0); ctx.fill();
      if (i === 1) { ctx.fillStyle = '#263238'; ctx.fillRect(wx + 12, 232, 20, 6); }
      if (i === 3) circ(ctx, wx + 22, 233, 7, '#f2c49b');
    }
  });
  signBoard(ctx, 250, 196, 118, 32, '#14666b', M('route') ? 'TRAM 7' : 'TRAM 4', 20);
  // doors + details
  for (const dx of [140, 318]) {
    ctx.strokeStyle = 'rgba(20,40,50,0.55)'; ctx.lineWidth = 3.4; rr(ctx, dx, 312, 46, 58, 7); ctx.stroke();
    line(ctx, dx + 23, 312, dx + 23, 370, 'rgba(20,40,50,0.55)', 3);
    ctx.fillStyle = 'rgba(255,246,221,0.85)'; ctx.fillRect(dx + 6, 318, 15, 22); ctx.fillRect(dx + 26, 318, 15, 22);
  }
  text(ctx, 'DEPOT LINE', 250, 348, 15, '#fff6dd', 'center', 800, SANS);
  circ(ctx, 112, 322, 7, '#ff5964');
  if (!M('headlight')) {
    const hg = ctx.createRadialGradient(394, 322, 3, 394, 322, 52);
    hg.addColorStop(0, 'rgba(255,230,150,0.95)'); hg.addColorStop(1, 'rgba(255,230,150,0)');
    circ(ctx, 394, 322, 52, hg);
  }
  circ(ctx, 392, 322, 11, M('headlight') ? '#8fa3b5' : '#ffe66d');
  ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(392, 322, 11, 0, Math.PI * 2); ctx.stroke();
  // bogies + rails
  ctx.fillStyle = '#1d2c3d'; rr(ctx, 122, 372, 84, 26, 8); ctx.fill(); rr(ctx, 300, 372, 84, 26, 8); ctx.fill();
  for (const wx of [140, 188, 318, 366]) { circ(ctx, wx, 400, 13, '#10161f'); circ(ctx, wx, 400, 5.5, '#8fa3b5'); }
  line(ctx, 60, 414, 452, 414, '#9fb4c4', 4); line(ctx, 60, 424, 452, 424, '#6e8598', 3);
  for (let x = 76; x < 452; x += 34) ctx.fillStyle = '#4a3a28', ctx.fillRect(x - 9, 416, 18, 6);
  // signal post (diff: aspect colour)
  line(ctx, 438, 404, 438, 238, '#1d2c3d', 7);
  ctx.fillStyle = '#22303f'; rr(ctx, 422, 232, 32, 66, 9); ctx.fill();
  ctx.strokeStyle = '#0f1722'; ctx.lineWidth = 3; rr(ctx, 422, 232, 32, 66, 9); ctx.stroke();
  const sigTop = M('signal');
  circ(ctx, 438, 250, 10, sigTop ? '#ff5964' : '#5a2b33');
  circ(ctx, 438, 278, 10, sigTop ? '#274d3d' : '#2ee6a8');
  if (sigTop) circ(ctx, 438, 250, 19, 'rgba(255,89,100,0.35)'); else circ(ctx, 438, 278, 19, 'rgba(46,230,168,0.32)');
  signBoard(ctx, 438, 322, 64, 26, '#31465c', 'STOP', 15);
  // shelter: roof, poster (diff: word), bench, cat (diff: missing), lantern
  poly(ctx, [[458, 218], [598, 218], [584, 192], [472, 192]], '#14666b');
  ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(466, 210, 124, 5);
  for (const px of [470, 586]) line(ctx, px, 404, px, 218, '#1d2c3d', 6);
  ctx.fillStyle = 'rgba(170,220,245,0.20)'; ctx.fillRect(470, 218, 116, 150);
  ctx.fillStyle = '#fff3d6'; rr(ctx, 496, 244, 66, 92, 6); ctx.fill();
  ctx.strokeStyle = '#c1443c'; ctx.lineWidth = 3.4; rr(ctx, 496, 244, 66, 92, 6); ctx.stroke();
  text(ctx, M('poster') ? 'FILM' : 'JAZZ', 529, 268, 23, '#c1443c', 'center', 900, SANS);
  circ(ctx, 529, 300, 15, '#ffd93b'); circ(ctx, 529, 300, 9, '#ff9f1c');
  text(ctx, 'FRI · 8 PM', 529, 324, 12, '#5d4037', 'center', 800, SANS);
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(478, 356, 100, 9); ctx.fillRect(478, 374, 100, 8);
  ctx.fillRect(486, 382, 9, 24); ctx.fillRect(562, 382, 9, 24);
  if (!M('cat')) cat(ctx, 524, 392, 0.92, '#e8e2d4');
  const sway = Math.sin(t * 1.7) * 3;
  line(ctx, 482, 218, 482 + sway, 240, '#1d2c3d', 2.5);
  circ(ctx, 482 + sway, 254, 20, 'rgba(255,205,110,0.4)');
  ctx.fillStyle = '#ff5964'; ctx.beginPath(); ctx.ellipse(482 + sway, 254, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,30,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(482 + sway, 254, 6, 15, 0, 0, Math.PI * 2); ctx.stroke();
  // traveller with umbrella (diff: canopy pattern)
  const ux = 64, uy = 330;
  ctx.save(); ctx.beginPath(); ctx.arc(ux, uy + 14, 46, Math.PI, 0); ctx.closePath(); ctx.clip();
  ctx.fillStyle = '#ff5964'; ctx.fillRect(ux - 46, uy - 34, 92, 50);
  if (M('umbrella')) { ctx.fillStyle = '#fff6ec'; for (const [dx, dy] of [[-30, -14], [-10, -26], [12, -24], [30, -12], [0, -6], [-22, 2], [22, 0]]) circ(ctx, ux + dx, uy + dy, 6, '#fff6ec'); }
  else { ctx.fillStyle = '#fff6ec'; for (let i = 0; i < 5; i++) ctx.fillRect(ux - 46 + i * 19, uy - 34, 9, 50); }
  ctx.restore();
  ctx.strokeStyle = '#8d2f3c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(ux, uy + 14, 46, Math.PI, 0); ctx.stroke();
  line(ctx, ux, uy - 34, ux, uy + 58, '#5d4037', 4);
  circ(ctx, ux - 2, uy + 40, 12, '#f2c49b');
  ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.ellipse(ux - 2, uy + 30, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2a6f97'; rr(ctx, ux - 16, uy + 52, 30, 52, 10); ctx.fill();
  line(ctx, ux - 7, uy + 104, ux - 9, uy + 136, '#263238', 8);
  line(ctx, ux + 7, uy + 104, ux + 11, uy + 136, '#263238', 8);
  ctx.fillStyle = '#c1443c'; rr(ctx, ux + 14, uy + 74, 26, 32, 5); ctx.fill();
  line(ctx, ux + 27, uy + 74, ux + 27, uy + 62, '#8d2f3c', 4);
  // crates, barrel, extra rubber duck in the puddle (diff)
  const crate = (x, y, s) => { ctx.fillStyle = '#a9713f'; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s); line(ctx, x, y, x + s, y + s, '#6d4c2f', 2.4); line(ctx, x + s, y, x, y + s, '#6d4c2f', 2.4); };
  crate(462, 446, 42); crate(506, 458, 32);
  ctx.fillStyle = '#14666b'; rr(ctx, 552, 448, 30, 40, 8); ctx.fill();
  ctx.fillStyle = '#0d4a4d'; ctx.fillRect(552, 458, 30, 5); ctx.fillRect(552, 474, 30, 5);
  if (M('duck')) {
    const dy = 452 + Math.sin(t * 2.6) * 2;
    ctx.fillStyle = '#ffd93b'; ctx.beginPath(); ctx.ellipse(330, dy, 17, 11, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, 343, dy - 10, 9, '#ffd93b');
    poly(ctx, [[350, dy - 11], [362, dy - 7], [350, dy - 4]], '#ff9f1c');
    circ(ctx, 346, dy - 12, 2, '#263238');
    poly(ctx, [[315, dy - 4], [304, dy - 13], [318, dy + 3]], '#f4b942');
  }
  // rain (identical in both panels) + splash rings
  const rrng = mulberry32(808);
  ctx.strokeStyle = 'rgba(190,225,255,0.5)'; ctx.lineWidth = 2; ctx.lineCap = 'round';
  for (let i = 0; i < 95; i++) {
    const rx = (rrng() * 640 + t * 90) % 640 - 20;
    const ry = (rrng() * 520 + t * 330) % 520 - 10;
    line(ctx, rx, ry, rx - 5, ry + 15, 'rgba(190,225,255,0.45)', 2);
  }
  for (let i = 0; i < 16; i++) {
    const sx = 30 + rrng() * 540, sy = 418 + rrng() * 72;
    const ph = (t * 1.4 + i * 0.37) % 1;
    ctx.strokeStyle = `rgba(190,225,255,${0.55 * (1 - ph)})`; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(sx, sy, 4 + ph * 13, (4 + ph * 13) * 0.3, 0, 0, Math.PI * 2); ctx.stroke();
  }
}

/* ---------------- 8. Winter Bookshop ---------------- */
function paintBookshop(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#1d2a52'], [0.5, '#35507e'], [0.8, '#7d94b8'], [1, '#dfe9f5']]);
  ctx.fillRect(0, 0, PW, PH);
  const rng = mulberry32(31337);
  for (let i = 0; i < 90; i++) { const sx = rng() * PW, sy = rng() * 210; circ(ctx, sx, sy, rng() * 1.7 + 0.6, `rgba(255,255,255,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.6 + i * 2))})`); }
  circ(ctx, 540, 56, 26, '#ffeec2'); circ(ctx, 552, 48, 22, '#2a3c66');
  // neighbouring houses
  for (const [hx, hw, col] of [[-6, 112, '#3c4a6e'], [494, 112, '#46587c']]) {
    ctx.fillStyle = col; ctx.fillRect(hx, 170, hw, 262);
    poly(ctx, [[hx - 6, 172], [hx + hw + 6, 172], [hx + hw / 2, 118]], '#2c3a5c');
    poly(ctx, [[hx - 6, 172], [hx + hw + 6, 172], [hx + hw / 2, 118]], null);
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath(); ctx.moveTo(hx + 8, 160); ctx.lineTo(hx + hw / 2, 118); ctx.lineTo(hx + hw - 8, 160); ctx.lineTo(hx + hw - 22, 160); ctx.lineTo(hx + hw / 2, 130); ctx.lineTo(hx + 22, 160); ctx.closePath(); ctx.fill();
    for (let wy = 200; wy < 400; wy += 58) for (let wx = hx + 18; wx < hx + hw - 30; wx += 44) {
      ctx.fillStyle = rng() > 0.35 ? '#ffd66e' : '#5d7ba6'; ctx.fillRect(wx, wy, 26, 36);
      ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2.6; ctx.strokeRect(wx, wy, 26, 36);
      line(ctx, wx + 13, wy, wx + 13, wy + 36, 'rgba(255,255,255,0.75)', 2.4);
    }
  }
  // main brick building
  ctx.fillStyle = '#8a4a3a'; ctx.fillRect(110, 128, 380, 304);
  ctx.strokeStyle = 'rgba(60,26,18,0.35)'; ctx.lineWidth = 2;
  for (let y = 146; y < 430; y += 22) line(ctx, 112, y, 488, y, 'rgba(60,26,18,0.28)', 2);
  for (let y = 146; y < 430; y += 22) for (let x = 132 + ((y / 22) % 2) * 22; x < 488; x += 44) line(ctx, x, y, x, y + 22, 'rgba(60,26,18,0.22)', 2);
  poly(ctx, [[96, 132], [504, 132], [452, 74], [148, 74]], '#5d3428');
  ctx.fillStyle = '#ffffff';
  poly(ctx, [[96, 132], [504, 132], [492, 118], [108, 118]], '#ffffff');
  poly(ctx, [[150, 76], [450, 76], [438, 64], [162, 64]], '#ffffff');
  ctx.fillStyle = '#6e3b2e'; ctx.fillRect(414, 34, 30, 44);
  ctx.fillStyle = '#ffffff'; ctx.fillRect(410, 28, 38, 10);
  for (let i = 0; i < 4; i++) circ(ctx, 429 + Math.sin(t * 1.5 + i * 1.8) * 6 + i * 5, 20 - i * 15 - ((t * 11) % 15), 7 + i * 3.2, `rgba(255,255,255,${0.7 - i * 0.15})`);
  signBoard(ctx, 300, 160, 216, 42, '#14666b', M('sign') ? 'BOOKS · 15' : 'BOOKS · 12', 27);
  // upper windows (diff: middle curtain pattern)
  const upperWin = (x, patterned) => {
    ctx.fillStyle = '#ffe9b0'; ctx.fillRect(x - 30, 196, 60, 64);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 30, 196, 60, 64); ctx.clip();
    if (patterned && M('curtain')) {
      ctx.fillStyle = '#c1443c';
      for (const [dx, dy] of [[-18, 14], [0, 10], [18, 14], [-10, 32], [10, 32], [-18, 50], [0, 48], [18, 50]]) circ(ctx, x + dx, 196 + dy, 6, '#c1443c');
      ctx.fillStyle = 'rgba(193,68,60,0.85)'; ctx.fillRect(x - 30, 196, 60, 8);
    } else {
      ctx.fillStyle = '#c1443c'; ctx.fillRect(x - 30, 196, 17, 64); ctx.fillRect(x + 13, 196, 17, 64);
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      for (let i = 0; i < 4; i++) { ctx.fillRect(x - 27 + i * 4, 196, 2, 64); ctx.fillRect(x + 16 + i * 4, 196, 2, 64); }
    }
    ctx.restore();
    ctx.strokeStyle = '#fff6ec'; ctx.lineWidth = 4.4; ctx.strokeRect(x - 30, 196, 60, 64);
    line(ctx, x, 196, x, 260, '#fff6ec', 3.4);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(x - 36, 258, 72, 8);
  };
  upperWin(190, false); upperWin(300, true); upperWin(410, false);
  // string lights across the facade
  ctx.strokeStyle = 'rgba(20,28,52,0.75)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(104, 272); ctx.quadraticCurveTo(300, 312, 496, 272); ctx.stroke();
  const bulbCols = ['#ffd93b', '#ff8fa3', '#4ecdc4', '#ffb26b', '#b388ff'];
  for (let i = 0; i < 15; i++) {
    const ft = (i + 0.5) / 15;
    const bx = (1 - ft) * (1 - ft) * 104 + 2 * (1 - ft) * ft * 300 + ft * ft * 496;
    const by = (1 - ft) * (1 - ft) * 272 + 2 * (1 - ft) * ft * 312 + ft * ft * 272;
    circ(ctx, bx, by + 9, 10, `rgba(255,214,110,${0.3 + 0.28 * Math.sin(t * 3.4 + i * 1.9)})`);
    circ(ctx, bx, by + 9, 4.8, bulbCols[i % 5]);
  }
  // awning with snow + icicles (diff: extra icicle cluster)
  for (let i = 0; i < 9; i++) { ctx.fillStyle = i % 2 ? '#fff6ec' : '#14666b'; poly(ctx, [[126 + i * 40, 316], [166 + i * 40, 316], [158 + i * 40, 348], [134 + i * 40, 348]], i % 2 ? '#fff6ec' : '#14666b'); }
  ctx.fillStyle = '#ffffff'; rr(ctx, 122, 306, 356, 14, 7); ctx.fill();
  const icicle = (x, len) => poly(ctx, [[x - 4, 348], [x + 4, 348], [x, 348 + len]], 'rgba(200,235,255,0.92)');
  icicle(150, 20); icicle(238, 15); icicle(402, 22); icicle(462, 16);
  if (M('icicles')) { icicle(180, 30); icicle(196, 22); icicle(164, 18); }
  // big shop window: shelves of books, reading lamp, armchair, cat (diff: missing)
  ctx.fillStyle = '#ffdf9e'; rr(ctx, 138, 356, 204, 76, 10); ctx.fill();
  ctx.save(); rr(ctx, 138, 356, 204, 76, 10); ctx.clip();
  const bookCols = ['#e63946', '#ffd93b', '#2a9d8f', '#7b2ff7', '#ff9f1c', '#118ab2', '#ef476f'];
  for (let shelf = 0; shelf < 2; shelf++) {
    const sy = 368 + shelf * 34;
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(144, sy + 26, 192, 5);
    for (let i = 0; i < 13; i++) {
      const bh = 20 + ((i * 7 + shelf * 3) % 6);
      ctx.fillStyle = bookCols[(i + shelf * 3) % 7];
      ctx.fillRect(148 + i * 14.6, sy + 26 - bh, 11, bh);
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(148 + i * 14.6, sy + 26 - bh + 4, 11, 3);
    }
  }
  // reading lamp glow + shade
  const lg = ctx.createRadialGradient(306, 392, 4, 306, 392, 46);
  lg.addColorStop(0, 'rgba(255,230,150,0.9)'); lg.addColorStop(1, 'rgba(255,230,150,0)');
  circ(ctx, 306, 392, 46, lg);
  line(ctx, 306, 432, 306, 398, '#5d4037', 4.4);
  poly(ctx, [[290, 398], [322, 398], [314, 378], [298, 378]], '#e4572e');
  ctx.fillStyle = '#7b2ff7'; rr(ctx, 252, 404, 44, 28, 9); ctx.fill();
  ctx.fillStyle = '#5e35b1'; rr(ctx, 246, 396, 14, 36, 7); ctx.fill(); rr(ctx, 290, 396, 14, 36, 7); ctx.fill();
  if (!M('cat')) cat(ctx, 196, 420, 0.95, '#3d3d5c');
  ctx.restore();
  ctx.strokeStyle = '#fff6ec'; ctx.lineWidth = 5; rr(ctx, 138, 356, 204, 76, 10); ctx.stroke();
  line(ctx, 240, 356, 240, 432, '#fff6ec', 3.6);
  // door with wreath (diff: bow colour)
  ctx.fillStyle = '#14666b'; rr(ctx, 368, 348, 84, 84, 8); ctx.fill();
  ctx.strokeStyle = '#0d4a4d'; ctx.lineWidth = 4; rr(ctx, 368, 348, 84, 84, 8); ctx.stroke();
  ctx.fillStyle = '#ffe9b0'; rr(ctx, 382, 360, 56, 40, 6); ctx.fill();
  ctx.strokeStyle = '#0d4a4d'; ctx.lineWidth = 3; rr(ctx, 382, 360, 56, 40, 6); ctx.stroke();
  circ(ctx, 440, 408, 4.6, '#ffd93b');
  ctx.strokeStyle = '#1f7a4d'; ctx.lineWidth = 11;
  ctx.beginPath(); ctx.arc(410, 380, 19, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; circ(ctx, 410 + Math.cos(a) * 19, 380 + Math.sin(a) * 19, 3.4, i % 2 ? '#ff5964' : '#ffd93b'); }
  const bow = M('bow') ? '#4ecdc4' : '#e63946';
  poly(ctx, [[410, 402], [394, 392], [394, 412]], bow);
  poly(ctx, [[410, 402], [426, 392], [426, 412]], bow);
  circ(ctx, 410, 402, 5, bow);
  // snowy street
  ctx.fillStyle = grad(ctx, 0, 432, 0, 500, [[0, '#eef4fb'], [1, '#c9d9ec']]);
  ctx.fillRect(0, 432, PW, 68);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.beginPath(); ctx.ellipse(90, 446, 110, 17, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(510, 442, 104, 15, 0, 0, Math.PI * 2); ctx.fill();
  const srng = mulberry32(66);
  ctx.fillStyle = 'rgba(150,175,205,0.5)';
  for (let i = 0; i < 26; i++) { ctx.beginPath(); ctx.ellipse(srng() * PW, 442 + srng() * 52, 9 + srng() * 8, 3, 0, 0, Math.PI * 2); ctx.fill(); }
  // extra parcel stack by the door (diff)
  if (M('parcels')) {
    ctx.fillStyle = '#c98f5f'; ctx.fillRect(322, 442, 40, 30);
    ctx.fillStyle = '#a9713f'; ctx.fillRect(330, 418, 30, 26);
    ctx.strokeStyle = '#e63946'; ctx.lineWidth = 3.4;
    line(ctx, 342, 442, 342, 472, '#e63946', 3.4); line(ctx, 322, 457, 362, 457, '#e63946', 3.4);
    line(ctx, 345, 418, 345, 444, '#14666b', 3.2);
  }
  // snowman (diffs: scarf colour, carrot nose)
  circ(ctx, 78, 446, 31, '#ffffff'); circ(ctx, 78, 398, 21, '#ffffff');
  ctx.strokeStyle = 'rgba(150,175,205,0.8)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(78, 446, 31, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(78, 398, 21, 0, Math.PI * 2); ctx.stroke();
  circ(ctx, 71, 394, 3, '#263238'); circ(ctx, 85, 394, 3, '#263238');
  if (!M('nose')) poly(ctx, [[78, 400], [104, 404], [78, 408]], '#ff7b1c');
  ctx.strokeStyle = '#263238'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(78, 404, 10, 0.35, Math.PI - 0.9); ctx.stroke();
  ctx.fillStyle = '#263238'; ctx.fillRect(60, 362, 36, 8); ctx.fillRect(66, 336, 24, 28);
  ctx.fillStyle = '#e63946'; ctx.fillRect(66, 356, 24, 7);
  ctx.fillStyle = M('scarf') ? '#2ee6a8' : '#e63946';
  rr(ctx, 56, 414, 44, 13, 6); ctx.fill();
  rr(ctx, 88, 422, 13, 30, 5); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  for (let i = 0; i < 3; i++) ctx.fillRect(88, 430 + i * 8, 13, 3.4);
  line(ctx, 52, 440, 24, 414, '#6d4c2f', 5); line(ctx, 34, 422, 24, 406, '#6d4c2f', 4);
  line(ctx, 104, 440, 132, 416, '#6d4c2f', 5); line(ctx, 122, 424, 134, 408, '#6d4c2f', 4);
  circ(ctx, 78, 440, 3.6, '#263238'); circ(ctx, 78, 456, 3.6, '#263238');
  // snowy pines
  const snowPine = (x, y, s) => {
    pine(ctx, x, y, s, '#1c5c40', '#256b4a');
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 3; i++) { const w = (30 - i * 8) * s, ty = y - 14 * s - i * 26 * s; poly(ctx, [[x - w * 0.55, ty - 16 * s], [x + w * 0.55, ty - 16 * s], [x, ty - 40 * s]], 'rgba(255,255,255,0.85)'); }
  };
  snowPine(24, 452, 1.0); snowPine(140, 448, 0.72);
  // lamppost (diff: lit vs dark)
  lamp(ctx, 552, 472, 168, !M('lamp'), Math.sin(t * 1.4) * 2);
  ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(568, 292, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  // sled (diff: moved along the snow)
  const sx = M('sled') ? 452 : 512, sy = 470;
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(sx - 44, sy + 12); ctx.lineTo(sx + 38, sy + 12); ctx.quadraticCurveTo(sx + 54, sy + 12, sx + 54, sy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(sx - 44, sy + 20); ctx.lineTo(sx + 42, sy + 20); ctx.stroke();
  for (const dx of [-30, -4, 22]) line(ctx, sx + dx, sy + 12, sx + dx, sy - 4, '#8d5a2b', 4.4);
  ctx.fillStyle = '#c1443c'; rr(ctx, sx - 46, sy - 16, 92, 10, 4); ctx.fill();
  ctx.fillStyle = '#ffd93b'; ctx.fillRect(sx - 46, sy - 13, 92, 3.4);
  line(ctx, sx + 54, sy - 4, sx + 76, sy - 22, '#e63946', 3.4);
  // falling snow (identical in both panels)
  const frng = mulberry32(2027);
  for (let i = 0; i < 110; i++) {
    const fx = (frng() * 620 + Math.sin(t * 0.9 + i) * 14 + t * 12) % 620 - 10;
    const fy = (frng() * 520 + t * (26 + (i % 5) * 7)) % 520 - 10;
    circ(ctx, fx, fy, 1.8 + (i % 4) * 0.9, 'rgba(255,255,255,0.92)');
  }
}

/* ---------------- 9. Festival Rooftops ---------------- */
function paintFestival(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#2c2160'], [0.42, '#7b3fa0'], [0.72, '#e85d75'], [1, '#ffb26b']]);
  ctx.fillRect(0, 0, PW, PH);
  const rng = mulberry32(9090);
  for (let i = 0; i < 80; i++) { const sx = rng() * PW, sy = rng() * 190; circ(ctx, sx, sy, rng() * 1.7 + 0.6, `rgba(255,255,255,${0.35 + 0.5 * Math.abs(Math.sin(t * 1.9 + i * 2))})`); }
  // moon (diff: phase)
  circ(ctx, 76, 70, 27, '#ffeec2');
  if (!M('moon')) circ(ctx, 89, 62, 23, '#3a2a72');
  else { circ(ctx, 68, 62, 5, '#f2d492'); circ(ctx, 84, 80, 4.4, '#f2d492'); }
  // fireworks (diff: big burst colour) — same pulse in both panels
  const firework = (x, y, r, col, col2, phase) => {
    const pulse = 0.86 + 0.14 * Math.sin(t * 2.2 + phase);
    for (let i = 0; i < 18; i++) {
      const a = i / 18 * Math.PI * 2 + phase;
      const r1 = r * 0.34 * pulse, r2 = r * pulse * (i % 2 ? 0.78 : 1);
      line(ctx, x + Math.cos(a) * r1, y + Math.sin(a) * r1, x + Math.cos(a) * r2, y + Math.sin(a) * r2, i % 2 ? col2 : col, 3.4);
      circ(ctx, x + Math.cos(a) * (r2 + 7), y + Math.sin(a) * (r2 + 7), 3.4, i % 2 ? col : col2);
    }
    circ(ctx, x, y, 6, '#fff6dd');
    for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2 + 0.3; circ(ctx, x + Math.cos(a) * r * 0.52 * pulse, y + Math.sin(a) * r * 0.52 * pulse, 2.8, col2); }
  };
  firework(430, 96, 58, M('firework') ? '#2ee6a8' : '#ffd93b', M('firework') ? '#b8fff0' : '#ff9f1c', 0.4);
  firework(186, 118, 40, '#ff70a6', '#ffd6e8', 2.1);
  firework(548, 178, 34, '#b388ff', '#e1bee7', 4.0);
  // back skyline
  const back = [[-8, 228, 96], [96, 252, 80], [392, 240, 84], [520, 258, 88]];
  for (const [bx, by, bw] of back) {
    ctx.fillStyle = '#35245e'; ctx.fillRect(bx, by, bw, 360 - by);
    for (let wy = by + 16; wy < 348; wy += 30) for (let wx = bx + 12; wx < bx + bw - 16; wx += 28) {
      ctx.fillStyle = rng() > 0.4 ? 'rgba(255,205,110,0.95)' : 'rgba(140,160,220,0.35)';
      ctx.fillRect(wx, wy, 15, 19);
    }
  }
  // water tower (diff: tank pattern)
  line(ctx, 492, 330, 504, 238, '#241a4e', 7); line(ctx, 544, 330, 532, 238, '#241a4e', 7);
  line(ctx, 496, 292, 540, 262, '#241a4e', 4.4); line(ctx, 540, 292, 496, 262, '#241a4e', 4.4);
  ctx.fillStyle = '#c1443c'; rr(ctx, 486, 178, 64, 62, 10); ctx.fill();
  ctx.save(); rr(ctx, 486, 178, 64, 62, 10); ctx.clip();
  if (M('tower')) { ctx.fillStyle = '#fff6ec'; for (const [dx, dy] of [[500, 194], [520, 190], [538, 196], [508, 214], [530, 216], [518, 230]]) circ(ctx, dx, dy, 6, '#fff6ec'); }
  else { ctx.fillStyle = '#fff6ec'; ctx.fillRect(486, 196, 64, 9); ctx.fillRect(486, 218, 64, 9); }
  ctx.restore();
  poly(ctx, [[480, 180], [556, 180], [518, 146]], '#7a2e2a');
  circ(ctx, 518, 142, 5, '#ffd93b');
  // laundry line (diff: shirt colour)
  ctx.strokeStyle = 'rgba(20,12,50,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(150, 246); ctx.quadraticCurveTo(250, 278, 356, 242); ctx.stroke();
  const shirt = (x, y, col) => {
    poly(ctx, [[x - 15, y], [x - 26, y + 12], [x - 17, y + 20], [x - 15, y + 16], [x - 15, y + 40], [x + 15, y + 40], [x + 15, y + 16], [x + 17, y + 20], [x + 26, y + 12], [x + 15, y]], col);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2; ctx.stroke();
    circ(ctx, x - 9, y - 3, 3.4, '#ffd93b'); circ(ctx, x + 9, y - 3, 3.4, '#ffd93b');
  };
  shirt(186, 256, '#4ecdc4');
  shirt(240, 264, M('shirt') ? '#7b2ff7' : '#ffd93b');
  shirt(294, 260, '#ff8fa3');
  ctx.fillStyle = '#fff6ec'; ctx.fillRect(326, 250, 30, 38);
  ctx.fillStyle = '#ff5964'; ctx.fillRect(326, 262, 30, 7); ctx.fillRect(326, 276, 30, 7);
  // paper lantern string (diff: one lantern missing)
  ctx.strokeStyle = 'rgba(20,12,50,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(8, 196); ctx.quadraticCurveTo(300, 262, 592, 190); ctx.stroke();
  const lanternCols = ['#ff5964', '#ffd93b', '#ff9f1c', '#ff70a6', '#4ecdc4'];
  for (let i = 0; i < 9; i++) {
    if (i === 6 && M('lanternGone')) continue;
    const ft = (i + 0.5) / 9;
    const lx = (1 - ft) * (1 - ft) * 8 + 2 * (1 - ft) * ft * 300 + ft * ft * 592;
    const ly = (1 - ft) * (1 - ft) * 196 + 2 * (1 - ft) * ft * 262 + ft * ft * 190;
    const sway = Math.sin(t * 1.6 + i * 1.4) * 3;
    line(ctx, lx, ly, lx + sway, ly + 11, 'rgba(20,12,50,0.8)', 2);
    circ(ctx, lx + sway, ly + 27, 25, 'rgba(255,205,110,0.38)');
    ctx.fillStyle = lanternCols[i % 5];
    ctx.beginPath(); ctx.ellipse(lx + sway, ly + 27, 14, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(90,30,30,0.45)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.ellipse(lx + sway, ly + 27, 7, 17, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(lx + sway - 6, ly + 9, 12, 5); ctx.fillRect(lx + sway - 6, ly + 42, 12, 5);
    line(ctx, lx + sway, ly + 47, lx + sway, ly + 57, '#ffd93b', 2.4);
  }
  // three rooftops + facades
  const roofBlock = (x, w, roofY, wall, roofCol) => {
    ctx.fillStyle = wall; ctx.fillRect(x, roofY + 26, w, 500 - roofY - 26);
    poly(ctx, [[x - 8, roofY + 28], [x + w + 8, roofY + 28], [x + w - 26, roofY - 16], [x + 26, roofY - 16]], roofCol);
    ctx.strokeStyle = 'rgba(0,0,0,0.22)'; ctx.lineWidth = 2.2;
    for (let i = 1; i < 4; i++) line(ctx, x + 8 + i * 6, roofY + 28 - i * 11, x + w - 8 - i * 6, roofY + 28 - i * 11, 'rgba(0,0,0,0.20)', 2.2);
    for (let wy = roofY + 58; wy < 478; wy += 56) for (let wx = x + 22; wx < x + w - 36; wx += 58) {
      ctx.fillStyle = rng() > 0.32 ? '#ffd66e' : '#4a5a8a';
      rr(ctx, wx, wy, 34, 42, 5); ctx.fill();
      ctx.strokeStyle = 'rgba(255,246,236,0.85)'; ctx.lineWidth = 3; rr(ctx, wx, wy, 34, 42, 5); ctx.stroke();
      line(ctx, wx + 17, wy, wx + 17, wy + 42, 'rgba(255,246,236,0.85)', 2.6);
      flowers(ctx, wx + 17, wy + 44, 4, ['#ff8fa3', '#ffd93b'], mulberry32(wx + wy), 34);
    }
  };
  roofBlock(-6, 216, 306, '#6e4a7e', '#4a3060');
  roofBlock(196, 222, 336, '#8a5a6e', '#5e3a52');
  roofBlock(404, 202, 296, '#5e5a8e', '#3e3a66');
  // chimneys + smoke (diff: smoke rings thinned)
  const chimney = (x, y, rings) => {
    ctx.fillStyle = '#7a4a3a'; ctx.fillRect(x, y, 30, 44);
    ctx.fillStyle = '#5e3428'; ctx.fillRect(x - 4, y - 8, 38, 10);
    for (let i = 0; i < rings; i++) circ(ctx, x + 15 + Math.sin(t * 1.7 + i * 1.9) * 6 + i * 6, y - 22 - i * 19 - ((t * 12) % 19), 7.5 + i * 3.4, `rgba(255,240,235,${0.72 - i * 0.17})`);
  };
  chimney(52, 272, 3);
  chimney(348, 302, M('smoke') ? 1 : 4);
  chimney(452, 262, 3);
  // cat on the left ridge (diff: missing)
  if (!M('cat')) cat(ctx, 128, 296, 0.95, '#f28c38');
  // guitarist on the centre roof (diff: hat colour)
  const gx = 262, gy = 318;
  circ(ctx, gx, gy - 52, 11, '#f2c49b');
  ctx.fillStyle = M('hat') ? '#2ee6a8' : '#ffd93b';
  ctx.beginPath(); ctx.ellipse(gx, gy - 60, 18, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(gx - 10, gy - 74, 20, 15);
  ctx.fillStyle = '#14666b'; rr(ctx, gx - 13, gy - 42, 26, 42, 9); ctx.fill();
  line(ctx, gx - 6, gy, gx - 9, gy + 26, '#2c2160', 7.5);
  line(ctx, gx + 7, gy, gx + 12, gy + 26, '#2c2160', 7.5);
  ctx.save(); ctx.translate(gx + 16, gy - 18); ctx.rotate(-0.5);
  ctx.fillStyle = '#c98f5f'; ctx.beginPath(); ctx.ellipse(0, 0, 17, 13, 0, 0, Math.PI * 2); ctx.fill();
  circ(ctx, -2, 0, 5.5, '#5d4037');
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(12, -3, 30, 6);
  ctx.restore();
  line(ctx, gx + 8, gy - 34, gx + 26, gy - 22, '#f2c49b', 6);
  // rooftop garden + crates + food cart with steam
  const planter = (x, y, w) => {
    ctx.fillStyle = '#8d5a2b'; ctx.fillRect(x, y, w, 20);
    flowers(ctx, x + w / 2, y - 4, 9, ['#ff5964', '#ffd93b', '#ff8fa3', '#b388ff'], mulberry32(x), w - 12);
  };
  planter(16, 330, 86); planter(300, 356, 96); planter(500, 322, 84);
  const crate = (x, y, s) => { ctx.fillStyle = '#a9713f'; ctx.fillRect(x, y, s, s); ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 3; ctx.strokeRect(x, y, s, s); line(ctx, x, y, x + s, y + s, '#6d4c2f', 2.4); };
  crate(150, 330, 36); crate(420, 322, 34);
  ctx.fillStyle = '#7a4a21'; rr(ctx, 452, 356, 104, 44, 7); ctx.fill();
  circ(ctx, 472, 408, 13, '#2c2160'); circ(ctx, 536, 408, 13, '#2c2160');
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#fff6ec' : '#ff5964'; poly(ctx, [[446 + i * 19, 356], [465 + i * 19, 356], [459 + i * 19, 330], [452 + i * 19, 330]], i % 2 ? '#fff6ec' : '#ff5964'); }
  // fruit crates on the cart, steam curling off a kettle
  for (const [fx3, col3] of [[472, '#ff9f1c'], [506, '#e63946']]) {
    ctx.fillStyle = '#a9713f'; ctx.fillRect(fx3, 376, 30, 18);
    ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 2.6; ctx.strokeRect(fx3, 376, 30, 18);
    for (let i = 0; i < 3; i++) { circ(ctx, fx3 + 7 + i * 9, 372, 6.5, col3); circ(ctx, fx3 + 11 + i * 9, 363, 6, col3); }
  }
  ctx.fillStyle = '#546e7a'; ctx.beginPath(); ctx.ellipse(544, 382, 11, 9, 0, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[552, 378], [562, 370], [554, 386]], '#546e7a');
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2.6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(544, 370); ctx.quadraticCurveTo(544 + Math.sin(t * 3) * 4, 356, 542, 344); ctx.stroke();
  signBoard(ctx, 305, 404, 132, 36, '#c1443c', M('sign') ? 'FEST · 9' : 'FEST · 8', 21);
  // extra balloon bunch tied to the right roof (diff)
  if (M('balloons')) {
    const bx = 560, by = 330 + Math.sin(t * 1.8) * 4;
    for (const [dx, dy, col] of [[-20, -34, '#ff5964'], [2, -48, '#ffd93b'], [22, -30, '#4ecdc4'], [-6, -16, '#ff8fa3']]) {
      ctx.strokeStyle = 'rgba(255,246,236,0.8)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(bx, by + 26); ctx.quadraticCurveTo(bx + dx * 0.4, by + dy + 34, bx + dx, by + dy + 20); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(bx + dx, by + dy, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(bx + dx - 5, by + dy - 7, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // bunting between the front roofs
  ctx.strokeStyle = 'rgba(20,12,50,0.65)'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.moveTo(30, 392); ctx.quadraticCurveTo(300, 448, 576, 384); ctx.stroke();
  const bc = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2'];
  for (let i = 0; i < 13; i++) {
    const ft = (i + 0.5) / 13;
    const fx = (1 - ft) * (1 - ft) * 30 + 2 * (1 - ft) * ft * 300 + ft * ft * 576;
    const fy = (1 - ft) * (1 - ft) * 392 + 2 * (1 - ft) * ft * 448 + ft * ft * 384;
    poly(ctx, [[fx - 10, fy], [fx + 10, fy], [fx, fy + 18]], bc[i % 5]);
  }
}

/* ---------------- 10. Alpine Ski Lodge ---------------- */
function paintAlpine(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#8ec9ee'], [0.45, '#cfeafb'], [0.72, '#ffe3ec'], [1, '#ffffff']]);
  ctx.fillRect(0, 0, PW, PH);
  const sg = ctx.createRadialGradient(528, 66, 6, 528, 66, 86);
  sg.addColorStop(0, 'rgba(255,230,150,0.95)'); sg.addColorStop(1, 'rgba(255,230,150,0)');
  circ(ctx, 528, 66, 86, sg); circ(ctx, 528, 66, 31, '#ffd93b');
  const drift = (t * 5) % 700;
  cloud(ctx, ((110 + drift) % 700) - 50, 56, 0.75);
  cloud(ctx, ((400 + drift * 0.6) % 700) - 50, 96, 0.55, 'rgba(255,255,255,0.8)');
  gull(ctx, 150, 118, 0.7, '#4a6a86'); gull(ctx, 196, 92, 0.55, '#4a6a86');
  // jagged peaks with snow caps (diff: summit flag missing)
  const peak = (pts, col) => { poly(ctx, pts, col); };
  peak([[-20, 292], [92, 138], [176, 252], [238, 176], [330, 292]], '#7d9fc4');
  peak([[196, 292], [302, 84], [404, 238], [462, 160], [560, 292]], '#6488b5');
  peak([[420, 292], [516, 168], [620, 292]], '#87aacd');
  const cap = (x, y, w, h) => poly(ctx, [[x - w, y + h], [x - w * 0.45, y + h * 0.55], [x - w * 0.18, y + h * 0.8], [x + w * 0.08, y + h * 0.5], [x + w * 0.38, y + h * 0.85], [x + w, y + h], [x, y]], '#ffffff');
  cap(92, 138, 34, 44); cap(302, 84, 40, 52); cap(516, 168, 30, 40); cap(238, 176, 24, 32); cap(462, 160, 26, 34);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (const [x1, y1, x2, y2] of [[302, 136, 268, 220], [302, 136, 344, 226], [92, 182, 66, 248], [516, 208, 492, 262]]) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 + 8, (y1 + y2) / 2, x2, y2); ctx.stroke();
  }
  if (!M('peakFlag')) {
    line(ctx, 302, 84, 302, 54, '#5d4037', 3.4);
    poly(ctx, [[302, 54], [330, 62], [302, 72]], '#e63946');
    circ(ctx, 302, 52, 3.6, '#ffd93b');
  }
  // cable-car line + gondolas (diff: big cabin colour)
  ctx.strokeStyle = 'rgba(38,58,80,0.85)'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-6, 196); ctx.quadraticCurveTo(300, 128, 606, 92); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-6, 210); ctx.quadraticCurveTo(300, 144, 606, 108); ctx.stroke();
  const gondola = (x, y, col, s = 1) => {
    const sway = Math.sin(t * 1.3 + x) * 2.4;
    line(ctx, x, y - 34 * s, x + sway, y - 12 * s, '#33475b', 4 * s);
    ctx.fillStyle = col; rr(ctx, x + sway - 27 * s, y - 14 * s, 54 * s, 46 * s, 11 * s); ctx.fill();
    ctx.fillStyle = '#dff3ff'; rr(ctx, x + sway - 20 * s, y - 7 * s, 40 * s, 22 * s, 6 * s); ctx.fill();
    line(ctx, x + sway, y - 7 * s, x + sway, y + 15 * s, col, 4 * s);
    circ(ctx, x + sway - 10 * s, y + 4 * s, 5 * s, '#f2c49b'); circ(ctx, x + sway + 11 * s, y + 4 * s, 5 * s, '#c68642');
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(x + sway - 27 * s, y + 24 * s, 54 * s, 7 * s);
  };
  gondola(118, 176, '#f4b942', 0.78);
  gondola(452, 148, M('gondola') ? '#7b2ff7' : '#e63946', 1.08);
  // pine forest band
  const rng = mulberry32(1212);
  for (let i = 0; i < 26; i++) {
    const px = 8 + i * 24 + rng() * 10, py = 306 + rng() * 26, ps = 0.72 + rng() * 0.55;
    pine(ctx, px, py, ps, i % 2 ? '#1c6650' : '#256f57', '#2f8a68');
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    poly(ctx, [[px - 9 * ps, py - 62 * ps], [px + 9 * ps, py - 62 * ps], [px, py - 82 * ps]], 'rgba(255,255,255,0.9)');
  }
  // snowy ground + ski slope sweeping down right
  ctx.fillStyle = grad(ctx, 0, 308, 0, PH, [[0, '#ffffff'], [1, '#dceefb']]);
  ctx.fillRect(0, 308, PW, PH - 308);
  poly(ctx, [[318, 318], [600, 330], [600, 500], [392, 500], [330, 402]], '#eef7ff');
  ctx.strokeStyle = 'rgba(140,190,230,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(360 + i * 44, 330);
    ctx.bezierCurveTo(392 + i * 40, 388, 420 + i * 36, 430, 452 + i * 30, 498); ctx.stroke();
  }
  // lodge (diffs: sign number, curtain pattern, chimney smoke)
  const lx = 66, ly = 300;
  ctx.fillStyle = 'rgba(120,160,200,0.35)'; ctx.beginPath(); ctx.ellipse(176, 452, 138, 18, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(lx, ly + 44, 220, 104);
  ctx.strokeStyle = 'rgba(70,42,18,0.55)'; ctx.lineWidth = 2.4;
  for (let y = ly + 58; y < ly + 146; y += 15) line(ctx, lx, y, lx + 220, y, 'rgba(70,42,18,0.45)', 2.4);
  poly(ctx, [[lx - 18, ly + 52], [lx + 238, ly + 52], [lx + 178, ly - 14], [lx + 42, ly - 14]], '#6d4525');
  poly(ctx, [[lx - 18, ly + 52], [lx + 238, ly + 52], [lx + 196, ly + 14], [lx + 24, ly + 14]], '#ffffff');
  ctx.fillStyle = '#7a4a3a'; ctx.fillRect(lx + 148, ly - 30, 30, 44);
  ctx.fillStyle = '#5e3428'; ctx.fillRect(lx + 143, ly - 38, 40, 10);
  const smokeRings = M('smoke') ? 1 : 4;
  for (let i = 0; i < smokeRings; i++) circ(ctx, lx + 163 + Math.sin(t * 1.6 + i * 1.8) * 6 + i * 7, ly - 52 - i * 19 - ((t * 11) % 19), 7.5 + i * 3.6, `rgba(255,255,255,${0.85 - i * 0.16})`);
  signBoard(ctx, 168, 322, 142, 36, '#14666b', M('sign') ? 'LODGE · 15' : 'LODGE · 12', 21);
  // windows with curtains (left window is the pattern diff)
  const lodgeWin = (x, y, patterned) => {
    ctx.fillStyle = '#ffd66e'; rr(ctx, x, y, 52, 56, 6); ctx.fill();
    ctx.save(); rr(ctx, x, y, 52, 56, 6); ctx.clip();
    if (patterned && M('curtain')) {
      ctx.fillStyle = '#e63946';
      for (const [dx, dy] of [[10, 12], [26, 8], [42, 14], [14, 32], [34, 30], [24, 47], [44, 46]]) circ(ctx, x + dx, y + dy, 5.5, '#e63946');
    } else if (patterned) {
      ctx.fillStyle = '#e63946'; ctx.fillRect(x, y, 13, 56); ctx.fillRect(x + 39, y, 13, 56);
      ctx.fillStyle = '#fff6ec'; ctx.fillRect(x + 4, y, 4, 56); ctx.fillRect(x + 44, y, 4, 56);
    } else {
      ctx.fillStyle = '#2a9d8f'; ctx.fillRect(x, y, 12, 56); ctx.fillRect(x + 40, y, 12, 56);
    }
    ctx.restore();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4; rr(ctx, x, y, 52, 56, 6); ctx.stroke();
    line(ctx, x + 26, y, x + 26, y + 56, '#5d4037', 3);
    ctx.fillStyle = '#ffffff'; rr(ctx, x - 4, y - 7, 60, 9, 4); ctx.fill();
  };
  lodgeWin(92, 352, true); lodgeWin(206, 352, false);
  // door + wreath + skis leaning
  ctx.fillStyle = '#5d4037'; rr(ctx, 152, 368, 42, 80, 8); ctx.fill();
  ctx.strokeStyle = '#2e7d4f'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(173, 392, 13, 0, Math.PI * 2); ctx.stroke();
  circ(ctx, 173, 379, 4.4, '#e63946'); circ(ctx, 162, 400, 3.6, '#ffd93b'); circ(ctx, 184, 400, 3.6, '#ffd93b');
  circ(ctx, 186, 412, 3.6, '#ffd93b');
  for (const [sx, col] of [[238, '#e63946'], [250, '#12a5a5']]) {
    line(ctx, sx, 448, sx + 14, 372, col, 6);
    line(ctx, sx + 14, 372, sx + 22, 362, col, 5);
  }
  // snowboard (diff: moved across the lodge front)
  const board = (x, y) => {
    ctx.save(); ctx.translate(x, y); ctx.rotate(0.24);
    ctx.fillStyle = '#ff9f1c'; rr(ctx, -11, -46, 22, 92, 11); ctx.fill();
    ctx.fillStyle = '#7b2ff7'; rr(ctx, -11, -18, 22, 15, 4); ctx.fill(); rr(ctx, -11, 14, 22, 15, 4); ctx.fill();
    circ(ctx, 0, -34, 5.5, '#ffffff');
    ctx.restore();
  };
  if (M('snowboard')) board(58, 432); else board(294, 432);
  // path lamps down the slope (diff: one goes dark)
  lamp(ctx, 340, 392, 62, !M('lamp'));
  lamp(ctx, 566, 372, 58, true);
  // skiers (diff: centre skier's hat colour)
  const skier = (x, y, suit, hat, s = 1) => {
    ctx.strokeStyle = 'rgba(150,200,240,0.9)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x - 26 * s, y + 16 * s, 15 * s, Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    line(ctx, x - 30 * s, y + 20 * s, x + 34 * s, y + 26 * s, '#e63946', 4.4 * s);
    line(ctx, x - 26 * s, y + 27 * s, x + 38 * s, y + 33 * s, '#14666b', 4.4 * s);
    line(ctx, x, y - 6 * s, x - 14 * s, y + 18 * s, '#264653', 7.5 * s);
    line(ctx, x + 4 * s, y - 6 * s, x + 16 * s, y + 20 * s, '#264653', 7.5 * s);
    ctx.fillStyle = suit; rr(ctx, x - 13 * s, y - 42 * s, 27 * s, 40 * s, 10 * s); ctx.fill();
    line(ctx, x - 10 * s, y - 32 * s, x - 30 * s, y - 8 * s, suit, 7 * s);
    line(ctx, x + 12 * s, y - 32 * s, x + 30 * s, y - 14 * s, suit, 7 * s);
    line(ctx, x - 30 * s, y - 8 * s, x - 36 * s, y + 20 * s, '#5d4037', 3 * s);
    line(ctx, x + 30 * s, y - 14 * s, x + 38 * s, y + 16 * s, '#5d4037', 3 * s);
    circ(ctx, x, y - 54 * s, 11.5 * s, '#f2c49b');
    ctx.fillStyle = hat; ctx.beginPath(); ctx.arc(x, y - 57 * s, 12 * s, Math.PI, 0); ctx.fill();
    ctx.fillRect(x - 13 * s, y - 59 * s, 26 * s, 6 * s);
    circ(ctx, x, y - 70 * s, 5 * s, '#ffffff');
    ctx.fillStyle = '#264653'; rr(ctx, x - 10 * s, y - 56 * s, 20 * s, 7 * s, 3.5 * s); ctx.fill();
  };
  skier(468, 404, '#12a5a5', M('skierHat') ? '#ffd93b' : '#e63946', 1);
  skier(392, 452, '#ff8fa3', '#7b2ff7', 0.82);
  skier(548, 330, '#f4b942', '#14666b', 0.62);
  // snowballs, sled, woodpile, fence
  for (const [x, y, r] of [[120, 470, 15], [146, 478, 11], [104, 482, 9]]) { circ(ctx, x, y, r, '#ffffff'); ctx.strokeStyle = 'rgba(140,190,230,0.8)'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 4;
  for (let x = 316; x < 430; x += 28) { line(ctx, x, 470, x, 438, '#8d5a2b', 5); }
  line(ctx, 310, 452, 436, 452, '#8d5a2b', 4); line(ctx, 310, 466, 436, 466, '#8d5a2b', 4);
  for (let i = 0; i < 6; i++) { circ(ctx, 196 + (i % 3) * 24, 472 - Math.floor(i / 3) * 20, 11, '#c98f5f'); circ(ctx, 196 + (i % 3) * 24, 472 - Math.floor(i / 3) * 20, 5.5, '#e9c893'); }
  // extra fox in the snow (diff)
  if (M('fox')) {
    const fx = 526, fy = 456;
    ctx.fillStyle = '#f28c38';
    ctx.beginPath(); ctx.ellipse(fx, fy, 26, 15, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, fx + 26, fy - 12, 13, '#f28c38');
    poly(ctx, [[fx + 16, fy - 20], [fx + 20, fy - 34], [fx + 27, fy - 21]], '#f28c38');
    poly(ctx, [[fx + 29, fy - 21], [fx + 36, fy - 33], [fx + 38, fy - 18]], '#f28c38');
    poly(ctx, [[fx + 34, fy - 8], [fx + 48, fy - 3], [fx + 34, fy + 3]], '#fff6ec');
    circ(ctx, fx + 30, fy - 14, 2.4, '#263238'); circ(ctx, fx + 47, fy - 3, 2.6, '#263238');
    ctx.strokeStyle = '#f28c38'; ctx.lineWidth = 13; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx - 22, fy - 4); ctx.quadraticCurveTo(fx - 48, fy - 18, fx - 52, fy + 4); ctx.stroke();
    circ(ctx, fx - 52, fy + 5, 8, '#fff6ec');
    for (const dx of [-14, 12]) line(ctx, fx + dx, fy + 10, fx + dx, fy + 24, '#263238', 6);
  }
  // falling snow, identical in both panels
  const srng = mulberry32(777);
  for (let i = 0; i < 70; i++) {
    const sx = (srng() * PW + t * (9 + srng() * 14)) % PW;
    const sy = (srng() * PH + t * (26 + srng() * 30)) % PH;
    circ(ctx, sx, sy, 1.6 + srng() * 2.4, 'rgba(255,255,255,0.92)');
  }
}

/* ---------------- 11. Desert Oasis ---------------- */
function paintOasis(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#3a2a72'], [0.34, '#b84a7a'], [0.58, '#ff8c5a'], [0.78, '#ffc46b'], [1, '#ffe3a3']]);
  ctx.fillRect(0, 0, PW, PH);
  const rng = mulberry32(3131);
  for (let i = 0; i < 46; i++) { const sx = rng() * PW, sy = rng() * 120; circ(ctx, sx, sy, rng() * 1.6 + 0.6, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i * 2.4))})`); }
  // huge setting sun with banding
  const sg = ctx.createRadialGradient(300, 238, 10, 300, 238, 190);
  sg.addColorStop(0, 'rgba(255,214,110,0.9)'); sg.addColorStop(1, 'rgba(255,160,90,0)');
  circ(ctx, 300, 238, 190, sg);
  circ(ctx, 300, 238, 86, '#ffd66e');
  ctx.save(); ctx.beginPath(); ctx.arc(300, 238, 86, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = '#ff9f5a'; ctx.fillRect(214, 262, 172, 13); ctx.fillRect(214, 288, 172, 17);
  ctx.fillStyle = '#ff7b54'; ctx.fillRect(214, 312, 172, 14);
  ctx.restore();
  // birds (diff: one bird missing)
  gull(ctx, 96, 92, 0.85, '#2c2160'); gull(ctx, 150, 66, 0.65, '#2c2160');
  if (!M('bird')) gull(ctx, 430, 110, 1.0, '#2c2160');
  gull(ctx, 492, 74, 0.7, '#2c2160'); gull(ctx, 540, 128, 0.55, '#2c2160');
  // dune layers
  const dune = (y, col, amp, ph) => {
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(0, PH);
    for (let x = 0; x <= PW; x += 20) ctx.lineTo(x, y + Math.sin(x / 118 + ph) * amp);
    ctx.lineTo(PW, PH); ctx.closePath(); ctx.fill();
  };
  dune(286, '#e8905a', 20, 0.6);
  dune(330, '#f2a65a', 24, 2.4);
  ctx.strokeStyle = 'rgba(255,240,210,0.75)'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); for (let x = 0; x <= PW; x += 20) { const y = 330 + Math.sin(x / 118 + 2.4) * 24; if (x === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); } ctx.stroke();
  dune(408, '#f7bc72', 18, 4.4);
  // distant caravan silhouettes on the far dune
  const miniCamel = (x, y, s) => {
    ctx.fillStyle = 'rgba(90,45,60,0.75)';
    ctx.beginPath(); ctx.ellipse(x, y, 17 * s, 9 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(x - 4 * s, y - 9 * s, 8 * s, 6 * s, 0, 0, Math.PI * 2); ctx.fill();
    line(ctx, x + 14 * s, y - 4 * s, x + 22 * s, y - 17 * s, 'rgba(90,45,60,0.75)', 5.5 * s);
    for (const dx of [-11, 10]) line(ctx, x + dx * s, y + 6 * s, x + dx * s, y + 19 * s, 'rgba(90,45,60,0.75)', 4 * s);
  };
  miniCamel(96, 302, 0.8); miniCamel(150, 312, 0.65); miniCamel(196, 304, 0.72);
  // palms (diff: date cluster missing on the tall palm)
  const palm = (x, y, h, lean, dates) => {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 11; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + lean * 0.4, y - h * 0.6, x + lean, y - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(70,42,18,0.5)'; ctx.lineWidth = 2.6;
    for (let i = 1; i < 6; i++) { const fy = y - h * i / 6, fx = x + lean * (i / 6) * (i / 6); line(ctx, fx - 6, fy, fx + 6, fy - 4, 'rgba(70,42,18,0.5)', 2.6); }
    const tx = x + lean, ty = y - h;
    for (let i = 0; i < 8; i++) {
      const a = Math.PI * (0.06 + i * 0.125) + Math.sin(t * 1.2 + i) * 0.03;
      const ex = tx + Math.cos(a) * 74, ey = ty - Math.sin(a) * 44 + 30;
      ctx.strokeStyle = i % 2 ? '#1f9d63' : '#27b573'; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.moveTo(tx, ty); ctx.quadraticCurveTo(tx + Math.cos(a) * 46, ty - Math.sin(a) * 46 - 8, ex, ey); ctx.stroke();
    }
    circ(ctx, tx - 7, ty + 8, 7, '#6d4c2f'); circ(ctx, tx + 8, ty + 9, 6.4, '#6d4c2f');
    if (dates) for (let i = 0; i < 9; i++) circ(ctx, tx + 16 + (i % 3) * 9, ty + 16 + Math.floor(i / 3) * 10, 5, '#ff7b54');
  };
  palm(128, 402, 196, 26, !M('dates'));
  palm(66, 420, 138, -18, true);
  palm(548, 398, 160, -30, true);
  // oasis pond with shimmer + reeds
  ctx.fillStyle = 'rgba(160,90,40,0.35)'; ctx.beginPath(); ctx.ellipse(196, 466, 168, 34, 0, 0, Math.PI * 2); ctx.fill();
  const pond = ctx.createRadialGradient(196, 458, 12, 196, 458, 160);
  pond.addColorStop(0, '#7fe7dc'); pond.addColorStop(0.6, '#2ec4b6'); pond.addColorStop(1, '#1593a8');
  ctx.fillStyle = pond; ctx.beginPath(); ctx.ellipse(196, 460, 158, 33, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,214,110,0.55)';
  for (let i = 0; i < 7; i++) { rr(ctx, 150 + Math.sin(t * 2 + i * 1.6) * 10, 442 + i * 6, 66 - i * 6, 4, 2); ctx.fill(); }
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.ellipse(110 + i * 62, 466 + (i % 2) * 9, 20 + Math.sin(t * 2.2 + i * 2) * 4, 5.5, 0, 0, Math.PI * 2); ctx.stroke(); }
  for (const rx of [52, 66, 330, 346]) {
    for (let i = 0; i < 4; i++) line(ctx, rx + i * 5, 468, rx + i * 5 + Math.sin(t * 1.8 + i + rx) * 4, 428 - i * 5, '#1f9d63', 3.4);
    circ(ctx, rx + 8, 424, 4.4, '#8a5a33');
  }
  // extra flamingo in the shallows (diff)
  if (M('flamingo')) {
    const fx = 208, fy = 446;
    line(ctx, fx, fy + 8, fx - 3, fy + 30, '#e85d75', 3.6);
    line(ctx, fx + 7, fy + 8, fx + 15, fy + 20, '#e85d75', 3.6);
    line(ctx, fx + 15, fy + 20, fx + 10, fy + 30, '#e85d75', 3.6);
    ctx.fillStyle = '#ff8fa3'; ctx.beginPath(); ctx.ellipse(fx, fy, 27, 16, -0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ff70a6'; ctx.beginPath(); ctx.ellipse(fx - 4, fy - 2, 18, 10, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#ff8fa3'; ctx.lineWidth = 8; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx + 20, fy - 6); ctx.quadraticCurveTo(fx + 38, fy - 22, fx + 34, fy - 38); ctx.stroke();
    circ(ctx, fx + 34, fy - 40, 8, '#ff8fa3');
    poly(ctx, [[fx + 40, fy - 42], [fx + 54, fy - 36], [fx + 40, fy - 33]], '#fff6ec');
    circ(ctx, fx + 36, fy - 42, 2, '#263238');
  }
  // sign post (diff: number)
  line(ctx, 96, 438, 96, 376, '#6d4c2f', 7);
  signBoard(ctx, 96, 394, 118, 34, '#7a2e4a', M('sign') ? 'OASIS · 6' : 'OASIS · 4', 19);
  // cactus (diff: flower colour)
  const cactus = (x, y, s, flower) => {
    ctx.fillStyle = '#1f9d63';
    rr(ctx, x - 13 * s, y - 86 * s, 26 * s, 88 * s, 13 * s); ctx.fill();
    rr(ctx, x - 38 * s, y - 62 * s, 15 * s, 40 * s, 7 * s); ctx.fill();
    ctx.fillRect(x - 38 * s, y - 34 * s, 27 * s, 13 * s);
    rr(ctx, x + 24 * s, y - 74 * s, 15 * s, 46 * s, 7 * s); ctx.fill();
    ctx.fillRect(x + 10 * s, y - 40 * s, 28 * s, 13 * s);
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2.2;
    for (let i = -1; i <= 1; i++) line(ctx, x + i * 8 * s, y - 80 * s, x + i * 8 * s, y - 6 * s, 'rgba(255,255,255,0.45)', 2.2);
    for (let p = 0; p < 6; p++) { const a = p / 6 * Math.PI * 2; circ(ctx, x + Math.cos(a) * 8 * s, y - 92 * s + Math.sin(a) * 8 * s, 6 * s, flower); }
    circ(ctx, x, y - 92 * s, 5 * s, '#ffd93b');
  };
  cactus(52, 386, 0.92, M('cactusFlower') ? '#ffd93b' : '#ff70a6');
  cactus(578, 452, 0.66, '#ff8fa3');
  // hero camel (diff: saddle blanket colour)
  const cx = 302, cy = 392;
  ctx.fillStyle = 'rgba(160,90,40,0.35)'; ctx.beginPath(); ctx.ellipse(cx + 6, cy + 62, 86, 14, 0, 0, Math.PI * 2); ctx.fill();
  for (const [dx, bend] of [[-42, -6], [-24, 8], [34, 6], [50, -8]]) {
    line(ctx, cx + dx, cy + 16, cx + dx + bend, cy + 38, '#c98a4b', 11);
    line(ctx, cx + dx + bend, cy + 38, cx + dx + bend * 0.4, cy + 60, '#c98a4b', 9);
    ctx.fillStyle = '#8a5a33'; ctx.beginPath(); ctx.ellipse(cx + dx + bend * 0.4 + 4, cy + 62, 9, 4.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#dda15e'; ctx.beginPath(); ctx.ellipse(cx, cy, 66, 34, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx - 24, cy - 30, 24, 20, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.ellipse(cx + 26, cy - 32, 25, 21, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#dda15e'; ctx.lineWidth = 21; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx + 56, cy - 12); ctx.quadraticCurveTo(cx + 84, cy - 44, cx + 80, cy - 78); ctx.stroke();
  ctx.fillStyle = '#dda15e'; ctx.beginPath(); ctx.ellipse(cx + 88, cy - 84, 20, 12, 0.25, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[cx + 74, cy - 94], [cx + 78, cy - 108], [cx + 86, cy - 95]], '#c98a4b');
  circ(ctx, cx + 90, cy - 88, 3, '#263238');
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(cx + 100, cy - 78, 7, 0.3, 2.2); ctx.stroke();
  line(ctx, cx + 80, cy - 70, cx + 34, cy - 34, '#e63946', 3.4);
  for (let i = 0; i < 4; i++) circ(ctx, cx + 72 - i * 11, cy - 63 + i * 8, 3.6, '#ffd93b');
  ctx.strokeStyle = '#c98a4b'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(cx - 64, cy - 8); ctx.quadraticCurveTo(cx - 82, cy + 14, cx - 76, cy + 34); ctx.stroke();
  circ(ctx, cx - 76, cy + 38, 6, '#8a5a33');
  // saddle blanket between the humps
  const blanket = M('saddle') ? '#12a5a5' : '#e63946';
  poly(ctx, [[cx - 34, cy - 38], [cx + 38, cy - 38], [cx + 30, cy + 8], [cx - 26, cy + 8]], blanket);
  ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 3.4; ctx.stroke();
  for (let i = 0; i < 4; i++) poly(ctx, [[cx - 24 + i * 17, cy - 26], [cx - 15 + i * 17, cy - 14], [cx - 24 + i * 17, cy - 2], [cx - 33 + i * 17, cy - 14]], '#ffd93b');
  for (let i = 0; i < 6; i++) line(ctx, cx - 24 + i * 12, cy + 8, cx - 24 + i * 12, cy + 19, '#ffd93b', 3);
  ctx.fillStyle = '#7a2e4a'; rr(ctx, cx - 16, cy - 52, 34, 17, 6); ctx.fill();
  // striped tent (diff: pattern stripes -> dots)
  const tx = 472, ty = 430;
  ctx.fillStyle = 'rgba(160,90,40,0.35)'; ctx.beginPath(); ctx.ellipse(tx, ty + 8, 104, 15, 0, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[tx - 96, ty], [tx + 96, ty], [tx, ty - 128]], '#fff1d6');
  ctx.save(); poly(ctx, [[tx - 96, ty], [tx + 96, ty], [tx, ty - 128]], null); ctx.clip();
  if (M('tent')) {
    for (const [dx, dy] of [[-58, -34], [-24, -52], [14, -44], [52, -30], [-38, -78], [2, -86], [38, -72], [-8, -112], [-70, -14], [70, -12], [0, -22]]) circ(ctx, tx + dx, ty + dy, 11, '#c1443c');
  } else {
    ctx.fillStyle = '#c1443c';
    for (let i = -3; i <= 3; i++) poly(ctx, [[tx + i * 30 - 9, ty], [tx + i * 30 + 9, ty], [tx + i * 7, ty - 128]], '#c1443c');
  }
  ctx.restore();
  poly(ctx, [[tx - 96, ty], [tx + 96, ty], [tx, ty - 128]], null);
  ctx.strokeStyle = 'rgba(122,46,74,0.65)'; ctx.lineWidth = 3.4; ctx.stroke();
  poly(ctx, [[tx - 27, ty], [tx + 27, ty], [tx, ty - 74]], '#5e2438');
  poly(ctx, [[tx - 27, ty], [tx - 4, ty], [tx, ty - 74]], '#8a3a56');
  line(ctx, tx, ty - 128, tx, ty - 152, '#6d4c2f', 4);
  poly(ctx, [[tx, ty - 152], [tx + 30, ty - 144], [tx, ty - 134]], '#ffd93b');
  for (const dx of [-96, 96]) line(ctx, tx + dx, ty, tx + dx * 1.22, ty + 18, 'rgba(90,55,25,0.8)', 3);
  // lanterns on a rope from palm to tent
  ctx.strokeStyle = 'rgba(60,30,50,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(386, 318); ctx.quadraticCurveTo(470, 352, 556, 312); ctx.stroke();
  const lcols = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#ff9f1c'];
  for (let i = 0; i < 5; i++) {
    const ft = (i + 0.5) / 5;
    const px = (1 - ft) * (1 - ft) * 386 + 2 * (1 - ft) * ft * 470 + ft * ft * 556;
    const py = (1 - ft) * (1 - ft) * 318 + 2 * (1 - ft) * ft * 352 + ft * ft * 312;
    const sway = Math.sin(t * 1.7 + i * 1.5) * 3;
    circ(ctx, px + sway, py + 18, 19, 'rgba(255,205,110,0.42)');
    ctx.fillStyle = lcols[i]; ctx.beginPath(); ctx.ellipse(px + sway, py + 18, 10, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5d4037'; ctx.fillRect(px + sway - 5, py + 3, 10, 4);
  }
  // woven rug in the foreground (diff: pattern)
  ctx.save(); ctx.translate(345, 474); ctx.transform(1, 0, -0.18, 0.42, 0, 0);
  ctx.fillStyle = '#7a2e4a'; rr(ctx, -72, -42, 144, 84, 8); ctx.fill();
  ctx.save(); rr(ctx, -72, -42, 144, 84, 8); ctx.clip();
  if (M('rug')) {
    for (const [dx, dy] of [[-46, -20], [-14, -24], [20, -18], [50, -22], [-30, 8], [4, 4], [38, 10], [-52, 26], [56, 28]]) circ(ctx, dx, dy, 10, '#ffd93b');
  } else {
    ctx.fillStyle = '#ffd93b';
    for (let i = -2; i <= 2; i++) poly(ctx, [[i * 30, -30], [i * 30 + 15, 0], [i * 30, 30], [i * 30 - 15, 0]], '#ffd93b');
    ctx.fillStyle = '#2ec4b6'; ctx.fillRect(-72, -42, 144, 9); ctx.fillRect(-72, 33, 144, 9);
  }
  ctx.restore();
  ctx.strokeStyle = '#ffd93b'; ctx.lineWidth = 4; rr(ctx, -72, -42, 144, 84, 8); ctx.stroke();
  ctx.restore();
  // clay jars (diff: the tall jar moved)
  const jar = (x, y, s, col) => {
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.ellipse(x, y, 15 * s, 19 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(x - 6 * s, y - 28 * s, 12 * s, 12 * s);
    ctx.fillStyle = '#fff1d6'; ctx.fillRect(x - 15 * s, y - 4 * s, 30 * s, 5 * s);
    circ(ctx, x, y + 8 * s, 4 * s, '#ffd93b');
  };
  jar(500, 466, 0.8, '#b85c38'); jar(548, 472, 0.62, '#8a5a33');
  if (M('jar')) jar(392, 458, 1.05, '#14666b'); else jar(525, 452, 1.05, '#14666b');
  // rocks, grass tufts, footprints
  for (const [x, y, s] of [[150, 428, 1], [424, 452, 0.8], [586, 404, 0.9]]) {
    poly(ctx, [[x - 22 * s, y], [x - 10 * s, y - 16 * s], [x + 12 * s, y - 19 * s], [x + 24 * s, y]], '#b08968');
    poly(ctx, [[x - 10 * s, y - 16 * s], [x + 12 * s, y - 19 * s], [x + 4 * s, y - 4 * s]], '#c9a87c');
  }
  for (const gx of [84, 262, 408, 566]) for (let i = 0; i < 5; i++) line(ctx, gx + i * 6, 492, gx + i * 6 + Math.sin(t * 2 + i + gx) * 3, 470 - (i % 3) * 5, '#7fb069', 3);
  ctx.fillStyle = 'rgba(160,90,40,0.5)';
  for (let i = 0; i < 6; i++) { ctx.beginPath(); ctx.ellipse(238 + i * 26, 486 - (i % 2) * 8, 8, 4.4, 0.4, 0, Math.PI * 2); ctx.fill(); }
}

/* ---------------- 12. Harvest Fairground ---------------- */
function paintFair(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#173a5e'], [0.42, '#2a6f8e'], [0.72, '#e8836b'], [1, '#ffc46b']]);
  ctx.fillRect(0, 0, PW, PH);
  const rng = mulberry32(60606);
  for (let i = 0; i < 60; i++) { const sx = rng() * PW, sy = rng() * 170; circ(ctx, sx, sy, rng() * 1.6 + 0.6, `rgba(255,255,255,${0.3 + 0.5 * Math.abs(Math.sin(t * 2 + i * 2.1))})`); }
  circ(ctx, 552, 58, 24, '#ffeec2');
  circ(ctx, 563, 51, 20, '#1d4266');
  cloud(ctx, 96, 62, 0.62, 'rgba(255,220,200,0.85)');
  cloud(ctx, 438, 44, 0.5, 'rgba(255,220,200,0.7)');
  // distant hills + tree line
  poly(ctx, [[0, 318], [110, 258], [240, 300], [380, 262], [520, 302], [600, 278], [600, 340], [0, 340]], '#2e6b57');
  for (let i = 0; i < 15; i++) pine(ctx, 14 + i * 42, 336, 0.62 + (i % 3) * 0.14, '#1c5546', '#26735c');
  // ferris wheel (diff: top cabin colour)
  const wx = 208, wy = 212, wr = 132;
  line(ctx, wx - 74, 448, wx, wy, '#264653', 11);
  line(ctx, wx + 74, 448, wx, wy, '#264653', 11);
  line(ctx, wx - 52, 372, wx + 52, 372, '#264653', 7);
  ctx.strokeStyle = '#ffd66e'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.arc(wx, wy, wr, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,246,236,0.85)'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(wx, wy, wr - 26, 0, Math.PI * 2); ctx.stroke();
  const cabinCols = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2', '#ff9f1c', '#b388ff', '#4ea8de'];
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 - Math.PI / 2;
    const px = wx + Math.cos(a) * wr, py = wy + Math.sin(a) * wr;
    line(ctx, wx, wy, px, py, 'rgba(255,246,236,0.75)', 3.4);
    const col = i === 0 && M('cabin') ? '#12a5a5' : cabinCols[i];
    line(ctx, px, py, px, py + 12, '#264653', 4);
    ctx.fillStyle = col; rr(ctx, px - 24, py + 10, 48, 38, 10); ctx.fill();
    ctx.fillStyle = '#dff3ff'; rr(ctx, px - 17, py + 16, 34, 18, 5); ctx.fill();
    circ(ctx, px - 8, py + 25, 4.6, '#f2c49b'); circ(ctx, px + 9, py + 25, 4.6, '#c68642');
    ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillRect(px - 24, py + 42, 48, 6);
  }
  for (let i = 0; i < 32; i++) {
    const a = i / 32 * Math.PI * 2;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 3 + i * 1.7));
    circ(ctx, wx + Math.cos(a) * wr, wy + Math.sin(a) * wr, 4.6, `rgba(255,214,110,${tw})`);
  }
  circ(ctx, wx, wy, 24, '#e63946');
  circ(ctx, wx, wy, 15, '#ffd93b');
  text(ctx, '★', wx, wy + 1, 19, '#c1443c', 'center', 900, SANS);
  // string lights across the top (diff: one big bulb missing)
  ctx.strokeStyle = 'rgba(20,30,50,0.85)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(318, 84); ctx.quadraticCurveTo(458, 150, 600, 78); ctx.stroke();
  const bulbCols = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2', '#ff9f1c'];
  for (let i = 0; i < 9; i++) {
    if (i === 4 && M('bulb')) continue;
    const ft = (i + 0.5) / 9;
    const px = (1 - ft) * (1 - ft) * 318 + 2 * (1 - ft) * ft * 458 + ft * ft * 600;
    const py = (1 - ft) * (1 - ft) * 84 + 2 * (1 - ft) * ft * 150 + ft * ft * 78;
    const sway = Math.sin(t * 1.8 + i * 1.4) * 2.6;
    line(ctx, px, py, px + sway, py + 11, 'rgba(20,30,50,0.85)', 2.2);
    circ(ctx, px + sway, py + 21, 17, 'rgba(255,214,110,0.4)');
    circ(ctx, px + sway, py + 21, i === 4 ? 11 : 8.6, bulbCols[i % 6]);
    circ(ctx, px + sway - 3, py + 17, 2.8, 'rgba(255,255,255,0.85)');
  }
  // extra balloon bunch over the stalls (diff)
  if (M('balloons')) {
    const bx = 548, by = 196 + Math.sin(t * 1.7) * 4;
    for (const [dx, dy, col] of [[-24, -30, '#ff5964'], [0, -46, '#ffd93b'], [24, -28, '#4ecdc4'], [-10, -12, '#b388ff'], [14, -8, '#ff8fa3']]) {
      ctx.strokeStyle = 'rgba(255,246,236,0.85)'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(bx, by + 30); ctx.quadraticCurveTo(bx + dx * 0.4, by + dy + 36, bx + dx, by + dy + 21); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(bx + dx, by + dy, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.ellipse(bx + dx - 5, by + dy - 7, 5, 8, -0.4, 0, Math.PI * 2); ctx.fill();
    }
  }
  // fairground ground
  ctx.fillStyle = grad(ctx, 0, 336, 0, PH, [[0, '#7fb069'], [1, '#4e8a52']]);
  ctx.fillRect(0, 336, PW, PH - 336);
  ctx.fillStyle = '#e9d8a6';
  poly(ctx, [[196, 500], [318, 500], [292, 392], [238, 392]], '#e9d8a6');
  const grng = mulberry32(4242);
  ctx.strokeStyle = 'rgba(46,125,79,0.8)'; ctx.lineWidth = 2.6;
  for (let i = 0; i < 42; i++) { const gx = grng() * PW, gy = 356 + grng() * 138; line(ctx, gx, gy, gx + 3, gy - 10, 'rgba(46,125,79,0.8)', 2.6); }
  flowers(ctx, 52, 484, 7, ['#ff5964', '#ffd93b', '#ff8fa3'], mulberry32(99), 74);
  flowers(ctx, 560, 486, 6, ['#ffd93b', '#ff8fa3', '#b388ff'], mulberry32(55), 66);
  // ticket booth with pennant flag
  const bx2 = 56, by2 = 366;
  ctx.fillStyle = '#fff1d6'; rr(ctx, bx2, by2, 96, 96, 8); ctx.fill();
  ctx.strokeStyle = '#c1443c'; ctx.lineWidth = 4; rr(ctx, bx2, by2, 96, 96, 8); ctx.stroke();
  for (let i = 0; i < 5; i++) poly(ctx, [[bx2 - 6 + i * 22, by2], [bx2 + 16 + i * 22, by2], [bx2 + 10 + i * 22, by2 - 26], [bx2 + i * 22, by2 - 26]], i % 2 ? '#fff6ec' : '#e63946');
  ctx.fillStyle = '#33566e'; rr(ctx, bx2 + 16, by2 + 22, 64, 42, 6); ctx.fill();
  circ(ctx, bx2 + 48, by2 + 40, 11, '#f2c49b');
  ctx.fillStyle = '#14666b'; rr(ctx, bx2 + 34, by2 + 50, 28, 16, 6); ctx.fill();
  signBoard(ctx, bx2 + 48, by2 + 82, 88, 26, '#14666b', 'TICKETS', 15);
  {
    line(ctx, bx2 + 48, by2 - 26, bx2 + 48, by2 - 58, '#5d4037', 3.4);
    const wave = Math.sin(t * 4) * 3;
    poly(ctx, [[bx2 + 48, by2 - 58], [bx2 + 82, by2 - 50 + wave], [bx2 + 48, by2 - 40]], '#ffd93b');
  }
  // game stall right (diffs: sign number, awning pattern)
  const sx = 384, sy = 330;
  ctx.fillStyle = 'rgba(30,60,40,0.3)'; ctx.beginPath(); ctx.ellipse(482, 478, 118, 15, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#8a5a33'; ctx.fillRect(sx, sy + 44, 196, 100);
  ctx.strokeStyle = 'rgba(70,42,18,0.55)'; ctx.lineWidth = 2.4;
  for (let y = sy + 60; y < sy + 142; y += 16) line(ctx, sx, y, sx + 196, y, 'rgba(70,42,18,0.45)', 2.4);
  ctx.fillStyle = '#5e2438'; ctx.fillRect(sx + 14, sy + 58, 168, 52);
  // prize shelves: plush bears + ducks
  for (let i = 0; i < 4; i++) {
    const px = sx + 38 + i * 42, py = sy + 86;
    circ(ctx, px - 9, py - 16, 6, i % 2 ? '#ff8fa3' : '#c98f5f');
    circ(ctx, px + 9, py - 16, 6, i % 2 ? '#ff8fa3' : '#c98f5f');
    circ(ctx, px, py - 8, 12, i % 2 ? '#ffb3c1' : '#dda15e');
    ctx.beginPath(); ctx.ellipse(px, py + 12, 13, 11, 0, 0, Math.PI * 2); ctx.fillStyle = i % 2 ? '#ff8fa3' : '#c98f5f'; ctx.fill();
    circ(ctx, px - 4, py - 10, 1.9, '#263238'); circ(ctx, px + 4, py - 10, 1.9, '#263238');
    circ(ctx, px, py - 3, 3.4, '#fff6ec');
  }
  line(ctx, sx + 12, sy + 104, sx + 184, sy + 104, '#ffd93b', 4);
  // bottles to knock down on the counter
  for (let i = 0; i < 5; i++) {
    const px = sx + 30 + i * 36;
    ctx.fillStyle = ['#2ec4b6', '#ff5964', '#ffd93b', '#4ea8de', '#95d5b2'][i];
    rr(ctx, px - 8, sy + 118, 16, 26, 5); ctx.fill();
    ctx.fillRect(px - 3.4, sy + 108, 6.8, 12);
    circ(ctx, px, sy + 131, 3.4, '#fff6ec');
  }
  // awning (pattern diff)
  ctx.save();
  poly(ctx, [[sx - 12, sy + 46], [sx + 208, sy + 46], [sx + 186, sy + 2], [sx + 10, sy + 2]], '#fff6ec');
  ctx.clip();
  if (M('awning')) {
    for (const [dx, dy] of [[30, 16], [74, 12], [118, 16], [162, 12], [52, 34], [96, 32], [140, 34], [182, 30], [8, 32]]) circ(ctx, sx + dx, sy + dy, 11, '#12a5a5');
  } else {
    ctx.fillStyle = '#12a5a5';
    for (let i = 0; i < 6; i++) poly(ctx, [[sx - 12 + i * 38, sy + 46], [sx + 8 + i * 38, sy + 46], [sx + 18 + i * 34, sy + 2], [sx + 2 + i * 34, sy + 2]], '#12a5a5');
  }
  ctx.restore();
  poly(ctx, [[sx - 12, sy + 46], [sx + 208, sy + 46], [sx + 186, sy + 2], [sx + 10, sy + 2]], null);
  ctx.strokeStyle = 'rgba(20,80,80,0.6)'; ctx.lineWidth = 3; ctx.stroke();
  for (let i = 0; i < 8; i++) circ(ctx, sx + 2 + i * 27, sy + 48, 9, i % 2 ? '#fff6ec' : '#12a5a5');
  signBoard(ctx, 478, 284, 118, 36, '#c1443c', M('sign') ? 'FAIR · 9' : 'FAIR · 6', 21);
  // popcorn cart + vendor (diffs: vendor hat colour, popcorn bucket moved)
  const px2 = 286, py2 = 430;
  ctx.fillStyle = 'rgba(30,60,40,0.3)'; ctx.beginPath(); ctx.ellipse(px2 + 20, py2 + 56, 78, 12, 0, 0, Math.PI * 2); ctx.fill();
  // vendor behind the cart
  circ(ctx, 366, 392, 12, '#c68642');
  ctx.fillStyle = M('hat') ? '#2ee6a8' : '#ffd93b';
  ctx.beginPath(); ctx.ellipse(366, 382, 19, 6, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(355, 366, 22, 17);
  ctx.fillStyle = '#e63946'; rr(ctx, 351, 404, 30, 44, 9); ctx.fill();
  ctx.fillStyle = '#fff6ec'; ctx.fillRect(360, 404, 12, 44);
  line(ctx, 354, 414, 332, 432, '#c68642', 7);
  line(ctx, 378, 414, 392, 434, '#c68642', 7);
  // cart body + glass case of popcorn
  ctx.fillStyle = '#c1443c'; rr(ctx, px2 - 52, py2, 112, 46, 8); ctx.fill();
  ctx.fillStyle = 'rgba(220,245,255,0.85)'; rr(ctx, px2 - 44, py2 - 44, 74, 46, 7); ctx.fill();
  const prng = mulberry32(808);
  for (let i = 0; i < 26; i++) circ(ctx, px2 - 38 + prng() * 62, py2 - 8 - prng() * 26, 5.4 + prng() * 3, i % 3 ? '#fff6ec' : '#ffd93b');
  ctx.strokeStyle = '#7a2e2a'; ctx.lineWidth = 3.4; rr(ctx, px2 - 44, py2 - 44, 74, 46, 7); ctx.stroke();
  text(ctx, 'POPCORN', px2 + 4, py2 + 24, 16, '#fff6ec', 'center', 900, SANS);
  circ(ctx, px2 - 34, py2 + 52, 13, '#264653'); circ(ctx, px2 - 34, py2 + 52, 5.5, '#ffd93b');
  circ(ctx, px2 + 42, py2 + 52, 13, '#264653'); circ(ctx, px2 + 42, py2 + 52, 5.5, '#ffd93b');
  for (let i = 0; i < 5; i++) poly(ctx, [[px2 - 58 + i * 26, py2 - 44], [px2 - 32 + i * 26, py2 - 44], [px2 - 38 + i * 26, py2 - 66], [px2 - 52 + i * 26, py2 - 66]], i % 2 ? '#fff6ec' : '#ffd93b');
  const bucket = (x, y) => {
    poly(ctx, [[x - 17, y - 16], [x + 17, y - 16], [x + 12, y + 18], [x - 12, y + 18]], '#fff6ec');
    ctx.save(); poly(ctx, [[x - 17, y - 16], [x + 17, y - 16], [x + 12, y + 18], [x - 12, y + 18]], null); ctx.clip();
    ctx.fillStyle = '#e63946'; ctx.fillRect(x - 13, y - 16, 8, 34); ctx.fillRect(x + 5, y - 16, 8, 34);
    ctx.restore();
    for (const [dx, dy] of [[-11, -20], [0, -25], [11, -20], [-5, -16], [6, -15]]) circ(ctx, x + dx, y + dy, 7, '#fff3c4');
  };
  if (M('bucket')) bucket(358, 452); else bucket(300, 452);
  // pumpkin stack + hay bales (diff: top pumpkin missing)
  const pumpkin = (x, y, s) => {
    ctx.fillStyle = '#f28c38'; ctx.beginPath(); ctx.ellipse(x, y, 21 * s, 16 * s, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(160,80,20,0.65)'; ctx.lineWidth = 2.4;
    for (const f of [-0.55, 0, 0.55]) { ctx.beginPath(); ctx.ellipse(x + f * 16 * s, y, 9 * s, 15 * s, 0, 0, Math.PI * 2); ctx.stroke(); }
    ctx.fillStyle = '#2e7d4f'; rr(ctx, x - 3.4 * s, y - 22 * s, 7 * s, 9 * s, 3 * s); ctx.fill();
  };
  pumpkin(164, 468, 1.05); pumpkin(206, 472, 0.9);
  if (!M('pumpkin')) pumpkin(186, 440, 0.82);
  for (const [hx, hy] of [[520, 478]]) {
    ctx.fillStyle = '#f2c14e'; ctx.beginPath(); ctx.ellipse(hx, hy, 34, 17, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#c98f2e'; ctx.lineWidth = 2.6;
    for (const f of [-18, 0, 18]) { ctx.beginPath(); ctx.ellipse(hx + f, hy, 11, 15, 0, 0, Math.PI * 2); ctx.stroke(); }
  }
  // strolling visitors + a dog
  const visitor = (x, y, col, s = 1) => {
    circ(ctx, x, y - 44 * s, 9.5 * s, '#f2c49b');
    ctx.fillStyle = col; rr(ctx, x - 10 * s, y - 35 * s, 20 * s, 34 * s, 8 * s); ctx.fill();
    line(ctx, x - 4 * s, y, x - 8 * s, y + 22 * s, '#264653', 6.5 * s);
    line(ctx, x + 5 * s, y, x + 10 * s, y + 22 * s, '#264653', 6.5 * s);
    line(ctx, x + 9 * s, y - 28 * s, x + 20 * s, y - 12 * s, col, 6 * s);
  };
  visitor(238, 452, '#7b2ff7', 0.95);
  visitor(452, 486, '#12a5a5', 0.8);
  cat(ctx, 196, 486, 0.8, '#5b4a68');
  // bunting from booth to stall
  ctx.strokeStyle = 'rgba(20,30,50,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(152, 352); ctx.quadraticCurveTo(268, 398, 384, 344); ctx.stroke();
  const bc = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2'];
  for (let i = 0; i < 9; i++) {
    const ft = (i + 0.5) / 9;
    const fx = (1 - ft) * (1 - ft) * 152 + 2 * (1 - ft) * ft * 268 + ft * ft * 384;
    const fy = (1 - ft) * (1 - ft) * 352 + 2 * (1 - ft) * ft * 398 + ft * ft * 344;
    poly(ctx, [[fx - 10, fy], [fx + 10, fy], [fx, fy + 18]], bc[i % 5]);
  }
}

/* ---------------- 13. Sunset Vineyard ---------------- */
function paintVineyard(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#5b4b9e'], [0.34, '#e56b8c'], [0.58, '#ffb26b'], [1, '#ffe3a3']]);
  ctx.fillRect(0, 0, PW, 300);
  const sg = ctx.createRadialGradient(308, 252, 8, 308, 252, 120);
  sg.addColorStop(0, 'rgba(255,214,110,0.95)'); sg.addColorStop(1, 'rgba(255,214,110,0)');
  circ(ctx, 308, 252, 120, sg); circ(ctx, 308, 252, 44, '#ffd93b');
  ctx.strokeStyle = '#f4a942'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(308, 252, 44, 0, Math.PI * 2); ctx.stroke();
  cloud(ctx, 120 + Math.sin(t * 0.4) * 8, 66, 0.8, 'rgba(255,205,215,0.9)');
  cloud(ctx, 470 + Math.cos(t * 0.33) * 9, 48, 0.62, 'rgba(255,220,200,0.85)');
  cloud(ctx, 330, 116, 0.5, 'rgba(255,190,205,0.7)');
  gull(ctx, 196, 96, 0.75, '#4a3566'); gull(ctx, 500, 128, 0.65, '#4a3566');
  if (!M('bird')) gull(ctx, 420, 80, 1.0, '#4a3566'); // diff: bird missing
  // rolling hills
  poly(ctx, [[0, 300], [120, 238], [270, 282], [430, 244], [600, 286], [600, 340], [0, 340]], '#7a9e4f');
  poly(ctx, [[0, 330], [180, 292], [380, 322], [600, 300], [600, 500], [0, 500]], '#5d8a3c');
  // windmill on the left hill (diff: sail colour)
  const wx = 110, wy = 118;
  poly(ctx, [[wx - 34, 300], [wx + 34, 300], [wx + 18, 168], [wx - 18, 168]], '#f3e5cf');
  ctx.fillStyle = '#c1443c'; ctx.fillRect(wx - 20, 158, 40, 12);
  poly(ctx, [[wx - 24, 160], [wx + 24, 160], [wx, 132]], '#8d3b34');
  ctx.fillStyle = 'rgba(176,137,104,0.55)';
  ctx.fillRect(wx - 27, 216, 54, 9); ctx.fillRect(wx - 31, 250, 62, 9);
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(wx - 9, 262, 18, 38);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(wx - 12, 196, 10, 14); ctx.fillRect(wx + 4, 196, 10, 14);
  ctx.strokeStyle = 'rgba(90,55,20,0.6)'; ctx.lineWidth = 2; ctx.strokeRect(wx - 12, 196, 10, 14); ctx.strokeRect(wx + 4, 196, 10, 14);
  const rot = t * 0.35;
  for (let i = 0; i < 4; i++) {
    const a = rot + i * Math.PI / 2;
    const ex = wx + Math.cos(a) * 62, ey = wy + Math.sin(a) * 62;
    line(ctx, wx, wy, ex, ey, '#6d4c2f', 5);
    const px2 = Math.cos(a + Math.PI / 2) * 15, py2 = Math.sin(a + Math.PI / 2) * 15;
    poly(ctx, [[wx + Math.cos(a) * 20, wy + Math.sin(a) * 20], [ex, ey], [ex + px2, ey + py2],
      [wx + Math.cos(a) * 20 + px2, wy + Math.sin(a) * 20 + py2]], i === 0 && M('sails') ? '#12a5a5' : '#fff3da');
    ctx.strokeStyle = 'rgba(109,76,47,0.55)'; ctx.lineWidth = 1.8; ctx.stroke();
  }
  circ(ctx, wx, wy, 9, '#8d5a2b'); circ(ctx, wx, wy, 4, '#ffd93b');
  // farmhouse right (diff: a window goes dark)
  const fx = 478, fy = 252;
  ctx.fillStyle = '#fff1d6'; ctx.fillRect(fx, fy, 96, 66);
  poly(ctx, [[fx - 10, fy + 2], [fx + 106, fy + 2], [fx + 48, fy - 38]], '#b5443c');
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(fx + 66, fy - 34, 14, 26);
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  for (let i = 0; i < 3; i++) circ(ctx, fx + 73 + Math.sin(t * 1.3 + i * 2) * 4, fy - 44 - i * 15, 7 + i * 3, 'rgba(255,240,230,0.65)');
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(fx + 40, fy + 30, 18, 36);
  circ(ctx, fx + 54, fy + 49, 2.4, '#ffd93b');
  const winLit = !M('window');
  ctx.fillStyle = winLit ? '#ffe9a8' : '#3c4a5a'; ctx.fillRect(fx + 12, fy + 16, 18, 20);
  ctx.fillStyle = '#ffe9a8'; ctx.fillRect(fx + 68, fy + 16, 18, 20);
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 2.4; ctx.strokeRect(fx + 12, fy + 16, 18, 20); ctx.strokeRect(fx + 68, fy + 16, 18, 20);
  line(ctx, fx + 21, fy + 16, fx + 21, fy + 36, '#8d5a2b', 2); line(ctx, fx + 77, fy + 16, fx + 77, fy + 36, '#8d5a2b', 2);
  flowers(ctx, fx + 20, fy + 58, 5, ['#ff5964', '#ffd93b', '#ff8fa3'], mulberry32(77), 52);
  // vine rows in perspective
  const rng = mulberry32(913);
  for (let rI = 0; rI < 7; rI++) {
    const bx = 30 + rI * 92;
    ctx.strokeStyle = 'rgba(74,52,28,0.85)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(300 + (bx - 300) * 0.24, 330); ctx.lineTo(bx, 500); ctx.stroke();
    for (let k = 0; k < 5; k++) {
      const f = k / 4, vx = 300 + (bx - 300) * (0.24 + f * 0.76), vy = 332 + f * 158, s = 0.45 + f * 0.95;
      line(ctx, vx, vy + 16 * s, vx, vy - 22 * s, '#5d4037', 4 * s);
      for (let leaf = 0; leaf < 7; leaf++) {
        const la = leaf / 7 * Math.PI * 2 + rI;
        circ(ctx, vx + Math.cos(la) * 17 * s, vy - 22 * s + Math.sin(la) * 10 * s, 10.5 * s,
          ['#3e7d3a', '#4c9440', '#66b04e', '#2f6b34'][(leaf + rI) % 4]);
      }
      // grape clusters (diff: foreground cluster missing)
      const hideGrapes = rI === 1 && k === 3 && M('grapes');
      if (!hideGrapes && (rI + k) % 2 === 0) {
        const gx = vx + 13 * s, gy = vy - 8 * s;
        for (const [dx, dy] of [[0, 0], [-6, 6], [6, 6], [-3, 13], [4, 13], [0, 20]])
          circ(ctx, gx + dx * s, gy + dy * s, 4.6 * s, (dx + dy) % 3 ? '#7b2ff7' : '#9d4edd');
        circ(ctx, gx - 2 * s, gy - 2 * s, 1.6 * s, 'rgba(255,255,255,0.8)');
      }
    }
  }
  // scarecrow centre (diff: hat colour)
  const sx = 300, sy = 300;
  line(ctx, sx, sy + 74, sx, sy - 30, '#6d4c2f', 6);
  line(ctx, sx - 46, sy + 2, sx + 46, sy - 8, '#6d4c2f', 5);
  poly(ctx, [[sx - 26, sy + 46], [sx + 26, sy + 46], [sx + 17, sy - 24], [sx - 17, sy - 24]], '#e07b39');
  ctx.save(); ctx.beginPath();
  poly(ctx, [[sx - 26, sy + 46], [sx + 26, sy + 46], [sx + 17, sy - 24], [sx - 17, sy - 24]], null); ctx.clip();
  ctx.fillStyle = 'rgba(193,68,60,0.75)';
  for (let i = 0; i < 4; i++) ctx.fillRect(sx - 26, sy - 16 + i * 17, 52, 6);
  for (let i = 0; i < 3; i++) ctx.fillRect(sx - 17 + i * 15, sy - 24, 6, 70);
  ctx.restore();
  ctx.fillStyle = '#c95f26'; ctx.fillRect(sx - 26, sy + 34, 52, 8);
  for (let i = 0; i < 6; i++) line(ctx, sx - 14 + i * 6, sy - 22, sx - 18 + i * 7, sy - 8, '#e8c96a', 2.6);
  for (const hx of [sx - 46, sx + 46]) for (let i = 0; i < 4; i++)
    line(ctx, hx, sy + (hx < sx ? 2 : -8), hx + (hx < sx ? -9 : 9), sy + 8 + i * 5, '#e8c96a', 2.6);
  circ(ctx, sx, sy - 40, 17, '#f2c49b');
  circ(ctx, sx - 6, sy - 43, 2.2, '#263238'); circ(ctx, sx + 6, sy - 43, 2.2, '#263238');
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(sx, sy - 36, 7, 0.25, Math.PI - 0.25); ctx.stroke();
  const hatCol = M('hat') ? '#12a5a5' : '#e8c96a';
  ctx.fillStyle = hatCol; ctx.beginPath(); ctx.ellipse(sx, sy - 54, 27, 7, -0.06, 0, Math.PI * 2); ctx.fill();
  poly(ctx, [[sx - 15, sy - 54], [sx + 15, sy - 54], [sx + 9, sy - 76], [sx - 9, sy - 76]], hatCol);
  ctx.fillStyle = '#c1443c'; ctx.fillRect(sx - 14, sy - 60, 28, 6);
  gull(ctx, sx + 40, sy - 34, 0.55, '#4a3566');
  // dirt path + sign (diff: number)
  poly(ctx, [[282, 500], [330, 500], [312, 384], [296, 384]], '#c9a06b');
  line(ctx, 478, 356, 478, 318, '#6d4c2f', 6);
  signBoard(ctx, 478, 302, 118, 36, '#5d4037', M('sign') ? 'VINE · 8' : 'VINE · 5', 19);
  // barrels (diff: pattern) + crates (diff: one moved) + cat (diff: extra)
  const barrel = (bx2, by2, dotted) => {
    ctx.fillStyle = '#a06a35'; rr(ctx, bx2 - 24, by2 - 34, 48, 68, 12); ctx.fill();
    ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 3; rr(ctx, bx2 - 24, by2 - 34, 48, 68, 12); ctx.stroke();
    if (dotted) { for (let i = 0; i < 8; i++) circ(ctx, bx2 - 14 + (i % 4) * 10, by2 - 18 + Math.floor(i / 4) * 34, 4, '#ffd93b'); }
    else { ctx.fillStyle = '#5d4037'; ctx.fillRect(bx2 - 24, by2 - 22, 48, 7); ctx.fillRect(bx2 - 24, by2 + 14, 48, 7); }
    ctx.fillStyle = '#c98d4e'; ctx.beginPath(); ctx.ellipse(bx2, by2 - 34, 24, 7, 0, 0, Math.PI * 2); ctx.fill();
  };
  barrel(452, 452, M('barrel')); barrel(508, 460, false);
  const crate = (cx2, cy2) => {
    ctx.fillStyle = '#b07a3f'; rr(ctx, cx2 - 30, cy2 - 20, 60, 40, 5); ctx.fill();
    ctx.strokeStyle = '#6d4c2f'; ctx.lineWidth = 3; rr(ctx, cx2 - 30, cy2 - 20, 60, 40, 5); ctx.stroke();
    line(ctx, cx2 - 30, cy2 - 6, cx2 + 30, cy2 - 6, '#6d4c2f', 2.4);
    line(ctx, cx2 - 30, cy2 + 8, cx2 + 30, cy2 + 8, '#6d4c2f', 2.4);
    for (let i = 0; i < 6; i++) circ(ctx, cx2 - 20 + i * 8.4, cy2 - 22 + (i % 2) * 5, 6.4, i % 2 ? '#7b2ff7' : '#9d4edd');
    circ(ctx, cx2 + 24, cy2 - 30, 7, '#4c9440');
  };
  crate(M('crate') ? 268 : 210, 452); crate(92, 462);
  if (M('cat')) cat(ctx, 540, 414, 1.05, '#3c4a5a');
  flowers(ctx, 60, 486, 7, ['#ff8fa3', '#ffd93b', '#ffffff'], rng, 110);
  flowers(ctx, 540, 488, 6, ['#ff5964', '#ffd93b'], rng, 100);
}

/* ---------------- 14. Steam Train Viaduct ---------------- */
function paintTrain(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#7ec8f7'], [0.5, '#cdeffd'], [1, '#fff3da']]);
  ctx.fillRect(0, 0, PW, 330);
  circ(ctx, 540, 62, 30, '#ffd93b');
  const sg = ctx.createRadialGradient(540, 62, 6, 540, 62, 74);
  sg.addColorStop(0, 'rgba(255,224,130,0.9)'); sg.addColorStop(1, 'rgba(255,224,130,0)');
  circ(ctx, 540, 62, 74, sg);
  cloud(ctx, 130 + Math.sin(t * 0.5) * 10, 58, 0.85);
  cloud(ctx, 360 + Math.cos(t * 0.4) * 12, 92, 0.6, 'rgba(255,255,255,0.8)');
  gull(ctx, 250, 52, 0.7); gull(ctx, 452, 130, 0.6);
  // snowy peaks
  const peak = (px, py, w, h, col) => {
    poly(ctx, [[px - w, py], [px + w, py], [px, py - h]], col);
    poly(ctx, [[px - w * 0.3, py - h * 0.7], [px + w * 0.3, py - h * 0.7], [px, py - h]], '#ffffff');
    poly(ctx, [[px - w * 0.16, py - h * 0.52], [px + w * 0.05, py - h * 0.66], [px + w * 0.2, py - h * 0.5]], 'rgba(255,255,255,0.85)');
  };
  peak(90, 300, 150, 215, '#7d9bb5'); peak(300, 308, 175, 255, '#6888a6'); peak(510, 300, 155, 200, '#84a5bd');
  poly(ctx, [[0, 330], [150, 282], [330, 318], [600, 288], [600, 500], [0, 500]], '#4c8a52');
  // gorge + river
  poly(ctx, [[120, 500], [215, 356], [385, 356], [480, 500]], '#2f6b4f');
  ctx.fillStyle = grad(ctx, 0, 380, 0, 500, [[0, '#4ecdc4'], [1, '#1593c9']]);
  poly(ctx, [[252, 500], [288, 392], [322, 392], [356, 500]], '#2ec4e6');
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const ry = 404 + i * 14, off = Math.sin(t * 2.4 + i * 1.9) * 5;
    ctx.beginPath(); ctx.moveTo(292 + off - i * 2, ry); ctx.quadraticCurveTo(306 + off, ry - 5, 320 + off + i * 2, ry); ctx.stroke();
  }
  for (let i = 0; i < 9; i++) pine(ctx, 26 + i * 26, 372 + (i % 3) * 34, 0.75 + (i % 2) * 0.3);
  for (let i = 0; i < 8; i++) pine(ctx, 420 + i * 25, 366 + (i % 3) * 36, 0.8 + (i % 2) * 0.28);
  // viaduct arches
  ctx.fillStyle = '#b08968'; ctx.fillRect(0, 252, PW, 104);
  ctx.fillStyle = '#97744f'; ctx.fillRect(0, 252, PW, 14);
  for (let i = 0; i < 5; i++) {
    const ax = 62 + i * 120;
    ctx.fillStyle = '#3d6b57';
    ctx.beginPath(); ctx.moveTo(ax - 40, 356); ctx.lineTo(ax - 40, 308);
    ctx.arc(ax, 308, 40, Math.PI, 0); ctx.lineTo(ax + 40, 356); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 5; ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(90,60,30,0.35)'; ctx.lineWidth = 2;
  for (let y = 282; y < 356; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PW, y); ctx.stroke(); }
  // track
  ctx.fillStyle = '#5d4037'; ctx.fillRect(0, 244, PW, 9);
  for (let x = 8; x < PW; x += 26) { ctx.fillStyle = '#7a4a21'; ctx.fillRect(x, 240, 14, 6); }
  line(ctx, 0, 242, PW, 242, '#90a4ae', 3.4);
  // steam puffs (diff: fewer rings)
  const puffs = M('smoke') ? 3 : 6;
  for (let i = 0; i < puffs; i++) {
    const f = (t * 0.55 + i / 6) % 1;
    circ(ctx, 118 - f * 66, 138 - f * 62, 9 + f * 21, `rgba(255,255,255,${0.95 - f * 0.5})`);
    ctx.strokeStyle = `rgba(120,150,175,${0.55 - f * 0.3})`; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(118 - f * 66, 138 - f * 62, 9 + f * 21, 0, Math.PI * 2); ctx.stroke();
  }
  // locomotive (diffs: boiler colour, flag missing)
  const ly = 196;
  ctx.fillStyle = '#263238'; rr(ctx, 96, ly + 18, 128, 26, 7); ctx.fill();
  ctx.fillStyle = M('boiler') ? '#7b2ff7' : '#c1443c'; rr(ctx, 108, ly - 12, 82, 34, 15); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.35)'; rr(ctx, 114, ly - 8, 70, 8, 4); ctx.fill();
  ctx.fillStyle = '#263238'; ctx.fillRect(104, ly - 34, 15, 24);
  poly(ctx, [[100, ly - 34], [123, ly - 34], [118, ly - 44], [105, ly - 44]], '#37474f');
  circ(ctx, 150, ly - 16, 11, '#f4b942'); circ(ctx, 172, ly - 14, 8, '#ffd66e');
  ctx.fillStyle = '#14666b'; rr(ctx, 192, ly - 42, 44, 64, 6); ctx.fill();
  ctx.fillStyle = '#dff3ff'; rr(ctx, 200, ly - 34, 28, 26, 4); ctx.fill();
  circ(ctx, 214, ly - 20, 7.5, '#f2c49b');
  poly(ctx, [[204, ly - 27], [224, ly - 27], [220, ly - 36], [208, ly - 36]], '#263238');
  ctx.fillStyle = '#0f4c50'; ctx.fillRect(188, ly - 48, 52, 8);
  if (!M('flag')) { line(ctx, 212, ly - 48, 212, ly - 72, '#5d4037', 3.4);
    poly(ctx, [[212, ly - 72], [238, ly - 65], [212, ly - 57]], '#e63946'); }
  poly(ctx, [[96, ly + 44], [74, ly + 44], [96, ly + 22]], '#f4b942');
  circ(ctx, 104, ly + 8, 8, '#ffe66d');
  const wheel = (x, y, r) => {
    circ(ctx, x, y, r, '#263238'); circ(ctx, x, y, r * 0.62, '#e63946');
    for (let i = 0; i < 4; i++) { const a = t * 2.6 + i * Math.PI / 2;
      line(ctx, x, y, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, '#ffd66e', 3); }
    circ(ctx, x, y, r * 0.2, '#ffd93b');
  };
  wheel(122, ly + 42, 15); wheel(164, ly + 40, 19); wheel(212, ly + 42, 15);
  // carriages (diffs: passenger missing, roof pattern)
  const carriage = (cx2, col, dottedRoof, passengerGone) => {
    ctx.fillStyle = col; rr(ctx, cx2, ly - 30, 96, 56, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(38,50,56,0.5)'; ctx.lineWidth = 2.4; rr(ctx, cx2, ly - 30, 96, 56, 8); ctx.stroke();
    ctx.fillStyle = '#37474f'; rr(ctx, cx2 - 4, ly - 42, 104, 15, 7); ctx.fill();
    if (dottedRoof) for (let i = 0; i < 6; i++) circ(ctx, cx2 + 10 + i * 16, ly - 34, 4.4, '#ffd93b');
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = '#dff3ff'; rr(ctx, cx2 + 9 + i * 31, ly - 20, 24, 28, 4); ctx.fill();
      if (!(passengerGone && i === 1)) {
        circ(ctx, cx2 + 21 + i * 31, ly - 6, 7, ['#f2c49b', '#c68642', '#8d5524'][i]);
        poly(ctx, [[cx2 + 14 + i * 31, ly - 12], [cx2 + 28 + i * 31, ly - 12], [cx2 + 25 + i * 31, ly - 19], [cx2 + 17 + i * 31, ly - 19]],
          ['#e63946', '#14666b', '#f4b942'][i]);
      }
    }
    ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillRect(cx2, ly + 16, 96, 6);
    wheel(cx2 + 20, ly + 42, 13); wheel(cx2 + 76, ly + 42, 13);
  };
  carriage(248, '#f4b942', false, M('passenger'));
  carriage(356, '#12a5a5', M('roof'), false);
  carriage(464, '#ff8fa3', false, false);
  line(ctx, 236, ly + 26, 248, ly + 26, '#263238', 5);
  line(ctx, 344, ly + 26, 356, ly + 26, '#263238', 5);
  line(ctx, 452, ly + 26, 464, ly + 26, '#263238', 5);
  // signal (diff: colour) — in front of last carriage gap, trackside
  line(ctx, 566, 252, 566, 206, '#37474f', 5);
  ctx.fillStyle = '#263238'; rr(ctx, 554, 176, 24, 38, 6); ctx.fill();
  circ(ctx, 566, 187, 7, M('signal') ? '#ff5964' : '#5a6b74');
  circ(ctx, 566, 203, 7, M('signal') ? '#5a6b74' : '#39d98a');
  poly(ctx, [[508, 452], [592, 452], [578, 428], [524, 428]], '#8a9a8b');
  // goat on the cliff (diff: extra)
  if (M('goat')) {
    const gx = 540, gy = 402;
    ctx.fillStyle = '#f5f0e6'; ctx.beginPath(); ctx.ellipse(gx, gy, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, gx + 24, gy - 13, 10, '#f5f0e6');
    ctx.strokeStyle = '#b08968'; ctx.lineWidth = 3.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(gx + 20, gy - 24, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    ctx.beginPath(); ctx.arc(gx + 28, gy - 24, 8, Math.PI * 0.9, Math.PI * 1.9); ctx.stroke();
    circ(ctx, gx + 27, gy - 14, 2, '#263238');
    poly(ctx, [[gx + 20, gy - 4], [gx + 28, gy - 4], [gx + 24, gy + 8]], '#e8dcc4');
    for (const dx of [-15, -6, 10, 18]) line(ctx, gx + dx, gy + 10, gx + dx, gy + 27, '#e8dcc4', 5);
    line(ctx, gx - 23, gy - 6, gx - 32, gy - 16, '#f5f0e6', 5);
    circ(ctx, gx - 4, gy - 2, 6, '#d9c9a8');
  }
  // platform foreground: sign (diff), suitcase (diff: moved), bench, lamp
  ctx.fillStyle = '#c9a06b'; ctx.fillRect(0, 462, PW, 38);
  ctx.strokeStyle = 'rgba(109,76,47,0.5)'; ctx.lineWidth = 2;
  for (let x = 30; x < PW; x += 60) { ctx.beginPath(); ctx.moveTo(x, 462); ctx.lineTo(x, 500); ctx.stroke(); }
  line(ctx, 96, 470, 96, 404, '#6d4c2f', 6);
  signBoard(ctx, 96, 390, 132, 38, '#14666b', M('sign') ? 'LINE · 6' : 'LINE · 3', 20);
  const suitcase = (x, y, col) => {
    ctx.fillStyle = col; rr(ctx, x - 26, y - 18, 52, 36, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(38,50,56,0.55)'; ctx.lineWidth = 2.6; rr(ctx, x - 26, y - 18, 52, 36, 7); ctx.stroke();
    ctx.strokeStyle = '#5d4037'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 18, 11, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(x - 26, y - 3, 52, 6);
    circ(ctx, x + 14, y + 9, 5, '#ffd93b');
  };
  suitcase(M('suitcase') ? 478 : 420, 452, '#e63946');
  suitcase(300, 458, '#12a5a5');
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(150, 446, 92, 9); ctx.fillRect(150, 428, 92, 8);
  ctx.fillRect(158, 455, 8, 16); ctx.fillRect(226, 455, 8, 16);
  cat(ctx, 196, 440, 0.85, '#f28c38');
  lamp(ctx, 540, 472, 66, true, Math.sin(t * 1.6) * 2);
  flowers(ctx, 40, 488, 6, ['#ff5964', '#ffd93b', '#ffffff'], mulberry32(31), 80);
}

/* ---------------- 15. Aurora Ice Rink ---------------- */
function paintAurora(ctx, M, t) {
  ctx.fillStyle = grad(ctx, 0, 0, 0, PH, [[0, '#0b1035'], [0.45, '#173a5e'], [0.72, '#1d5c63'], [1, '#dff6f2']]);
  ctx.fillRect(0, 0, PW, 340);
  const rng = mulberry32(2027);
  for (let i = 0; i < 110; i++) {
    const sx = rng() * PW, sy = rng() * 250;
    circ(ctx, sx, sy, rng() * 1.7 + 0.5, `rgba(255,255,255,${0.35 + 0.6 * Math.abs(Math.sin(t * 1.8 + i * 2.3))})`);
  }
  // constellation (diff: one star out)
  const cons = [[420, 52], [452, 38], [484, 58], [512, 44], [540, 66]];
  ctx.strokeStyle = 'rgba(190,230,255,0.55)'; ctx.lineWidth = 1.8;
  ctx.beginPath(); cons.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  cons.forEach(([x, y], i) => { if (!(i === 1 && M('star'))) { circ(ctx, x, y, 4.6, '#eaf7ff'); circ(ctx, x, y, 9, 'rgba(160,220,255,0.35)'); } });
  circ(ctx, 76, 64, 26, '#ffeec2'); circ(ctx, 88, 56, 22, '#101740');
  // aurora ribbons (diff: main ribbon colour)
  const ribbon = (baseY, amp, colA, colB, phase) => {
    const g = ctx.createLinearGradient(0, baseY - 46, 0, baseY + 66);
    g.addColorStop(0, colA); g.addColorStop(1, colB);
    ctx.fillStyle = g; ctx.beginPath();
    for (let x = -20; x <= PW + 20; x += 20) {
      const y = baseY + Math.sin(x * 0.012 + t * 0.7 + phase) * amp + Math.sin(x * 0.03 - t * 0.45 + phase) * 9;
      x === -20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    for (let x = PW + 20; x >= -20; x -= 20) {
      const y = baseY + 58 + Math.sin(x * 0.012 + t * 0.7 + phase) * amp + Math.sin(x * 0.03 - t * 0.45 + phase) * 9;
      ctx.lineTo(x, y);
    }
    ctx.closePath(); ctx.fill();
  };
  ribbon(52, 18, M('aurora') ? 'rgba(205,110,255,0.85)' : 'rgba(80,255,200,0.85)',
    M('aurora') ? 'rgba(255,90,200,0.06)' : 'rgba(64,220,255,0.06)', 0);
  ribbon(104, 14, 'rgba(110,230,255,0.5)', 'rgba(90,120,255,0.05)', 2.1);
  ribbon(144, 10, 'rgba(150,255,180,0.38)', 'rgba(150,255,180,0.04)', 4.2);
  ctx.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const ax2 = 16 + i * 23, sway = Math.sin(t * 0.9 + i * 1.3) * 7;
    ctx.strokeStyle = M('aurora') ? 'rgba(255,150,230,0.35)' : 'rgba(140,255,215,0.4)';
    ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(ax2 + sway, 34 + Math.sin(i * 2.1) * 12);
    ctx.quadraticCurveTo(ax2 + sway + 6, 74, ax2 + sway - 4, 112 + Math.sin(i * 1.7 + t) * 10); ctx.stroke();
  }
  // snowy hills + pines
  poly(ctx, [[0, 330], [130, 272], [290, 312], [450, 278], [600, 316], [600, 380], [0, 380]], '#cfe8f2');
  for (let i = 0; i < 7; i++) pine(ctx, 196 + i * 34, 330 - (i % 2) * 8, 0.85, '#14424a', '#1b5a5e');
  for (let i = 0; i < 4; i++) pine(ctx, 486 + i * 36, 326 - (i % 2) * 10, 0.95, '#14424a', '#1b5a5e');
  pine(ctx, 24, 336, 1.05, '#14424a', '#1b5a5e');
  // cabin left (diff: curtain pattern)
  const cx2 = 56, cy2 = 306;
  ctx.fillStyle = '#7a4a21'; ctx.fillRect(cx2, cy2, 108, 72);
  ctx.strokeStyle = 'rgba(46,28,10,0.55)'; ctx.lineWidth = 2.4;
  for (let y = cy2 + 14; y < cy2 + 72; y += 14) { ctx.beginPath(); ctx.moveTo(cx2, y); ctx.lineTo(cx2 + 108, y); ctx.stroke(); }
  poly(ctx, [[cx2 - 12, cy2 + 4], [cx2 + 120, cy2 + 4], [cx2 + 54, cy2 - 44]], '#5d3a1a');
  poly(ctx, [[cx2 - 12, cy2 + 4], [cx2 + 120, cy2 + 4], [cx2 + 54, cy2 - 44]], 'rgba(255,255,255,0.0)');
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx2 - 8, cy2 + 2); ctx.lineTo(cx2 + 54, cy2 - 42); ctx.lineTo(cx2 + 116, cy2 + 2); ctx.stroke();
  ctx.fillStyle = '#8d5a2b'; ctx.fillRect(cx2 + 82, cy2 - 40, 15, 30);
  for (let i = 0; i < 3; i++) circ(ctx, cx2 + 90 + Math.sin(t * 1.4 + i * 2) * 5, cy2 - 52 - i * 16, 7 + i * 3.4, 'rgba(235,245,255,0.7)');
  ctx.fillStyle = '#4a2f16'; ctx.fillRect(cx2 + 66, cy2 + 30, 24, 42);
  circ(ctx, cx2 + 85, cy2 + 52, 2.6, '#ffd93b');
  ctx.fillStyle = '#ffe9a8'; rr(ctx, cx2 + 14, cy2 + 16, 36, 34, 4); ctx.fill();
  if (M('curtain')) { for (let i = 0; i < 6; i++) circ(ctx, cx2 + 22 + (i % 3) * 11, cy2 + 25 + Math.floor(i / 3) * 15, 3.6, '#e63946'); }
  else { ctx.fillStyle = '#e63946'; ctx.fillRect(cx2 + 14, cy2 + 16, 9, 34); ctx.fillRect(cx2 + 41, cy2 + 16, 9, 34); }
  ctx.strokeStyle = '#4a2f16'; ctx.lineWidth = 3; rr(ctx, cx2 + 14, cy2 + 16, 36, 34, 4); ctx.stroke();
  line(ctx, cx2 + 32, cy2 + 16, cx2 + 32, cy2 + 50, '#4a2f16', 2.4);
  // string lights over the rink (diff: one lantern missing)
  ctx.strokeStyle = 'rgba(10,20,40,0.9)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(170, 238); ctx.quadraticCurveTo(330, 306, 492, 232); ctx.stroke();
  line(ctx, 170, 330, 170, 238, '#37474f', 5); line(ctx, 492, 330, 492, 232, '#37474f', 5);
  const bulbCols = ['#ff5964', '#ffd93b', '#4ecdc4', '#ff8fa3', '#95d5b2', '#ff9f1c', '#b388ff'];
  for (let i = 0; i < 9; i++) {
    if (i === 1 && M('lantern')) continue;
    const f = (i + 0.5) / 9;
    const px = (1 - f) * (1 - f) * 170 + 2 * (1 - f) * f * 330 + f * f * 492;
    const py = (1 - f) * (1 - f) * 238 + 2 * (1 - f) * f * 306 + f * f * 232;
    const sway = Math.sin(t * 1.9 + i * 1.5) * 2.6;
    line(ctx, px, py, px + sway, py + 10, 'rgba(10,20,40,0.9)', 2.2);
    circ(ctx, px + sway, py + 20, 16, 'rgba(255,214,110,0.4)');
    circ(ctx, px + sway, py + 20, i === 1 ? 10.5 : 8.4, bulbCols[i % 7]);
    circ(ctx, px + sway - 3, py + 16, 2.6, 'rgba(255,255,255,0.9)');
  }
  // frozen lake rink
  ctx.fillStyle = grad(ctx, 0, 352, 0, 500, [[0, '#eaf7fb'], [0.4, '#bfe6f2'], [1, '#8fd0e8']]);
  ctx.beginPath(); ctx.ellipse(316, 436, 292, 66, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(316, 436, 292, 66, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(20,102,107,0.4)'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.ellipse(316, 436, 196, 42, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(316, 436, 92, 20, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2.2;
  for (let i = 0; i < 8; i++) {
    const a = i / 8 * Math.PI * 2 + 0.4;
    ctx.beginPath(); ctx.arc(316 + Math.cos(a) * 140, 436 + Math.sin(a) * 32, 26, a, a + 1.5); ctx.stroke();
  }
  // aurora reflection streaks
  for (let i = 0; i < 10; i++) {
    const rx = 90 + i * 48, off = Math.sin(t * 1.6 + i * 1.8) * 6;
    ctx.fillStyle = i % 2 ? 'rgba(64,255,190,0.28)' : 'rgba(90,220,255,0.3)';
    rr(ctx, rx + off, 404 + (i % 3) * 22, 34, 5, 3); ctx.fill();
  }
  // skaters (diff: centre scarf colour)
  const skater = (x, y, s, coat, scarf, flip) => {
    const bob = Math.sin(t * 2.2 + x) * 2;
    line(ctx, x, y + bob, x - 13 * s * flip, y + 26 * s, '#263238', 5 * s);
    line(ctx, x, y + bob, x + 17 * s * flip, y + 22 * s, '#263238', 5 * s);
    line(ctx, x - 19 * s * flip, y + 28 * s, x - 5 * s * flip, y + 28 * s, '#90a4ae', 3 * s);
    line(ctx, x + 11 * s * flip, y + 24 * s, x + 25 * s * flip, y + 24 * s, '#90a4ae', 3 * s);
    poly(ctx, [[x - 11 * s, y + 4 * s + bob], [x + 11 * s, y + 4 * s + bob], [x + 7 * s, y - 26 * s + bob], [x - 7 * s, y - 26 * s + bob]], coat);
    line(ctx, x - 6 * s, y - 18 * s + bob, x - 24 * s * flip, y - 6 * s + bob, coat, 6 * s);
    line(ctx, x + 6 * s, y - 18 * s + bob, x + 23 * s * flip, y - 26 * s + bob, coat, 6 * s);
    circ(ctx, x, y - 36 * s + bob, 10 * s, '#f2c49b');
    ctx.fillStyle = scarf; ctx.beginPath(); ctx.arc(x, y - 40 * s + bob, 10.5 * s, Math.PI, 0); ctx.fill();
    circ(ctx, x, y - 50 * s + bob, 4.4 * s, '#ffffff');
    ctx.strokeStyle = scarf; ctx.lineWidth = 6 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 8 * s, y - 27 * s + bob);
    ctx.quadraticCurveTo(x - 26 * s * flip, y - 24 * s + bob + Math.sin(t * 3 + x) * 3, x - 34 * s * flip, y - 14 * s + bob); ctx.stroke();
    circ(ctx, x + 4 * s * flip, y - 37 * s + bob, 1.8 * s, '#263238');
  };
  skater(196, 428, 0.92, '#14666b', '#ffd93b', 1);
  skater(316, 404, 1.12, '#e63946', M('scarf') ? '#12a5a5' : '#ffd93b', 1);
  skater(428, 440, 0.85, '#7b2ff7', '#ff8fa3', -1);
  // sign (diff: number)
  line(ctx, 512, 372, 512, 330, '#5d4037', 6);
  signBoard(ctx, 512, 314, 122, 37, '#14666b', M('sign') ? 'RINK · 5' : 'RINK · 2', 20);
  // snowman (diff: carrot nose missing)
  const nx = 548, ny = 442;
  circ(ctx, nx, ny, 27, '#ffffff'); circ(ctx, nx, ny - 38, 19, '#ffffff');
  ctx.strokeStyle = 'rgba(120,170,200,0.7)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(nx, ny, 27, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(nx, ny - 38, 19, 0, Math.PI * 2); ctx.stroke();
  circ(ctx, nx - 6, ny - 43, 2.4, '#263238'); circ(ctx, nx + 6, ny - 43, 2.4, '#263238');
  if (!M('nose')) poly(ctx, [[nx, ny - 38], [nx + 24, ny - 34], [nx, ny - 32]], '#f28c38');
  ctx.fillStyle = '#e63946'; rr(ctx, nx - 15, ny - 26, 30, 9, 4); ctx.fill();
  ctx.fillRect(nx + 6, ny - 20, 9, 22);
  circ(ctx, nx, ny - 8, 3, '#263238'); circ(ctx, nx, ny + 6, 3, '#263238');
  line(ctx, nx - 22, ny - 14, nx - 44, ny - 30, '#6d4c2f', 4.4);
  line(ctx, nx + 22, ny - 14, nx + 42, ny - 34, '#6d4c2f', 4.4);
  ctx.fillStyle = '#263238'; ctx.fillRect(nx - 17, ny - 62, 34, 6); ctx.fillRect(nx - 11, ny - 82, 22, 21);
  // sled (diff: moved) + penguin (diff: extra)
  const sled = (x, y) => {
    ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 4.4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x - 34, y + 14); ctx.lineTo(x + 30, y + 14);
    ctx.quadraticCurveTo(x + 46, y + 14, x + 44, y - 2); ctx.stroke();
    ctx.fillStyle = '#c1443c'; rr(ctx, x - 32, y - 2, 66, 10, 4); ctx.fill();
    ctx.fillStyle = '#e07b39'; ctx.fillRect(x - 32, y - 12, 10, 12); ctx.fillRect(x + 8, y - 12, 10, 12);
    line(ctx, x + 40, y + 2, x + 58, y - 12, '#5d4037', 2.6);
  };
  sled(M('sled') ? 196 : 120, 458);
  if (M('penguin')) {
    const px = 452, py = 452, wob = Math.sin(t * 3.2) * 2.4;
    ctx.fillStyle = '#263238'; ctx.beginPath(); ctx.ellipse(px + wob, py - 24, 17, 26, wob * 0.02, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(px + wob, py - 18, 11, 18, 0, 0, Math.PI * 2); ctx.fill();
    circ(ctx, px + wob - 5, py - 42, 2.6, '#ffffff'); circ(ctx, px + wob + 5, py - 42, 2.6, '#ffffff');
    circ(ctx, px + wob - 5, py - 42, 1.3, '#263238'); circ(ctx, px + wob + 5, py - 42, 1.3, '#263238');
    poly(ctx, [[px + wob - 4, py - 37], [px + wob + 4, py - 37], [px + wob, py - 31]], '#f4b942');
    ctx.fillStyle = '#e63946'; rr(ctx, px + wob - 13, py - 34, 26, 8, 4); ctx.fill();
    ctx.fillStyle = '#263238';
    ctx.beginPath(); ctx.ellipse(px + wob - 19, py - 22, 6, 14, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + wob + 19, py - 22, 6, 14, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f4b942';
    ctx.beginPath(); ctx.ellipse(px + wob - 8, py + 2, 8, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(px + wob + 8, py + 2, 8, 3.6, 0, 0, Math.PI * 2); ctx.fill();
  }
  // falling snow
  const srng = mulberry32(555);
  for (let i = 0; i < 70; i++) {
    const sx2 = (srng() * PW + t * 14 * (0.5 + srng())) % PW;
    const sy2 = (srng() * PH + t * (26 + srng() * 30)) % PH;
    circ(ctx, sx2, sy2, 1.6 + srng() * 2.2, 'rgba(255,255,255,0.85)');
  }
}

export const SCENES = [
  {
    id: 'harbor', name: 'Harbor Dawn', sub: 'Sails, gulls, lighthouse', par: 150, paint: paintHarbor,
    diffs: [
      { id: 'sail', x: 348, y: 300, r: 42, type: 'colour', label: 'Main sail turned coral-striped' },
      { id: 'lighthouse', x: 508, y: 176, r: 36, type: 'pattern', label: 'Lighthouse stripes changed colour' },
      { id: 'sign', x: 80, y: 422, r: 34, type: 'sign', label: 'Harbor sign number changed' },
      { id: 'gull', x: 212, y: 102, r: 30, type: 'missing', label: 'A gull flew away' },
      { id: 'hull', x: 118, y: 386, r: 40, type: 'colour', label: 'Small boat hull repainted' },
      { id: 'window', x: 176, y: 236, r: 30, type: 'missing', label: 'A cottage window went dark' },
      { id: 'cat', x: 512, y: 438, r: 32, type: 'missing', label: 'The quay cat vanished' },
      { id: 'flag', x: 408, y: 252, r: 30, type: 'colour', label: 'Middle bunting flag changed colour' },
      { id: 'buoy', x: 402, y: 416, r: 30, type: 'extra', label: 'An extra buoy appeared' },
    ],
  },
  {
    id: 'glasshouse', name: 'The Glasshouse', sub: 'Ferns, frogs, warm light', par: 140, paint: paintGlasshouse,
    diffs: [
      { id: 'flowers', x: 300, y: 438, r: 52, type: 'colour', label: 'Flower bed changed colour' },
      { id: 'butterfly', x: 205, y: 120, r: 42, type: 'missing', label: 'Butterfly fluttered off' },
      { id: 'sign', x: 300, y: 246, r: 44, type: 'sign', label: 'Fern sign count changed' },
      { id: 'pot', x: 262, y: 392, r: 34, type: 'pattern', label: 'Pot pattern: stripes to dots' },
      { id: 'mushroom', x: 330, y: 482, r: 30, type: 'extra', label: 'A mushroom sprouted' },
      { id: 'can', x: 160, y: 386, r: 40, type: 'colour', label: 'Watering can repainted' },
      { id: 'basket', x: 300, y: 84, r: 42, type: 'missing', label: 'A hanging basket is gone' },
      { id: 'frog', x: 448, y: 362, r: 32, type: 'missing', label: 'The bench frog hopped away' },
    ],
  },
  {
    id: 'market', name: 'Night Market', sub: 'Lanterns, tea and noodles', par: 155, paint: paintMarket,
    diffs: [
      { id: 'lantern', x: 212, y: 113, r: 36, type: 'colour', label: 'A lantern changed colour' },
      { id: 'price', x: 108, y: 416, r: 34, type: 'sign', label: 'Tea price went up' },
      { id: 'lanternGone', x: 472, y: 108, r: 36, type: 'missing', label: 'A lantern went missing' },
      { id: 'awning', x: 108, y: 306, r: 48, type: 'colour', label: 'Tea stall awning changed colour' },
      { id: 'cat', x: 540, y: 446, r: 34, type: 'extra', label: 'A market cat appeared' },
      { id: 'fruit', x: 282, y: 344, r: 44, type: 'missing', label: 'Oranges vanished from the cart' },
      { id: 'moon', x: 532, y: 62, r: 36, type: 'colour', label: 'The moon filled in' },
      { id: 'teaSign', x: 108, y: 262, r: 42, type: 'sign', label: 'Tea sign now sells pie' },
      { id: 'umbrella', x: 301, y: 258, r: 48, type: 'moved', label: 'The cart umbrella folded shut' },
    ],
  },
  {
    id: 'observatory', name: 'Observatory Hill', sub: 'Stars, owl, telescope', par: 140, paint: paintObservatory,
    diffs: [
      { id: 'star', x: 208, y: 60, r: 32, type: 'missing', label: 'A constellation star went out' },
      { id: 'dome', x: 392, y: 258, r: 48, type: 'colour', label: 'Observatory dome repainted' },
      { id: 'scope', x: 492, y: 226, r: 44, type: 'moved', label: 'Telescope swung and stretched' },
      { id: 'sign', x: 150, y: 456, r: 40, type: 'sign', label: 'Observatory sign number swapped' },
      { id: 'owl', x: 88, y: 282, r: 36, type: 'missing', label: 'The owl left its branch' },
      { id: 'lamp', x: 564, y: 416, r: 36, type: 'missing', label: 'A path lamp went dark' },
      { id: 'moon', x: 96, y: 168, r: 40, type: 'colour', label: 'The moon filled in' },
      { id: 'comet', x: 438, y: 78, r: 46, type: 'missing', label: 'The comet streaked away' },
    ],
  },
  {
    id: 'bakery', name: 'Bakery Lane', sub: 'Bread, books, bicycle', par: 155, paint: paintBakery,
    diffs: [
      { id: 'clock', x: 300, y: 196, r: 38, type: 'sign', label: 'The tower clock tells a new time' },
      { id: 'sign', x: 300, y: 330, r: 48, type: 'sign', label: 'Bakery sign number changed' },
      { id: 'awning', x: 300, y: 368, r: 50, type: 'colour', label: 'Bakery awning changed colour' },
      { id: 'loaf', x: 368, y: 412, r: 30, type: 'extra', label: 'An extra loaf in the window' },
      { id: 'window', x: 237, y: 278, r: 40, type: 'moved', label: 'A window swung open' },
      { id: 'cat', x: 452, y: 464, r: 34, type: 'colour', label: 'The street cat changed colour' },
      { id: 'flowers', x: 55, y: 244, r: 38, type: 'colour', label: 'Window-box flowers changed colour' },
      { id: 'basket', x: 176, y: 432, r: 34, type: 'missing', label: 'Bicycle basket flowers vanished' },
      { id: 'smoke', x: 141, y: 62, r: 40, type: 'missing', label: 'Chimney smoke thinned out' },
    ],
  },
  {
    id: 'coral', name: 'Coral Cove', sub: 'Turtles, treasure, pearls', par: 150, paint: paintCoral,
    diffs: [
      { id: 'fish', x: 150, y: 150, r: 46, type: 'colour', label: 'The big fish changed colour' },
      { id: 'starfish', x: 64, y: 402, r: 34, type: 'missing', label: 'A starfish wandered off' },
      { id: 'chest', x: 452, y: 414, r: 52, type: 'moved', label: 'Treasure chest opened' },
      { id: 'turtle', x: 300, y: 258, r: 58, type: 'pattern', label: 'Turtle shell gained gold spots' },
      { id: 'jelly', x: 520, y: 282, r: 44, type: 'extra', label: 'A jellyfish drifted in' },
      { id: 'pearl', x: 168, y: 458, r: 40, type: 'missing', label: 'The pearl is missing' },
      { id: 'coral', x: 112, y: 392, r: 52, type: 'colour', label: 'Big coral changed colour' },
      { id: 'bubbles', x: 252, y: 292, r: 52, type: 'missing', label: 'Fewer bubbles rising' },
      { id: 'anchor', x: 356, y: 392, altX: 96, altY: 392, r: 50, type: 'moved', label: 'The anchor moved across the cove' },
    ],
  },
  {
    id: 'tram', name: 'Rainy Tram Depot', sub: 'Rain, reflections, last tram', par: 165, paint: paintTram,
    diffs: [
      { id: 'route', x: 250, y: 196, r: 38, type: 'sign', label: 'Tram route number changed' },
      { id: 'body', x: 250, y: 336, r: 52, type: 'colour', label: 'Tram body repainted coral' },
      { id: 'signal', x: 438, y: 264, r: 34, type: 'colour', label: 'Signal turned red' },
      { id: 'poster', x: 529, y: 290, r: 42, type: 'sign', label: 'Poster now advertises a film' },
      { id: 'umbrella', x: 64, y: 322, r: 44, type: 'pattern', label: 'Umbrella pattern: stripes to dots' },
      { id: 'cat', x: 524, y: 388, r: 32, type: 'missing', label: 'The shelter cat slipped away' },
      { id: 'duck', x: 330, y: 452, r: 34, type: 'extra', label: 'A rubber duck appeared in the puddle' },
      { id: 'passenger', x: 248, y: 246, r: 32, type: 'missing', subtle: true, label: 'A passenger got off' },
      { id: 'headlight', x: 392, y: 322, r: 32, type: 'missing', subtle: true, label: 'The headlight went out' },
      { id: 'clock', x: 90, y: 152, r: 36, type: 'sign', subtle: true, label: 'Tower clock tells a new time' },
    ],
  },
  {
    id: 'bookshop', name: 'Winter Bookshop', sub: 'Snow, lamplight, warm shelves', par: 165, paint: paintBookshop,
    diffs: [
      { id: 'sign', x: 300, y: 160, r: 46, type: 'sign', label: 'Bookshop sign number changed' },
      { id: 'cat', x: 196, y: 414, r: 36, type: 'missing', label: 'The window cat wandered off' },
      { id: 'scarf', x: 78, y: 420, r: 36, type: 'colour', label: 'Snowman scarf changed colour' },
      { id: 'lamp', x: 568, y: 316, r: 38, type: 'missing', label: 'The street lamp went dark' },
      { id: 'sled', x: 512, y: 462, altX: 452, altY: 462, r: 46, type: 'moved', label: 'The sled slid along the snow' },
      { id: 'parcels', x: 342, y: 446, r: 38, type: 'extra', label: 'Parcels appeared by the door' },
      { id: 'icicles', x: 180, y: 362, r: 36, type: 'pattern', label: 'Icicles grew under the awning' },
      { id: 'nose', x: 92, y: 404, r: 28, type: 'missing', subtle: true, label: 'Snowman lost its carrot nose' },
      { id: 'curtain', x: 300, y: 228, r: 40, type: 'pattern', subtle: true, label: 'Curtains turned polka-dot' },
      { id: 'bow', x: 410, y: 398, r: 30, type: 'colour', subtle: true, label: 'Wreath bow changed colour' },
    ],
  },
  {
    id: 'festival', name: 'Festival Rooftops', sub: 'Fireworks, lanterns, laundry', par: 170, paint: paintFestival,
    diffs: [
      { id: 'firework', x: 430, y: 96, r: 56, type: 'colour', label: 'The big firework turned teal' },
      { id: 'sign', x: 305, y: 404, r: 42, type: 'sign', label: 'Festival sign number changed' },
      { id: 'moon', x: 76, y: 70, r: 38, type: 'pattern', label: 'The moon filled in' },
      { id: 'cat', x: 128, y: 290, r: 34, type: 'missing', label: 'The rooftop cat slipped away' },
      { id: 'shirt', x: 240, y: 282, r: 36, type: 'colour', label: 'A laundry shirt changed colour' },
      { id: 'lanternGone', x: 430, y: 246, r: 38, type: 'missing', label: 'A paper lantern went missing' },
      { id: 'balloons', x: 560, y: 306, r: 48, type: 'extra', label: 'Balloons appeared over the roof' },
      { id: 'hat', x: 262, y: 252, r: 30, type: 'colour', subtle: true, label: "Guitarist's hat changed colour" },
      { id: 'smoke', x: 363, y: 268, r: 40, type: 'missing', subtle: true, label: 'Chimney smoke thinned out' },
      { id: 'tower', x: 518, y: 209, r: 42, type: 'pattern', subtle: true, label: 'Water-tower pattern: stripes to dots' },
    ],
  },
  {
    id: 'alpine', name: 'Alpine Ski Lodge', sub: 'Gondolas, skiers, fresh snow', par: 170, paint: paintAlpine,
    diffs: [
      { id: 'gondola', x: 452, y: 148, r: 44, type: 'colour', label: 'The gondola cabin turned violet' },
      { id: 'peakFlag', x: 302, y: 68, r: 32, type: 'missing', label: 'The summit flag vanished' },
      { id: 'sign', x: 168, y: 322, r: 44, type: 'sign', label: 'Lodge sign number changed' },
      { id: 'fox', x: 526, y: 452, r: 40, type: 'extra', label: 'A fox appeared in the snow' },
      { id: 'snowboard', x: 294, y: 432, altX: 58, altY: 432, r: 42, type: 'moved', label: 'The snowboard moved across the lodge' },
      { id: 'lamp', x: 356, y: 344, r: 34, type: 'missing', label: 'A slope lamp went dark' },
      { id: 'curtain', x: 118, y: 380, r: 36, type: 'pattern', subtle: true, label: 'Curtains turned polka-dot' },
      { id: 'smoke', x: 232, y: 240, r: 40, type: 'missing', subtle: true, label: 'Chimney smoke thinned out' },
      { id: 'skierHat', x: 468, y: 348, r: 30, type: 'colour', subtle: true, label: "Skier's hat changed colour" },
    ],
  },
  {
    id: 'oasis', name: 'Desert Oasis', sub: 'Camels, palms, sunset', par: 165, paint: paintOasis,
    diffs: [
      { id: 'tent', x: 472, y: 368, r: 56, type: 'pattern', label: 'Tent stripes became dots' },
      { id: 'saddle', x: 302, y: 368, r: 44, type: 'colour', label: 'Camel saddle blanket changed colour' },
      { id: 'dates', x: 168, y: 224, r: 36, type: 'missing', label: 'The date cluster vanished' },
      { id: 'sign', x: 96, y: 394, r: 38, type: 'sign', label: 'Oasis sign number changed' },
      { id: 'flamingo', x: 208, y: 440, r: 40, type: 'extra', label: 'A flamingo landed in the pond' },
      { id: 'bird', x: 430, y: 110, r: 32, type: 'missing', label: 'A desert bird flew away' },
      { id: 'jar', x: 525, y: 452, altX: 392, altY: 458, r: 38, type: 'moved', label: 'The tall clay jar moved' },
      { id: 'cactusFlower', x: 52, y: 302, r: 30, type: 'colour', subtle: true, label: 'Cactus flower changed colour' },
      { id: 'rug', x: 345, y: 474, r: 44, type: 'pattern', subtle: true, label: 'Rug diamonds became dots' },
    ],
  },
  {
    id: 'fair', name: 'Harvest Fairground', sub: 'Ferris wheel, prizes, popcorn', par: 175, paint: paintFair,
    diffs: [
      { id: 'cabin', x: 208, y: 102, r: 40, type: 'colour', label: 'Top ferris cabin turned teal' },
      { id: 'bulb', x: 458, y: 132, r: 34, type: 'missing', label: 'A string-light bulb went missing' },
      { id: 'balloons', x: 548, y: 168, r: 48, type: 'extra', label: 'Balloons appeared over the stalls' },
      { id: 'sign', x: 478, y: 284, r: 42, type: 'sign', label: 'Fair sign number changed' },
      { id: 'awning', x: 482, y: 354, r: 52, type: 'pattern', label: 'Stall awning: stripes to dots' },
      { id: 'pumpkin', x: 186, y: 440, r: 36, type: 'missing', label: 'The top pumpkin vanished' },
      { id: 'bucket', x: 300, y: 452, altX: 358, altY: 452, r: 34, type: 'moved', label: 'The popcorn bucket moved' },
      { id: 'hat', x: 366, y: 380, r: 30, type: 'colour', subtle: true, label: "Vendor's hat changed colour" },
    ],
  },
  {
    id: 'vineyard', name: 'Sunset Vineyard', sub: 'Windmill, vines, scarecrow', par: 175, paint: paintVineyard,
    diffs: [
      { id: 'sails', x: 110, y: 92, r: 52, type: 'colour', label: 'A windmill sail turned teal' },
      { id: 'sign', x: 478, y: 302, r: 44, type: 'sign', label: 'Vineyard sign number changed' },
      { id: 'hat', x: 300, y: 240, r: 38, type: 'colour', label: "Scarecrow's hat changed colour" },
      { id: 'grapes', x: 171, y: 450, r: 40, type: 'missing', label: 'A grape cluster vanished' },
      { id: 'barrel', x: 452, y: 452, r: 40, type: 'pattern', label: 'Barrel bands became gold dots' },
      { id: 'cat', x: 540, y: 414, r: 34, type: 'extra', label: 'A vineyard cat appeared' },
      { id: 'bird', x: 420, y: 80, r: 32, type: 'missing', label: 'A sunset bird flew away' },
      { id: 'crate', x: 210, y: 452, altX: 268, altY: 452, r: 42, type: 'moved', label: 'The grape crate moved' },
      { id: 'window', x: 490, y: 278, r: 30, type: 'missing', subtle: true, label: 'A farmhouse window went dark' },
    ],
  },
  {
    id: 'train', name: 'Steam Train Viaduct', sub: 'Steam, arches, river gorge', par: 175, paint: paintTrain,
    diffs: [
      { id: 'boiler', x: 150, y: 192, r: 46, type: 'colour', label: 'The boiler turned violet' },
      { id: 'sign', x: 96, y: 390, r: 46, type: 'sign', label: 'Line sign number changed' },
      { id: 'smoke', x: 92, y: 104, r: 48, type: 'missing', label: 'Steam puffs thinned out' },
      { id: 'goat', x: 548, y: 414, r: 42, type: 'extra', label: 'A goat appeared on the cliff' },
      { id: 'suitcase', x: 420, y: 452, altX: 478, altY: 452, r: 40, type: 'moved', label: 'The red suitcase moved' },
      { id: 'flag', x: 224, y: 132, r: 32, type: 'missing', label: 'The cab flag vanished' },
      { id: 'signal', x: 566, y: 194, r: 32, type: 'colour', label: 'The signal turned red' },
      { id: 'passenger', x: 300, y: 190, r: 30, type: 'missing', subtle: true, label: 'A passenger got off' },
      { id: 'roof', x: 408, y: 162, r: 38, type: 'pattern', subtle: true, label: 'Carriage roof gained gold dots' },
    ],
  },
  {
    id: 'aurora', name: 'Aurora Ice Rink', sub: 'Northern lights, skaters', par: 180, paint: paintAurora,
    diffs: [
      { id: 'aurora', x: 300, y: 76, r: 58, type: 'colour', label: 'The aurora turned violet-pink' },
      { id: 'sign', x: 512, y: 314, r: 44, type: 'sign', label: 'Rink sign number changed' },
      { id: 'penguin', x: 452, y: 428, r: 40, type: 'extra', label: 'A penguin joined the rink' },
      { id: 'scarf', x: 316, y: 362, r: 40, type: 'colour', label: "Centre skater's scarf changed colour" },
      { id: 'lantern', x: 238, y: 282, r: 34, type: 'missing', label: 'A string lantern went missing' },
      { id: 'sled', x: 120, y: 452, altX: 196, altY: 452, r: 44, type: 'moved', label: 'The sled slid across the ice' },
      { id: 'nose', x: 556, y: 406, r: 30, type: 'missing', subtle: true, label: 'Snowman lost its carrot nose' },
      { id: 'curtain', x: 88, y: 339, r: 32, type: 'pattern', subtle: true, label: 'Cabin curtains turned polka-dot' },
      { id: 'star', x: 452, y: 38, r: 30, type: 'missing', subtle: true, label: 'A constellation star went out' },
    ],
  },

];
