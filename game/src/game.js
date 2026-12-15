// Twinlight Atelier — an original spot-the-difference game.
// Six procedural painted scenes, each shown as twin panels that differ only
// by a defined set of mutations. Campaign / Timed Rush / Daily / Relaxed,
// difficulty select, combo scoring, hints, magnifier lens, achievements,
// postcard gallery, synthesized audio, full keyboard play, localStorage save.
// Screenshot staging via ?shot=cover|map|market|victory (normal play unaffected).
import { SCENES, PW, PH } from './scenes.js';
import { clamp, dist, fmtTime, mulberry32, shuffle, rr, circ, line, text, grad, SANS } from './util.js';
import { card, drawButton, pill, star, ACHIEVEMENTS, INK, TEAL, CORAL, GOLD } from './ui.js';
import * as A from './audio.js';

const W = 1280, H = 720;
const LX = 28, RX = 652, PY = 104; // panel origins; panels are PW x PH (600x500)
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');
const panelCanvases = [document.createElement('canvas'), document.createElement('canvas')];
panelCanvases.forEach((c) => { c.width = PW; c.height = PH; });

const params = new URLSearchParams(location.search);
const SHOT = params.get('shot');
const shotMode = !!SHOT;

/* ---------------- save ---------------- */
const SAVE_KEY = 'twinlight-atelier-v1';
let save = { unlocked: 1, stars: {}, best: {}, achievements: [], sound: true, totalFinds: 0, completed: [], rushClears: 0, dailyDone: '' };
try { const raw = localStorage.getItem(SAVE_KEY); if (raw) save = { ...save, ...JSON.parse(raw) }; } catch (e) { /* fresh save */ }
function persist() { if (shotMode) return; try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) { /* storage unavailable */ } }
A.setMuted(!save.sound);

/* ---------------- state ---------------- */
const DIFFS = {
  gentle: { label: 'Gentle', count: 5, time: 300, hints: 5, radius: 1.3, scoreMul: 1 },
  classic: { label: 'Classic', count: 99, time: 240, hints: 3, radius: 1, scoreMul: 1 },
  expert: { label: 'Expert', count: 99, time: 150, hints: 2, radius: 0.82, scoreMul: 1.5 },
};
const MODES = [
  { id: 'campaign', label: 'Campaign', sub: '6 scenes · stars · unlocks' },
  { id: 'rush', label: 'Timed Rush', sub: '75s a scene · chain score' },
  { id: 'daily', label: 'Daily', sub: 'One seeded scene a day' },
  { id: 'relaxed', label: 'Relaxed', sub: 'No clock · just looking' },
];
let screen = 'menu'; // menu | map | play | results | gallery | achievements
let helpOpen = false, paused = false;
let mode = 'campaign', difficulty = 'classic';
let buttons = [], mouse = { x: -99, y: -99 }, hoverBtn = null;
let toasts = [], confetti = [], particles = [], floaters = [];
let animT = 0, lastTs = 0, resultsAt = 0;
let G = null; // active round
let rushScore = 0, rushChain = 0;

function announce(msg) { if (statusEl) statusEl.textContent = msg; }
function toast(title, sub) { toasts.push({ title, sub, at: animT }); }
function unlock(id) {
  if (save.achievements.includes(id)) return;
  save.achievements.push(id); persist();
  const a = ACHIEVEMENTS.find((x) => x.id === id);
  if (a) toast(`Achievement · ${a.name}`, a.desc);
}

function dailySceneIndex() {
  const d = new Date();
  const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
  return { seed, index: Math.floor(mulberry32(seed)() * SCENES.length) };
}

function startScene(index, opts = {}) {
  const scene = SCENES[index];
  const diff = DIFFS[difficulty];
  let pool = scene.diffs.slice();
  if (mode === 'daily') pool = shuffle(pool, mulberry32(dailySceneIndex().seed ^ 0x9e37));
  const active = pool.slice(0, Math.min(diff.count, pool.length));
  const baseTime = mode === 'rush' ? Math.round(75 * (difficulty === 'gentle' ? 1.4 : difficulty === 'expert' ? 0.8 : 1)) : diff.time;
  G = {
    sceneIndex: index, scene, active, found: new Set(), foundAt: {},
    score: opts.carryScore || 0, streak: 0, bestStreak: 0, mistakes: 0, clicks: 0,
    hints: mode === 'relaxed' ? 5 : diff.hints, hintsUsed: 0, hintTarget: null, hintUntil: 0,
    timeLeft: baseTime, baseTime, elapsed: 0, lastTickSec: -1,
    lens: false, reticle: { x: PW / 2, y: PH / 2, side: 0, visible: false },
    shakeUntil: 0, missMark: null, message: '', messageUntil: 0,
    finished: false, won: false, rating: '', starsEarned: 0, timeBonus: 0,
  };
  paused = false; helpOpen = false;
  screen = 'play';
  announce(`${scene.name}: find ${active.length} differences.`);
}

function comboMul() { return 1 + Math.min(G.streak - 1, 8) * 0.5; }

function markAt(px, py, side) {
  if (!G || G.finished || paused || helpOpen) return;
  G.clicks++;
  const diff = DIFFS[difficulty];
  let best = null, bestD = 1e9;
  for (const d of G.active) {
    if (G.found.has(d.id)) continue;
    const dd = Math.min(dist(px, py, d.x, d.y), d.altX !== undefined ? dist(px, py, d.altX, d.altY) : 1e9);
    if (dd < bestD) { bestD = dd; best = d; }
  }
  if (best && bestD <= Math.max(best.r * diff.radius, 30)) {
    G.found.add(best.id); G.foundAt[best.id] = animT;
    G.streak++; G.bestStreak = Math.max(G.bestStreak, G.streak);
    const pts = Math.round(100 * comboMul() * diff.scoreMul);
    G.score += pts;
    if (mode !== 'relaxed') { G.timeLeft += 4; G.timeBonus += 4; }
    if (G.hintTarget === best.id) G.hintTarget = null;
    save.totalFinds++; persist();
    burst(best.x, best.y);
    floaters.push({ x: (side === 0 ? LX : RX) + px, y: PY + py - 14, txt: `+${pts}`, at: animT, col: TEAL });
    if (mode !== 'relaxed') floaters.push({ x: (side === 0 ? LX : RX) + px, y: PY + py + 16, txt: '+4s', at: animT, col: '#b97a13' });
    G.message = best.label; G.messageUntil = animT + 2.6;
    A.sfxFind(G.streak);
    if (save.totalFinds === 1) unlock('first-find');
    if (save.totalFinds >= 25) unlock('finds-25');
    if (G.streak >= 5) unlock('combo-5');
    announce(`Found ${G.found.size} of ${G.active.length}. ${best.label}.`);
    if (G.found.size >= G.active.length) finishScene(true);
  } else {
    G.mistakes++; G.streak = 0;
    G.score = Math.max(0, G.score - 30);
    if (mode !== 'relaxed') G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shakeUntil = animT + 0.38;
    G.missMark = { x: px, y: py, side, at: animT };
    G.message = mode === 'relaxed' ? 'Not there — keep looking.' : 'Not there! −5s';
    G.messageUntil = animT + 1.8;
    A.sfxMiss();
    announce(`Miss. ${G.active.length - G.found.size} differences remain.`);
    if (mode !== 'relaxed' && G.timeLeft <= 0) finishScene(false);
  }
}

function useHint() {
  if (!G || G.finished || paused) return;
  if (G.hints <= 0) { G.message = 'No hints left!'; G.messageUntil = animT + 1.6; return; }
  const remaining = G.active.filter((d) => !G.found.has(d.id));
  if (!remaining.length) return;
  const pick = remaining[Math.floor(Math.random() * remaining.length)];
  G.hints--; G.hintsUsed++;
  G.hintTarget = pick.id; G.hintUntil = animT + 3;
  G.score = Math.max(0, G.score - 50);
  G.message = 'Hint: watch the pulsing ring…'; G.messageUntil = animT + 2;
  A.sfxHint();
}

function finishScene(won) {
  if (!G || G.finished) return;
  G.finished = true; G.won = won;
  const acc = G.clicks ? (G.found.size / G.clicks) : 1;
  if (won) {
    const timeBonusPts = mode === 'relaxed' ? 0 : Math.round(G.timeLeft) * 5;
    G.score += timeBonusPts; G.timeBonusPts = timeBonusPts;
    const par = G.baseTime * 0.55;
    let grade = 0;
    if (G.mistakes === 0 && G.hintsUsed === 0 && G.elapsed <= par) grade = 3;
    else if (G.mistakes <= 2 && G.elapsed <= G.baseTime * 0.85) grade = 2;
    else if (G.mistakes <= 5) grade = 1;
    G.rating = ['C', 'B', 'A', 'S'][grade];
    G.starsEarned = grade === 3 ? 3 : grade === 2 ? 2 : 1;
    const id = G.scene.id;
    save.stars[id] = Math.max(save.stars[id] || 0, G.starsEarned);
    save.best[id] = Math.max(save.best[id] || 0, G.score);
    if (!save.completed.includes(id)) save.completed.push(id);
    save.unlocked = Math.max(save.unlocked, Math.min(SCENES.length, G.sceneIndex + 2));
    if (mode === 'rush') { rushScore = G.score; rushChain++; save.rushClears++; if (save.rushClears >= 3) unlock('rush-3'); }
    if (mode === 'daily') { save.dailyDone = new Date().toDateString(); unlock('daily'); }
    if (mode === 'relaxed') unlock('relaxed');
    if (G.mistakes === 0) unlock('flawless');
    if (G.hintsUsed === 0) unlock('no-hints');
    if (G.rating === 'S') unlock('s-rank');
    if (G.elapsed < 60 && mode !== 'relaxed') unlock('speedy');
    if (save.completed.length >= 3) unlock('three-scenes');
    if (save.completed.length >= SCENES.length) unlock('all-scenes');
    persist();
    A.sfxWin();
    for (let i = 0; i < 3; i++) setTimeout(() => A.sfxStar(i), 350 + i * 260);
    spawnConfetti(160);
  } else {
    G.rating = '—'; G.starsEarned = 0;
    A.sfxLose();
  }
  resultsAt = animT;
  screen = 'results';
  announce(won ? `Scene complete. Rating ${G.rating}.` : 'Time up.');
  void acc;
}

function burst(px, py) {
  const cols = ['#ffd93b', '#ff5964', '#4ecdc4', '#ff8fa3', '#95d5b2'];
  for (let i = 0; i < 26; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 130;
    particles.push({ x: px, y: py, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40, at: animT, life: 0.75, col: cols[i % cols.length], r: 2.5 + Math.random() * 3.5 });
  }
}
function spawnConfetti(n) {
  const cols = ['#ffd93b', '#ff5964', '#4ecdc4', '#ff8fa3', '#7b2ff7', '#95d5b2'];
  for (let i = 0; i < n; i++) {
    confetti.push({ x: Math.random() * W, y: -20 - Math.random() * 260, vx: (Math.random() - 0.5) * 60, vy: 90 + Math.random() * 130, rot: Math.random() * 6.3, vr: (Math.random() - 0.5) * 7, col: cols[i % cols.length], w: 7 + Math.random() * 7, h: 4 + Math.random() * 5, at: animT });
  }
}

/* ---------------- shared drawing ---------------- */
function backdrop() {
  ctx.fillStyle = grad(ctx, 0, 0, 0, H, [[0, '#fff3da'], [0.55, '#ffe7c4'], [1, '#ffd9ae']]);
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(190,130,60,0.13)';
  for (let x = 24; x < W; x += 48) for (let y = 20; y < H; y += 48) { ctx.beginPath(); ctx.arc(x + ((y / 48) % 2) * 24, y, 3, 0, Math.PI * 2); ctx.fill(); }
}
function addButton(label, x, y, w, h, action, opts = {}) {
  const b = { label, x, y, w, h, action, ...opts };
  buttons.push(b);
  drawButton(ctx, b, hoverBtn === b, animT);
  return b;
}
function paintSceneThumb(scene, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 12); ctx.clip();
  ctx.translate(x, y); ctx.scale(w / PW, h / PH);
  scene.paint(ctx, () => false, 3.2);
  ctx.restore();
  ctx.strokeStyle = 'rgba(120,84,40,0.45)'; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 12); ctx.stroke();
}
function drawToasts() {
  toasts = toasts.filter((t) => animT - t.at < 4.2);
  toasts.forEach((t, i) => {
    const age = animT - t.at, slide = Math.min(1, age * 4);
    const x = W - 356 * slide - 14, y = 16 + i * 76;
    card(ctx, x, y, 342, 66, 'rgba(33,50,63,0.95)', GOLD);
    text(ctx, '★ ' + t.title, x + 18, y + 22, 17, GOLD, 'left', 800, SANS);
    text(ctx, t.sub, x + 18, y + 46, 14.5, '#fff8ec', 'left', 600, SANS);
  });
}
function drawConfetti(dt) {
  confetti = confetti.filter((c) => c.y < H + 30);
  for (const c of confetti) {
    c.x += c.vx * dt + Math.sin(animT * 3 + c.rot) * 24 * dt; c.y += c.vy * dt; c.rot += c.vr * dt;
    ctx.save(); ctx.translate(c.x, c.y); ctx.rotate(c.rot);
    ctx.fillStyle = c.col; ctx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
    ctx.restore();
  }
}

/* ---------------- menu / map / gallery ---------------- */
function modeDifficultyRow(y) {
  MODES.forEach((m, i) => {
    addButton(m.label, 196 + i * 228, y, 212, 58, () => { mode = m.id; A.sfxClick(); },
      { colour: mode === m.id ? TEAL : '#8a6d4b', selected: mode === m.id, fontSize: 21 });
    text(ctx, m.sub, 196 + i * 228 + 106, y + 74, 13.5, '#7a5c38', 'center', 600, SANS);
  });
  Object.entries(DIFFS).forEach(([id, d], i) => {
    addButton(d.label, 412 + i * 158, y + 94, 142, 42, () => { difficulty = id; A.sfxClick(); },
      { colour: difficulty === id ? CORAL : '#a08b6d', selected: difficulty === id, fontSize: 18 });
  });
  text(ctx, 'Difficulty', 330, y + 116, 16, '#7a5c38', 'center', 800, SANS);
}
function drawMenu() {
  backdrop();
  // twin framed mini-panels behind the title
  paintSceneThumb(SCENES[0], 34, 34, 192, 146);
  paintSceneThumb(SCENES[2], 1054, 34, 192, 146);
  ctx.strokeStyle = CORAL; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(34 + 111, 34 + 88, 20, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1054 + 68, 34 + 33, 17, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'TWINLIGHT', W / 2, 86, 76, INK, 'center', 900);
  text(ctx, 'A T E L I E R', W / 2, 140, 40, CORAL, 'center', 900);
  text(ctx, 'Spot the differences between twin paintings — every ring, every second counts.', W / 2, 182, 19, '#7a5c38', 'center', 600, SANS);
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  pill(ctx, W / 2 - 190, 206, 380, 38, INK, `★ ${totalStars} / ${SCENES.length * 3} stars   ·   ${save.completed.length}/${SCENES.length} scenes complete`, 17);
  modeDifficultyRow(268);
  // scene cards row
  SCENES.forEach((s, i) => {
    const x = 64 + i * 196, y = 446;
    paintSceneThumb(s, x, y, 180, 128);
    const locked = mode === 'campaign' && i >= save.unlocked && !shotMode;
    if (locked) { ctx.fillStyle = 'rgba(33,50,63,0.55)'; rr(ctx, x, y, 180, 128, 12); ctx.fill(); text(ctx, '🔒', x + 90, y + 60, 34, '#fff', 'center', 700, SANS); }
    text(ctx, `${i + 1}. ${s.name}`, x + 90, y + 148, 16.5, INK, 'center', 800, SANS);
    for (let k = 0; k < 3; k++) star(ctx, x + 66 + k * 24, y + 170, 10, (save.stars[s.id] || 0) > k);
    buttons.push({ label: s.name, x, y, w: 180, h: 128, disabled: locked, action: () => { if (mode === 'daily') startScene(dailySceneIndex().index); else startScene(i); } });
  });
  addButton('▶  Play', W / 2 - 280, 640, 200, 54, () => {
    if (mode === 'daily') startScene(dailySceneIndex().index);
    else if (mode === 'rush') { rushScore = 0; rushChain = 0; startScene(0); }
    else startScene(Math.min(save.unlocked - 1, SCENES.length - 1));
  }, { colour: CORAL, fontSize: 24, pulse: true });
  addButton('Scene Map', W / 2 - 60, 640, 170, 54, () => { screen = 'map'; }, { fontSize: 20 });
  addButton('Gallery', W / 2 + 126, 640, 150, 54, () => { screen = 'gallery'; }, { colour: '#7b2ff7', fontSize: 20 });
  addButton(save.sound ? '🔊 Sound' : '🔇 Muted', 36, 640, 150, 54, toggleSound, { colour: '#8a6d4b', fontSize: 18 });
  addButton('? Help', W - 186, 640, 150, 54, () => { helpOpen = true; }, { colour: '#8a6d4b', fontSize: 20 });
}
function toggleSound() {
  save.sound = !save.sound; A.setMuted(!save.sound); persist();
  if (save.sound) { A.startAmbient(); A.sfxClick(); } else A.stopAmbient();
}
function drawMap() {
  backdrop();
  text(ctx, 'Scene Map', W / 2, 54, 48, INK, 'center', 900);
  text(ctx, mode === 'campaign' ? 'Finish a scene to unlock the next painting.' : `${MODES.find((m) => m.id === mode).label} — pick any painting.`, W / 2, 96, 18, '#7a5c38', 'center', 600, SANS);
  modeDifficultyRow(118);
  SCENES.forEach((s, i) => {
    const x = 74 + (i % 3) * 396, y = 280 + Math.floor(i / 3) * 180;
    card(ctx, x, y, 372, 172);
    paintSceneThumb(s, x + 12, y + 12, 172, 148);
    const locked = mode === 'campaign' && i >= save.unlocked && !shotMode;
    if (locked) { ctx.fillStyle = 'rgba(33,50,63,0.55)'; rr(ctx, x + 12, y + 12, 172, 148, 12); ctx.fill(); text(ctx, '🔒', x + 98, y + 84, 40, '#fff', 'center', 700, SANS); }
    text(ctx, `${i + 1}. ${s.name}`, x + 198, y + 34, 18.5, INK, 'left', 900);
    text(ctx, s.sub, x + 198, y + 58, 12.5, '#7a5c38', 'left', 600, SANS);
    text(ctx, `${s.diffs.length} differences`, x + 198, y + 82, 14.5, TEAL, 'left', 800, SANS);
    for (let k = 0; k < 3; k++) star(ctx, x + 212 + k * 30, y + 112, 13, (save.stars[s.id] || 0) > k);
    text(ctx, save.best[s.id] ? `Best ${save.best[s.id]}` : 'Not played yet', x + 198, y + 144, 14.5, '#7a5c38', 'left', 700, SANS);
    buttons.push({ label: s.name, x, y, w: 372, h: 172, disabled: locked, action: () => startScene(mode === 'daily' ? dailySceneIndex().index : i) });
  });
  addButton('← Menu', 36, 652, 150, 54, () => { screen = 'menu'; }, { colour: '#8a6d4b', fontSize: 20 });
  addButton('Achievements', W - 246, 652, 210, 54, () => { screen = 'achievements'; }, { colour: '#b97a13', fontSize: 19 });
}
function drawGallery() {
  backdrop();
  text(ctx, 'Postcard Gallery', W / 2, 54, 48, INK, 'center', 900);
  text(ctx, 'A postcard for every painting you have completed.', W / 2, 96, 18, '#7a5c38', 'center', 600, SANS);
  SCENES.forEach((s, i) => {
    const x = 74 + (i % 3) * 396, y = 128 + Math.floor(i / 3) * 252;
    const done = save.completed.includes(s.id);
    ctx.save(); ctx.translate(x + 186, y + 112); ctx.rotate(i % 2 ? 0.016 : -0.016); ctx.translate(-(x + 186), -(y + 112));
    card(ctx, x, y, 372, 224, '#fffdf5');
    if (done) paintSceneThumb(s, x + 16, y + 16, 340, 150);
    else { ctx.fillStyle = '#d8cfc0'; rr(ctx, x + 16, y + 16, 340, 150, 12); ctx.fill(); text(ctx, '?', x + 186, y + 92, 64, '#a08b6d', 'center', 900); }
    text(ctx, done ? `Greetings from ${s.name}!` : 'Not yet visited', x + 20, y + 190, 19, INK, 'left', 800);
    if (done) {
      for (let k = 0; k < 3; k++) star(ctx, x + 292 + k * 26, y + 190, 11, (save.stars[s.id] || 0) > k);
      ctx.strokeStyle = CORAL; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(x + 330, y + 44, 25, 0, Math.PI * 2); ctx.stroke();
      text(ctx, '★', x + 330, y + 44, 22, CORAL, 'center', 900, SANS);
    }
    ctx.restore();
  });
  addButton('← Menu', 36, 640, 150, 54, () => { screen = 'menu'; }, { colour: '#8a6d4b', fontSize: 20 });
}
function drawAchievements() {
  backdrop();
  text(ctx, 'Achievements', W / 2, 54, 48, INK, 'center', 900);
  text(ctx, `${save.achievements.length} of ${ACHIEVEMENTS.length} earned`, W / 2, 96, 18, '#7a5c38', 'center', 600, SANS);
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 90 + (i % 3) * 380, y = 128 + Math.floor(i / 3) * 118;
    const got = save.achievements.includes(a.id);
    card(ctx, x, y, 356, 102, got ? 'rgba(255,246,214,0.97)' : 'rgba(240,234,222,0.9)');
    circ(ctx, x + 48, y + 51, 32, got ? GOLD : '#c9beb0');
    text(ctx, a.icon, x + 48, y + 53, 28, got ? '#7a4a00' : '#8a7d6d', 'center', 900, SANS);
    text(ctx, a.name, x + 96, y + 34, 20, got ? INK : '#8a7d6d', 'left', 900);
    text(ctx, a.desc, x + 96, y + 64, 14.5, '#7a5c38', 'left', 600, SANS);
    if (got) text(ctx, 'EARNED', x + 330, y + 24, 12, TEAL, 'right', 900, SANS);
  });
  addButton('← Back', 36, 640, 150, 54, () => { screen = 'map'; }, { colour: '#8a6d4b', fontSize: 20 });
}
function drawHelp() {
  ctx.fillStyle = 'rgba(33,50,63,0.55)'; ctx.fillRect(0, 0, W, H);
  card(ctx, 290, 92, 700, 536);
  text(ctx, 'How to Play', W / 2, 140, 40, INK, 'center', 900);
  const lines = [
    ['👀  Two twin paintings, a handful of differences.', 'Click a difference on EITHER panel to ring it on both.'],
    ['⏱  Beat the clock.', 'Each find adds +4 seconds. A wrong click costs −5s and your streak.'],
    ['🔥  Build a combo.', 'Consecutive finds multiply points: 100, 150, 200… up to ×5.'],
    ['💡  Hints & lens.', 'Hint pulses a ring around one difference (−50 pts).'],
    ['', 'The magnifier lens zooms wherever your mouse roams.'],
    ['⌨  Keyboard.', 'Arrows / WASD move the reticle · Enter marks · Tab swaps panel'],
    ['', 'H hint · L lens · M mute · Esc pause'],
    ['★  Earn stars.', 'Fast, flawless, hint-free rounds earn S ratings and 3 stars.'],
  ];
  lines.forEach(([a, b], i) => {
    text(ctx, a, 340, 196 + i * 52, 20, INK, 'left', 800, SANS);
    if (b) text(ctx, b, 372, 222 + i * 52, 16.5, '#7a5c38', 'left', 600, SANS);
  });
  addButton('Close', W / 2 - 90, 556, 180, 50, () => { helpOpen = false; }, { colour: CORAL, fontSize: 21 });
}

/* ---------------- play screen ---------------- */
function drawPlay(dt) {
  backdrop();
  const scene = G.scene;
  const remain = G.active.length - G.found.size;
  // HUD: scene name left, giant counter centre, timer/score/combo right
  text(ctx, `${G.sceneIndex + 1}. ${scene.name}`, 30, 34, 27, INK, 'left', 900);
  text(ctx, `${MODES.find((m) => m.id === mode).label} · ${DIFFS[difficulty].label}`, 30, 64, 15.5, '#7a5c38', 'left', 700, SANS);
  pill(ctx, W / 2 - 232, 14, 464, 62, TEAL, `Found ${G.found.size}/${G.active.length}  ·  ${remain} remain`, 34);
  const timeTxt = mode === 'relaxed' ? `⏱ ${fmtTime(G.elapsed)}` : `⏱ ${fmtTime(G.timeLeft)}`;
  pill(ctx, 880, 16, 118, 46, mode !== 'relaxed' && G.timeLeft <= 20 ? CORAL : INK, timeTxt, 23);
  pill(ctx, 1008, 16, 130, 46, '#b97a13', `★ ${G.score}`, 22);
  pill(ctx, 1148, 16, 104, 46, G.streak >= 2 ? CORAL : '#8a6d4b', `🔥 ×${comboMul().toFixed(1).replace('.0', '')}`, 21);
  // found pips under counter
  G.active.forEach((d, i) => {
    const x = W / 2 - (G.active.length - 1) * 17 + i * 34;
    circ(ctx, x, 90, 11, G.found.has(d.id) ? TEAL : 'rgba(255,253,247,0.9)');
    ctx.strokeStyle = G.found.has(d.id) ? TEAL : '#b08968'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, 90, 11, 0, Math.PI * 2); ctx.stroke();
    if (G.found.has(d.id)) text(ctx, '✓', x, 91, 14, '#fff', 'center', 900, SANS);
  });
  // paint both panels offscreen (identical clock + seed => identical motion)
  const activeIds = new Set(G.active.map((d) => d.id));
  for (let side = 0; side < 2; side++) {
    const pc = panelCanvases[side].getContext('2d');
    pc.clearRect(0, 0, PW, PH);
    scene.paint(pc, (id) => side === 1 && activeIds.has(id), animT);
  }
  const shake = animT < G.shakeUntil ? Math.sin(animT * 70) * 7 * (G.shakeUntil - animT) : 0;
  for (let side = 0; side < 2; side++) {
    const ox = (side === 0 ? LX : RX) + shake;
    ctx.fillStyle = 'rgba(90,55,20,0.30)'; rr(ctx, ox + 4, PY + 7, PW, PH, 18); ctx.fill();
    ctx.save(); rr(ctx, ox, PY, PW, PH, 18); ctx.clip();
    ctx.drawImage(panelCanvases[side], ox, PY);
    // found rings on BOTH panels
    for (const d of G.active) {
      if (!G.found.has(d.id)) continue;
      const age = animT - (G.foundAt[d.id] || 0);
      const pop = age < 0.35 ? 1 + Math.sin(age / 0.35 * Math.PI) * 0.45 : 1;
      const r = Math.max(26, d.r * 0.82) * pop;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 8;
      ctx.beginPath(); ctx.arc(ox + d.x, PY + d.y, r, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = CORAL; ctx.lineWidth = 5;
      ctx.beginPath(); ctx.arc(ox + d.x, PY + d.y, r, 0, Math.PI * 2); ctx.stroke();
      circ(ctx, ox + d.x + r * 0.72, PY + d.y - r * 0.72, 12, TEAL);
      text(ctx, '✓', ox + d.x + r * 0.72, PY + d.y - r * 0.72 + 1, 15, '#fff', 'center', 900, SANS);
    }
    // hint pulse
    if (G.hintTarget && animT < G.hintUntil) {
      const d = G.active.find((x) => x.id === G.hintTarget);
      if (d) {
        const pr = 34 + Math.sin(animT * 7) * 12;
        ctx.strokeStyle = GOLD; ctx.lineWidth = 6; ctx.setLineDash([12, 9]);
        ctx.beginPath(); ctx.arc(ox + d.x, PY + d.y, pr, animT * 2.4, animT * 2.4 + Math.PI * 2); ctx.stroke();
        ctx.setLineDash([]);
        circ(ctx, ox + d.x, PY + d.y, 6, GOLD);
      }
    }
    // miss X
    if (G.missMark && G.missMark.side === side && animT - G.missMark.at < 0.8) {
      const m = G.missMark, a = 1 - (animT - m.at) / 0.8;
      ctx.strokeStyle = `rgba(230,57,70,${a})`; ctx.lineWidth = 7; ctx.lineCap = 'round';
      line(ctx, ox + m.x - 16, PY + m.y - 16, ox + m.x + 16, PY + m.y + 16, `rgba(230,57,70,${a})`, 7);
      line(ctx, ox + m.x + 16, PY + m.y - 16, ox + m.x - 16, PY + m.y + 16, `rgba(230,57,70,${a})`, 7);
    }
    // find particles (mirrored on both panels)
    for (const p of particles) {
      const age = animT - p.at; if (age > p.life) continue;
      const px2 = p.x + p.vx * age, py2 = p.y + p.vy * age + 160 * age * age;
      circ(ctx, ox + px2, PY + py2, p.r * (1 - age / p.life), p.col);
    }
    ctx.restore();
    ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; rr(ctx, ox, PY, PW, PH, 18); ctx.stroke();
    pill(ctx, ox + PW / 2 - 62, PY - 0, 124, 0, 'rgba(0,0,0,0)', '', 1); // spacer (no-op)
    text(ctx, side === 0 ? 'ORIGINAL' : 'TWIN', ox + PW / 2, PY + PH + 0, 1, 'rgba(0,0,0,0)', 'center', 700, SANS);
  }
  particles = particles.filter((p) => animT - p.at <= p.life);
  // keyboard reticle
  if (G.reticle.visible && !paused) {
    const ox = G.reticle.side === 0 ? LX : RX;
    const x = ox + G.reticle.x, y = PY + G.reticle.y;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = CORAL; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.arc(x, y, 24, 0, Math.PI * 2); ctx.stroke();
    line(ctx, x - 34, y, x - 14, y, CORAL, 3.4); line(ctx, x + 14, y, x + 34, y, CORAL, 3.4);
    line(ctx, x, y - 34, x, y - 14, CORAL, 3.4); line(ctx, x, y + 14, x, y + 34, CORAL, 3.4);
    circ(ctx, x, y, 3.4, CORAL);
  }
  // magnifier lens
  if (G.lens && !paused && mouse.x > 0) {
    const side = mouse.x < W / 2 ? 0 : 1;
    const ox = side === 0 ? LX : RX;
    const px = clamp(mouse.x - ox, 0, PW), py = clamp(mouse.y - PY, 0, PH);
    if (mouse.y >= PY && mouse.y <= PY + PH && mouse.x >= ox && mouse.x <= ox + PW) {
      const R = 92, zoom = 2.1;
      ctx.save();
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2); ctx.clip();
      ctx.fillStyle = '#fff'; ctx.fillRect(mouse.x - R, mouse.y - R, R * 2, R * 2);
      ctx.drawImage(panelCanvases[side], px - R / zoom, py - R / zoom, (R * 2) / zoom, (R * 2) / zoom, mouse.x - R, mouse.y - R, R * 2, R * 2);
      ctx.restore();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = INK; ctx.lineWidth = 4.5;
      ctx.beginPath(); ctx.arc(mouse.x, mouse.y, R, 0, Math.PI * 2); ctx.stroke();
      line(ctx, mouse.x + R * 0.72, mouse.y + R * 0.72, mouse.x + R * 1.25, mouse.y + R * 1.25, INK, 13);
      circ(ctx, mouse.x, mouse.y, 3, CORAL);
    }
  }
  // bottom bar
  const by = 622;
  addButton(`💡 Hint (${G.hints})`, 28, by, 196, 62, useHint, { colour: G.hints > 0 ? '#b97a13' : '#b8c2c9', fontSize: 23, pulse: G.hints > 0 && remain <= 2 });
  addButton(G.lens ? '🔍 Lens ON' : '🔍 Lens', 240, by, 176, 62, () => { G.lens = !G.lens; A.sfxClick(); }, { colour: G.lens ? CORAL : TEAL, fontSize: 22, selected: G.lens });
  // message / streak centre
  if (animT < G.messageUntil && G.message) {
    pill(ctx, W / 2 - 216, by + 4, 432, 54, 'rgba(33,50,63,0.94)', G.message, 19);
  } else {
    text(ctx, G.streak >= 2 ? `🔥 ${G.streak} in a row — next find ×${comboMul().toFixed(1).replace('.0', '')}` : 'Click a difference on either painting', W / 2, by + 32, 20, '#7a5c38', 'center', 700, SANS);
  }
  addButton('↻ Restart', 880, by, 150, 62, () => startScene(G.sceneIndex, { carryScore: mode === 'rush' ? rushScore : 0 }), { colour: '#8a6d4b', fontSize: 20 });
  addButton(paused ? '▶ Resume' : '⏸ Pause', 1044, by, 140, 62, () => { paused = !paused; }, { colour: INK, fontSize: 20 });
  addButton('Menu', 1196, by, 84, 62, () => { screen = 'menu'; paused = false; }, { colour: '#8a6d4b', fontSize: 18 });
  // floating score text
  floaters = floaters.filter((f) => animT - f.at < 1.15);
  for (const f of floaters) {
    const age = animT - f.at;
    ctx.globalAlpha = 1 - age / 1.15;
    text(ctx, f.txt, f.x, f.y - age * 52, 27, f.col, 'center', 900, SANS);
    ctx.globalAlpha = 1;
  }
  if (paused) {
    ctx.fillStyle = 'rgba(33,50,63,0.55)'; ctx.fillRect(0, 0, W, H);
    card(ctx, W / 2 - 220, 220, 440, 280);
    text(ctx, 'Paused', W / 2, 282, 46, INK, 'center', 900);
    text(ctx, `${scene.name} · Found ${G.found.size}/${G.active.length}`, W / 2, 330, 19, '#7a5c38', 'center', 700, SANS);
    addButton('▶ Resume', W / 2 - 130, 362, 260, 56, () => { paused = false; }, { colour: TEAL, fontSize: 23 });
    addButton('Scene Map', W / 2 - 130, 430, 260, 50, () => { paused = false; screen = 'map'; }, { colour: '#8a6d4b', fontSize: 20 });
  }
  void dt;
}

/* ---------------- results ---------------- */
function drawResults(dt) {
  backdrop();
  paintSceneThumb(G.scene, 56, 120, 520, 434);
  ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 5; rr(ctx, 56, 120, 520, 434, 16); ctx.stroke();
  // rings for every difference on the postcard
  for (const d of G.active) {
    const x = 56 + d.x * (520 / PW), y = 120 + d.y * (434 / PH);
    ctx.strokeStyle = G.found.has(d.id) ? CORAL : GOLD; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, Math.max(17, d.r * 0.7), 0, Math.PI * 2); ctx.stroke();
  }
  card(ctx, 616, 84, 608, 552);
  text(ctx, G.won ? 'Scene Complete!' : 'Time Up!', 920, 140, 46, INK, 'center', 900);
  text(ctx, `${G.scene.name} · ${MODES.find((m) => m.id === mode).label} · ${DIFFS[difficulty].label}`, 920, 182, 18, '#7a5c38', 'center', 700, SANS);
  // rating medallion
  circ(ctx, 730, 272, 58, G.rating === 'S' ? GOLD : G.rating === 'A' ? '#95d5b2' : G.rating === 'B' ? '#8ecae6' : '#d8cfc0');
  ctx.strokeStyle = 'rgba(90,55,20,0.4)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.arc(730, 272, 58, 0, Math.PI * 2); ctx.stroke();
  text(ctx, G.rating, 730, 276, 62, '#ffffff', 'center', 900);
  text(ctx, 'RATING', 730, 348, 14, '#7a5c38', 'center', 900, SANS);
  for (let k = 0; k < 3; k++) {
    const pop = clamp((animT - resultsAt - 0.35 - k * 0.26) * 4, 0, 1);
    star(ctx, 850 + k * 74, 272, 34, G.starsEarned > k, 0.4 + pop * 0.6);
  }
  const acc = G.clicks ? Math.round(G.found.size / G.clicks * 100) : 100;
  const rows = [
    ['Score', `${G.score}`], ['Time', fmtTime(G.elapsed)], ['Accuracy', `${acc}%`],
    ['Best streak', `🔥 ${G.bestStreak}`], ['Mistakes', `${G.mistakes}`], ['Hints used', `${G.hintsUsed}`],
  ];
  rows.forEach(([k, v], i) => {
    const x = 660 + (i % 3) * 196, y = 412 + Math.floor(i / 3) * 74;
    pill(ctx, x, y, 176, 58, i % 2 ? '#f3e5cd' : '#e2f2ee', '', 16);
    text(ctx, k.toUpperCase(), x + 88, y + 17, 12.5, '#7a5c38', 'center', 900, SANS);
    text(ctx, v, x + 88, y + 40, 24, INK, 'center', 900, SANS);
  });
  if (G.won && G.timeBonusPts) text(ctx, `Includes +${G.timeBonusPts} time bonus · +${G.timeBonus}s earned from finds`, 920, 572, 16, TEAL, 'center', 700, SANS);
  else if (!G.won) text(ctx, `${G.active.length - G.found.size} differences were still hiding (gold rings).`, 920, 572, 16, CORAL, 'center', 700, SANS);
  const nextIdx = (G.sceneIndex + 1) % SCENES.length;
  if (G.won) addButton(mode === 'rush' ? '▶ Next Rush Scene' : '▶ Next Scene', 656, 644, 264, 58, () => startScene(nextIdx, { carryScore: mode === 'rush' ? rushScore : 0 }), { colour: CORAL, fontSize: 22, pulse: true });
  else addButton('↻ Try Again', 656, 644, 264, 58, () => startScene(G.sceneIndex), { colour: CORAL, fontSize: 22, pulse: true });
  addButton('↻ Replay', 936, 644, 150, 58, () => startScene(G.sceneIndex), { colour: TEAL, fontSize: 20 });
  addButton('Map', 1100, 644, 124, 58, () => { screen = 'map'; }, { colour: '#8a6d4b', fontSize: 20 });
  drawConfetti(dt);
}

/* ---------------- input ---------------- */
function toGame(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top) / r.height * H };
}
canvas.addEventListener('pointermove', (e) => { mouse = toGame(e); });
canvas.addEventListener('pointerdown', (e) => {
  mouse = toGame(e);
  if (save.sound) A.startAmbient();
  const b = [...buttons].reverse().find((x) => !x.disabled && mouse.x >= x.x && mouse.x <= x.x + x.w && mouse.y >= x.y && mouse.y <= x.y + x.h);
  if (b) { b.action(); return; }
  if (screen === 'play' && !paused && !helpOpen) {
    for (let side = 0; side < 2; side++) {
      const ox = side === 0 ? LX : RX;
      if (mouse.x >= ox && mouse.x <= ox + PW && mouse.y >= PY && mouse.y <= PY + PH) {
        G.reticle = { x: mouse.x - ox, y: mouse.y - PY, side, visible: G.reticle.visible };
        markAt(mouse.x - ox, mouse.y - PY, side);
        return;
      }
    }
  }
});
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'm') { toggleSound(); return; }
  if (k === 'escape') {
    if (helpOpen) helpOpen = false;
    else if (screen === 'play') paused = !paused;
    else screen = 'menu';
    return;
  }
  if (screen !== 'play' || !G) {
    if ((k === 'enter' || k === ' ') && screen === 'menu') startScene(Math.min(save.unlocked - 1, SCENES.length - 1));
    return;
  }
  const step = e.shiftKey ? 52 : 19;
  const r = G.reticle;
  if (k === 'arrowleft' || k === 'a') { r.x = clamp(r.x - step, 8, PW - 8); r.visible = true; }
  else if (k === 'arrowright' || k === 'd') { r.x = clamp(r.x + step, 8, PW - 8); r.visible = true; }
  else if (k === 'arrowup' || k === 'w') { r.y = clamp(r.y - step, 8, PH - 8); r.visible = true; }
  else if (k === 'arrowdown' || k === 's') { r.y = clamp(r.y + step, 8, PH - 8); r.visible = true; }
  else if (k === 'tab') { e.preventDefault(); r.side = 1 - r.side; r.visible = true; }
  else if (k === 'enter' || k === ' ') { r.visible = true; markAt(r.x, r.y, r.side); }
  else if (k === 'h') useHint();
  else if (k === 'l') G.lens = !G.lens;
  else if (k === 'r') startScene(G.sceneIndex);
  else if (k === 'p') paused = !paused;
});

/* ---------------- screenshot staging ---------------- */
function stageShot() {
  if (!SHOT) return;
  if (SHOT === 'cover') {
    mode = 'campaign'; difficulty = 'classic';
    startScene(0);
    G.active.slice(0, 4).forEach((d, i) => { G.found.add(d.id); G.foundAt[d.id] = -10 - i; });
    G.score = 1450; G.streak = 3; G.bestStreak = 3; G.clicks = 4;
    G.timeLeft = 142; G.elapsed = 98; G.hints = 2; G.hintsUsed = 1;
    G.message = 'A gull flew away'; G.messageUntil = 1e9;
    mouse = { x: 1010, y: 330 };
  } else if (SHOT === 'map') {
    save.unlocked = 4;
    save.stars = { harbor: 3, glasshouse: 2, market: 2 };
    save.best = { harbor: 2140, glasshouse: 1680, market: 1925 };
    save.completed = ['harbor', 'glasshouse', 'market'];
    screen = 'map';
  } else if (SHOT === 'market') {
    mode = 'campaign'; difficulty = 'classic';
    startScene(2);
    ['lantern', 'moon', 'fruit'].forEach((id, i) => { G.found.add(id); G.foundAt[id] = -10 - i; });
    G.score = 980; G.streak = 2; G.bestStreak = 2; G.clicks = 4; G.mistakes = 1;
    G.timeLeft = 176; G.elapsed = 64; G.hints = 3;
    G.hintTarget = 'price'; G.hintUntil = 1e9;
    G.message = 'Hint: watch the pulsing ring…'; G.messageUntil = 1e9;
  } else if (SHOT === 'victory') {
    mode = 'campaign'; difficulty = 'classic';
    startScene(0);
    G.active.forEach((d, i) => { G.found.add(d.id); G.foundAt[d.id] = -10 - i; });
    G.clicks = 9; G.mistakes = 0; G.hintsUsed = 0; G.bestStreak = 9; G.streak = 9;
    G.elapsed = 96; G.timeLeft = 148; G.score = 2650; G.timeBonus = 36;
    finishScene(true);
    toasts = [];
    G.score = 3390; G.timeBonusPts = 740;
    resultsAt = -10;
    spawnConfetti(90);
    confetti.forEach((c) => { c.y = Math.random() * 520; });
  } else if (SHOT === 'menu') {
    screen = 'menu';
  }
}

/* ---------------- main loop ---------------- */
function resize() {
  const scale = Math.min(window.innerWidth / W, window.innerHeight / H);
  canvas.width = W; canvas.height = H;
  canvas.style.width = `${Math.floor(W * scale)}px`;
  canvas.style.height = `${Math.floor(H * scale)}px`;
}
window.addEventListener('resize', resize);
resize();
stageShot();

let shotFrames = 0;
function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0.016);
  lastTs = ts;
  animT += dt;
  if (screen === 'play' && G && !G.finished && !paused && !helpOpen && !shotMode) {
    G.elapsed += dt;
    if (mode !== 'relaxed') {
      G.timeLeft -= dt;
      const sec = Math.ceil(G.timeLeft);
      if (sec <= 10 && sec > 0 && sec !== G.lastTickSec) { G.lastTickSec = sec; A.sfxTick(); }
      if (G.timeLeft <= 0) { G.timeLeft = 0; finishScene(false); }
    }
  }
  buttons = [];
  if (screen === 'menu') drawMenu();
  else if (screen === 'map') drawMap();
  else if (screen === 'play') drawPlay(dt);
  else if (screen === 'results') drawResults(dt);
  else if (screen === 'gallery') drawGallery();
  else if (screen === 'achievements') drawAchievements();
  if (helpOpen) drawHelp();
  drawToasts();
  hoverBtn = [...buttons].reverse().find((b) => !b.disabled && mouse.x >= b.x && mouse.x <= b.x + b.w && mouse.y >= b.y && mouse.y <= b.y + b.h) || null;
  canvas.style.cursor = hoverBtn ? 'pointer' : (screen === 'play' ? 'crosshair' : 'default');
  if (shotMode && ++shotFrames === 3) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

/* ---------------- debug / test handle ---------------- */
window.__game = {
  get screen() { return screen; },
  get buttons() { return buttons; },
  get foundCount() { return G ? G.found.size : 0; },
  get totalDiffs() { return G ? G.active.length : 0; },
  get mistakes() { return G ? G.mistakes : 0; },
  get score() { return G ? G.score : 0; },
  get hints() { return G ? G.hints : 0; },
  get sceneId() { return G ? G.scene.id : null; },
  get paused() { return paused; },
  scenes: SCENES.map((s) => ({ id: s.id, name: s.name, diffs: s.diffs.length })),
  startScene(i) { startScene(i); },
  setMode(m, d) { mode = m; if (d) difficulty = d; },
  useHint,
  diffScreenPos(side = 0) {
    if (!G) return null;
    const d = G.active.find((x) => !G.found.has(x.id));
    if (!d) return null;
    return { x: (side === 0 ? LX : RX) + d.x, y: PY + d.y, id: d.id };
  },
  wrongPos() {
    // a panel point far from every active difference
    for (let y = 40; y < PH; y += 20) for (let x = 40; x < PW; x += 20) {
      if (G.active.every((d) => dist(x, y, d.x, d.y) > d.r + 46 && (d.altX === undefined || dist(x, y, d.altX, d.altY) > d.r + 46))) {
        return { x: LX + x, y: PY + y };
      }
    }
    return { x: LX + 30, y: PY + 30 };
  },
  completeScene() {
    if (!G) return;
    G.active.forEach((d) => { if (!G.found.has(d.id)) { G.found.add(d.id); G.foundAt[d.id] = animT; } });
    G.clicks = Math.max(G.clicks, G.active.length);
    finishScene(true);
  },
};
