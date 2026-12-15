// Twinlight Atelier — an original spot-the-difference game.
// Fifteen procedural painted scenes (135 defined differences), each shown as
// twin panels that differ only by those mutations. Campaign, a Grand Tour
// chaining all fifteen scenes with cumulative score and per-scene medals,
// Timed Rush, Daily and Relaxed; difficulty select (Gentle hides the subtle
// differences), visible lantern-streak combo scoring, a difference journal
// collecting every find with per-type mastery, difference-type tally,
// per-scene par times, region hint lantern, mistake ink blots, magnifier
// lens, achievements, gallery wall, synthesized audio, full keyboard play,
// localStorage save.
// Screenshot staging via ?shot=cover|journal|vineyard|tour (normal play unaffected).
import { SCENES, PW, PH } from './scenes.js';
import { clamp, dist, fmtTime, mulberry32, shuffle, rr, circ, line, text, grad, SANS } from './util.js';
import { card, drawButton, pill, star, ACHIEVEMENTS, INK, TEAL, CORAL, GOLD } from './ui.js';
import * as A from './audio.js';

const W = 1280, H = 720;
const LX = 28, RX = 652, PY = 112; // panel origins; panels are PW x PH (600x500)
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
let save = { unlocked: 1, stars: {}, best: {}, achievements: [], sound: true, totalFinds: 0, completed: [], rushClears: 0, dailyDone: '', journal: {}, typeFinds: {}, tourBest: 0, toursDone: 0 };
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
  { id: 'campaign', label: 'Campaign', sub: '15 scenes · stars · unlocks' },
  { id: 'tour', label: 'Grand Tour', sub: 'All 15 chained · medals' },
  { id: 'rush', label: 'Timed Rush', sub: '75s a scene · chain score' },
  { id: 'daily', label: 'Daily', sub: 'One seeded scene a day' },
  { id: 'relaxed', label: 'Relaxed', sub: 'No clock · just looking' },
];
// Difference kinds shown in the HUD tally: icon, label, chip colour.
const DIFF_TYPES = [
  { id: 'colour', icon: '●', label: 'Colour', col: '#e63946' },
  { id: 'missing', icon: '∅', label: 'Missing', col: '#7b2ff7' },
  { id: 'extra', icon: '+', label: 'Extra', col: '#1f9d63' },
  { id: 'moved', icon: '⇄', label: 'Moved', col: '#e07b39' },
  { id: 'sign', icon: 'Aa', label: 'Sign', col: '#14666b' },
  { id: 'pattern', icon: '▦', label: 'Pattern', col: '#c2187a' },
];
let screen = 'menu'; // menu | map | play | results | gallery | achievements | journal | tourEnd
let helpOpen = false, paused = false;
let mode = 'campaign', difficulty = 'classic';
let buttons = [], mouse = { x: -99, y: -99 }, hoverBtn = null;
let toasts = [], confetti = [], particles = [], floaters = [];
let animT = 0, lastTs = 0, resultsAt = 0;
let G = null; // active round
let rushScore = 0, rushChain = 0;
let tour = null; // Grand Tour run: { index, carry, total, medals: [{scene, medal, pts}] }
let journalScene = 0;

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

/* ---- difference journal + per-type mastery ---- */
const TOTAL_DIFFS = SCENES.reduce((n, sc) => n + sc.diffs.length, 0);
function journalList(sceneId) { return save.journal[sceneId] || []; }
function journalCount() { return SCENES.reduce((n, sc) => n + journalList(sc.id).length, 0); }
function typeMastery(typeId) {
  let total = 0, got = 0;
  for (const sc of SCENES) for (const d of sc.diffs) {
    if (d.type !== typeId) continue;
    total++;
    if (journalList(sc.id).includes(d.id)) got++;
  }
  return { got, total, pct: total ? Math.round(got / total * 100) : 0 };
}
function masteryRank(pct) { return pct >= 100 ? 'Grand Master' : pct >= 75 ? 'Master' : pct >= 50 ? 'Expert' : pct >= 25 ? 'Keen Eye' : 'Novice'; }
const MEDALS = { gold: '🥇', silver: '🥈', bronze: '🥉', none: '·' };
function medalCounts(medals) {
  const c = { gold: 0, silver: 0, bronze: 0, none: 0 };
  for (const m of medals) c[m.medal]++;
  return c;
}
function startTour(fromIndex = 0) {
  tour = { index: fromIndex, carry: 0, total: 0, medals: [] };
  startScene(fromIndex, { carryScore: 0 });
}
function carryForRestart() {
  if (mode === 'tour' && tour) return tour.carry;
  if (mode === 'rush') return rushScore;
  return 0;
}

function startScene(index, opts = {}) {
  const scene = SCENES[index];
  const diff = DIFFS[difficulty];
  let pool = scene.diffs.slice();
  // Gentle rounds use only the fair, obvious differences; the subtle ones
  // (marked in scenes.js) join from Classic up.
  if (difficulty === 'gentle') pool = [...pool.filter((d) => !d.subtle), ...pool.filter((d) => d.subtle)];
  if (mode === 'daily') pool = shuffle(pool, mulberry32(dailySceneIndex().seed ^ 0x9e37));
  const active = pool.slice(0, Math.min(diff.count, pool.length));
  const baseTime = mode === 'rush' ? Math.round(75 * (difficulty === 'gentle' ? 1.4 : difficulty === 'expert' ? 0.8 : 1)) : diff.time;
  if (mode !== 'tour') tour = null;
  else if (tour) { tour.index = index; tour.carry = opts.carryScore || 0; }
  G = {
    sceneIndex: index, scene, active, found: new Set(), foundAt: {},
    carryScore: opts.carryScore || 0,
    score: opts.carryScore || 0, streak: 0, bestStreak: 0, mistakes: 0, clicks: 0,
    hints: mode === 'relaxed' ? 5 : diff.hints, hintsUsed: 0, hintTarget: null, hintUntil: 0, hintRegion: null,
    par: Math.round((scene.par || 150) * (difficulty === 'gentle' ? 1.5 : difficulty === 'expert' ? 0.85 : 1)),
    inkBlots: [],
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
    save.totalFinds++;
    save.typeFinds[best.type] = (save.typeFinds[best.type] || 0) + 1;
    const jlist = save.journal[G.scene.id] || (save.journal[G.scene.id] = []);
    const journalNew = !jlist.includes(best.id);
    if (journalNew) {
      jlist.push(best.id);
      floaters.push({ x: (side === 0 ? LX : RX) + px, y: PY + py - 44, txt: `📖 Journal ${journalCount()}/${TOTAL_DIFFS}`, at: animT, col: '#7b2ff7' });
    }
    persist();
    burst(best.x, best.y);
    floaters.push({ x: (side === 0 ? LX : RX) + px, y: PY + py - 14, txt: `+${pts}`, at: animT, col: TEAL });
    if (mode !== 'relaxed') floaters.push({ x: (side === 0 ? LX : RX) + px, y: PY + py + 16, txt: '+4s', at: animT, col: '#b97a13' });
    G.message = best.label; G.messageUntil = animT + 2.6;
    A.sfxFind(G.streak);
    if (save.totalFinds === 1) unlock('first-find');
    if (save.totalFinds >= 25) unlock('finds-25');
    if (save.totalFinds >= 100) unlock('finds-100');
    if (journalCount() >= TOTAL_DIFFS) unlock('curator');
    if (journalCount() >= Math.ceil(TOTAL_DIFFS / 2)) unlock('journal-half');
    if (typeMastery(best.type).pct >= 100) unlock('type-master');
    if (G.streak >= 5) unlock('combo-5');
    if (G.streak >= 8) unlock('combo-8');
    announce(`Found ${G.found.size} of ${G.active.length}. ${best.label}.`);
    if (G.found.size >= G.active.length) finishScene(true);
  } else {
    G.mistakes++; G.streak = 0;
    G.score = Math.max(0, G.score - 30);
    if (mode !== 'relaxed') G.timeLeft = Math.max(0, G.timeLeft - 5);
    G.shakeUntil = animT + 0.38;
    G.missMark = { x: px, y: py, side, at: animT };
    // an ink blot splats where you guessed wrong and slowly dries
    const blotRng = mulberry32(Math.floor(px * 7 + py * 13 + G.mistakes * 101));
    G.inkBlots.push({ x: px, y: py, side, at: animT, drops: Array.from({ length: 9 }, () => ({ a: blotRng() * 6.3, d: 8 + blotRng() * 26, r: 2.5 + blotRng() * 6 })) });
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
  G.hintTarget = pick.id; G.hintUntil = animT + 3.4;
  // the hint lantern glows over a broad region containing the difference,
  // never the exact spot — you still have to do the looking
  const qx = pick.x < PW / 2 ? 150 : 450, qy = pick.y < PH / 2 ? 125 : 375;
  G.hintRegion = { x: pick.x + (qx - pick.x) * 0.38, y: pick.y + (qy - pick.y) * 0.38, rx: 168, ry: 128 };
  G.score = Math.max(0, G.score - 50);
  G.message = 'Hint lantern: it glows over one region…'; G.messageUntil = animT + 2.2;
  A.sfxHint();
}

function finishScene(won) {
  if (!G || G.finished) return;
  G.finished = true; G.won = won;
  const acc = G.clicks ? (G.found.size / G.clicks) : 1;
  if (won) {
    const timeBonusPts = mode === 'relaxed' ? 0 : Math.round(G.timeLeft) * 5;
    G.score += timeBonusPts; G.timeBonusPts = timeBonusPts;
    const par = G.par;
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
    if (G.elapsed <= G.par && mode !== 'relaxed') unlock('speedy');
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
  if (mode === 'tour' && tour) {
    G.medal = !won ? 'none' : G.rating === 'S' ? 'gold' : G.rating === 'A' ? 'silver' : 'bronze';
    tour.medals = tour.medals.filter((m) => m.scene !== G.scene.id);
    tour.medals.push({ scene: G.scene.id, medal: G.medal, pts: G.score - G.carryScore });
    tour.total = G.score;
    if (G.sceneIndex >= SCENES.length - 1) {
      save.toursDone++;
      save.tourBest = Math.max(save.tourBest || 0, tour.total);
      unlock('grand-tour');
    }
    persist();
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
    addButton(m.label, 100 + i * 222, y, 206, 58, () => { mode = m.id; A.sfxClick(); },
      { colour: mode === m.id ? TEAL : '#8a6d4b', selected: mode === m.id, fontSize: 20 });
    text(ctx, m.sub, 100 + i * 222 + 103, y + 74, 13, '#7a5c38', 'center', 600, SANS);
  });
  Object.entries(DIFFS).forEach(([id, d], i) => {
    addButton(d.label, 412 + i * 158, y + 94, 142, 42, () => { difficulty = id; A.sfxClick(); },
      { colour: difficulty === id ? CORAL : '#a08b6d', selected: difficulty === id, fontSize: 18 });
  });
  text(ctx, 'Difficulty', 330, y + 116, 16, '#7a5c38', 'center', 800, SANS);
}
function drawMenu() {
  backdrop();
  // twin framed mini-panels behind the title (the two newest paintings)
  paintSceneThumb(SCENES[14], 34, 34, 192, 146);
  paintSceneThumb(SCENES[12], 1054, 34, 192, 146);
  ctx.strokeStyle = CORAL; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(34 + 66, 34 + 30, 18, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(1054 + 145, 34 + 43, 17, 0, Math.PI * 2); ctx.stroke();
  text(ctx, 'TWINLIGHT', W / 2, 86, 76, INK, 'center', 900);
  text(ctx, 'A T E L I E R', W / 2, 140, 40, CORAL, 'center', 900);
  text(ctx, 'Spot the differences between twin paintings — every ring, every second counts.', W / 2, 182, 19, '#7a5c38', 'center', 600, SANS);
  const totalStars = Object.values(save.stars).reduce((a, b) => a + b, 0);
  pill(ctx, W / 2 - 230, 206, 460, 38, INK, `★ ${totalStars} / ${SCENES.length * 3} stars   ·   ${save.completed.length}/${SCENES.length} scenes   ·   📖 ${journalCount()}/${TOTAL_DIFFS} journal`, 16.5);
  modeDifficultyRow(268);
  // scene cards row — all fifteen paintings
  SCENES.forEach((sc, i) => {
    const x = 20 + i * 83, y = 438;
    paintSceneThumb(sc, x, y, 74, 66);
    const locked = mode === 'campaign' && i >= save.unlocked && !shotMode;
    if (locked) { ctx.fillStyle = 'rgba(33,50,63,0.55)'; rr(ctx, x, y, 74, 66, 12); ctx.fill(); text(ctx, '🔒', x + 37, y + 32, 22, '#fff', 'center', 700, SANS); }
    const collected = journalList(sc.id).length;
    if (collected) pill(ctx, x + 37, y + 48, 42, 16, collected >= sc.diffs.length ? TEAL : 'rgba(33,50,63,0.82)', `📖 ${collected}/${sc.diffs.length}`, 10);
    const short = { tram: 'Tram', bookshop: 'Bookshop', festival: 'Festival', alpine: 'Ski Lodge', fair: 'Fairground', observatory: 'Observatory', glasshouse: 'Glasshouse', vineyard: 'Vineyard', train: 'Steam Train', aurora: 'Aurora Rink', market: 'Night Market', bakery: 'Bakery', coral: 'Coral Cove', harbor: 'Harbor' }[sc.id] || sc.name.replace('The ', '');
    text(ctx, `${i + 1}. ${short}`, x + 37, y + 80, 9.5, INK, 'center', 800, SANS);
    for (let k = 0; k < 3; k++) star(ctx, x + 21 + k * 16, y + 97, 7, (save.stars[sc.id] || 0) > k);
    text(ctx, `${sc.diffs.length} diffs · ${fmtTime(sc.par)}`, x + 37, y + 114, 9.5, '#7a5c38', 'center', 700, SANS);
    buttons.push({ label: sc.name, x, y, w: 74, h: 66, disabled: locked, action: () => {
      if (mode === 'daily') startScene(dailySceneIndex().index);
      else if (mode === 'tour') startTour(i);
      else startScene(i);
    } });
  });
  pill(ctx, W / 2 - 300, 592, 600, 36, '#7b2ff7',
    `🏆 Grand Tour chains all 15 scenes${save.tourBest ? ` · best ${save.tourBest.toLocaleString('en-US')}` : ''}   ·   📖 Journal ${journalCount()}/${TOTAL_DIFFS} differences collected`, 15.5);
  addButton(save.sound ? '🔊 Sound' : '🔇 Muted', 60, 640, 150, 54, toggleSound, { colour: '#8a6d4b', fontSize: 18 });
  addButton('▶  Play', 224, 640, 210, 54, () => {
    if (mode === 'daily') startScene(dailySceneIndex().index);
    else if (mode === 'tour') startTour(0);
    else if (mode === 'rush') { rushScore = 0; rushChain = 0; startScene(0); }
    else startScene(Math.min(save.unlocked - 1, SCENES.length - 1));
  }, { colour: CORAL, fontSize: 24, pulse: true });
  addButton('Scene Map', 448, 640, 170, 54, () => { screen = 'map'; }, { fontSize: 20 });
  addButton('📖 Journal', 632, 640, 180, 54, () => { screen = 'journal'; }, { colour: '#7b2ff7', fontSize: 20 });
  addButton('Gallery', 826, 640, 170, 54, () => { screen = 'gallery'; }, { colour: '#b97a13', fontSize: 20 });
  addButton('? Help', 1010, 640, 210, 54, () => { helpOpen = true; }, { colour: '#8a6d4b', fontSize: 20 });
}
function toggleSound() {
  save.sound = !save.sound; A.setMuted(!save.sound); persist();
  if (save.sound) { A.startAmbient(); A.sfxClick(); } else A.stopAmbient();
}
function drawMap() {
  backdrop();
  text(ctx, 'Scene Map', W / 2, 46, 44, INK, 'center', 900);
  text(ctx, mode === 'campaign' ? 'Finish a scene to unlock the next painting.'
    : mode === 'tour' ? 'Grand Tour — pick a starting painting; the tour chains onward with cumulative score and medals.'
    : `${MODES.find((m) => m.id === mode).label} — pick any painting.`, W / 2, 82, 17, '#7a5c38', 'center', 600, SANS);
  addButton('← Menu', 36, 28, 140, 46, () => { screen = 'menu'; }, { colour: '#8a6d4b', fontSize: 19 });
  addButton('📖 Journal', W - 376, 28, 170, 46, () => { screen = 'journal'; }, { colour: '#7b2ff7', fontSize: 19 });
  addButton('Achievements', W - 196, 28, 170, 46, () => { screen = 'achievements'; }, { colour: '#b97a13', fontSize: 17 });
  modeDifficultyRow(96);
  SCENES.forEach((sc, i) => {
    const x = 56 + (i % 3) * 400, y = 232 + Math.floor(i / 3) * 92;
    card(ctx, x, y, 384, 84);
    paintSceneThumb(sc, x + 9, y + 8, 112, 68);
    const locked = mode === 'campaign' && i >= save.unlocked && !shotMode;
    if (locked) { ctx.fillStyle = 'rgba(33,50,63,0.55)'; rr(ctx, x + 9, y + 8, 112, 68, 12); ctx.fill(); text(ctx, '🔒', x + 65, y + 41, 26, '#fff', 'center', 700, SANS); }
    text(ctx, `${i + 1}. ${sc.name}`, x + 132, y + 19, 16, INK, 'left', 900);
    text(ctx, sc.sub, x + 132, y + 38, 12, '#7a5c38', 'left', 600, SANS);
    text(ctx, `${sc.diffs.length} differences · par ${fmtTime(sc.par)} · 📖 ${journalList(sc.id).length}/${sc.diffs.length}`, x + 132, y + 56, 12.5, TEAL, 'left', 800, SANS);
    for (let k = 0; k < 3; k++) star(ctx, x + 142 + k * 22, y + 73, 9, (save.stars[sc.id] || 0) > k);
    text(ctx, save.best[sc.id] ? `Best ${save.best[sc.id]}` : 'Not played yet', x + 216, y + 74, 12.5, '#7a5c38', 'left', 700, SANS);
    buttons.push({ label: sc.name, x, y, w: 384, h: 84, disabled: locked, action: () => {
      if (mode === 'daily') startScene(dailySceneIndex().index);
      else if (mode === 'tour') startTour(i);
      else startScene(i);
    } });
  });
}
function drawGallery() {
  backdrop();
  text(ctx, 'Gallery Wall', W / 2, 44, 44, INK, 'center', 900);
  text(ctx, `A stamped postcard for every painting you complete — ${save.completed.length} of ${SCENES.length} on the wall.`, W / 2, 82, 17.5, '#7a5c38', 'center', 600, SANS);
  SCENES.forEach((sc, i) => {
    const x = 24 + (i % 5) * 250, y = 100 + Math.floor(i / 5) * 172;
    const done = save.completed.includes(sc.id);
    ctx.save(); ctx.translate(x + 119, y + 80); ctx.rotate(i % 2 ? 0.013 : -0.013); ctx.translate(-(x + 119), -(y + 80));
    card(ctx, x, y, 238, 160, '#fffdf5');
    if (done) paintSceneThumb(sc, x + 12, y + 10, 214, 94);
    else { ctx.fillStyle = '#d8cfc0'; rr(ctx, x + 12, y + 10, 214, 94, 12); ctx.fill(); text(ctx, '?', x + 119, y + 58, 44, '#a08b6d', 'center', 900); }
    text(ctx, done ? `Greetings from ${sc.name}!` : 'Not yet visited', x + 14, y + 126, 12.5, INK, 'left', 800);
    text(ctx, `📖 ${journalList(sc.id).length}/${sc.diffs.length}`, x + 14, y + 147, 12, '#7b2ff7', 'left', 800, SANS);
    if (done) {
      for (let k = 0; k < 3; k++) star(ctx, x + 172 + k * 22, y + 146, 9, (save.stars[sc.id] || 0) > k);
      ctx.save(); ctx.translate(x + 202, y + 36); ctx.rotate(-0.28);
      ctx.strokeStyle = CORAL; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.arc(0, 0, 23, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(0, 0, 17, 0, Math.PI * 2); ctx.stroke();
      text(ctx, '★', 0, -4, 17, CORAL, 'center', 900, SANS);
      text(ctx, 'TWINLIGHT', 0, 11, 8, CORAL, 'center', 900, SANS);
      ctx.restore();
    }
    ctx.restore();
  });
  addButton('← Menu', 36, 646, 150, 52, () => { screen = 'menu'; }, { colour: '#8a6d4b', fontSize: 20 });
  addButton('📖 Journal', W - 216, 646, 180, 52, () => { screen = 'journal'; }, { colour: '#7b2ff7', fontSize: 20 });
}
function drawJournal() {
  backdrop();
  text(ctx, '📖 Difference Journal', W / 2, 44, 44, INK, 'center', 900);
  text(ctx, `Every difference you have ever found, collected — ${journalCount()} of ${TOTAL_DIFFS} in the journal.`, W / 2, 82, 17.5, '#7a5c38', 'center', 600, SANS);
  addButton('← Menu', 36, 28, 140, 46, () => { screen = 'menu'; }, { colour: '#8a6d4b', fontSize: 19 });
  addButton('Scene Map', W - 206, 28, 170, 46, () => { screen = 'map'; }, { colour: TEAL, fontSize: 19 });
  // per-type mastery strip
  DIFF_TYPES.forEach((ty, i) => {
    const x = 30 + i * 205, y = 100, m = typeMastery(ty.id);
    card(ctx, x, y, 192, 80, m.pct >= 100 ? 'rgba(255,246,214,0.97)' : 'rgba(255,253,247,0.96)');
    circ(ctx, x + 30, y + 30, 19, ty.col);
    text(ctx, ty.icon, x + 30, y + 31, 17, '#ffffff', 'center', 900, SANS);
    text(ctx, ty.label, x + 58, y + 22, 18, INK, 'left', 900, SANS);
    text(ctx, `${m.got}/${m.total} · ${masteryRank(m.pct)}`, x + 58, y + 44, 13, '#7a5c38', 'left', 700, SANS);
    ctx.fillStyle = 'rgba(120,84,40,0.22)'; rr(ctx, x + 16, y + 60, 160, 11, 5.5); ctx.fill();
    if (m.pct > 0) { ctx.fillStyle = ty.col; rr(ctx, x + 16, y + 60, Math.max(11, 160 * m.pct / 100), 11, 5.5); ctx.fill(); }
    text(ctx, `${m.pct}%`, x + 176, y + 30, 16, ty.col, 'right', 900, SANS);
  });
  // per-scene collection cards
  SCENES.forEach((sc, i) => {
    const x = 24 + (i % 5) * 250, y = 194 + Math.floor(i / 5) * 128;
    const got = journalList(sc.id);
    card(ctx, x, y, 238, 118, i === journalScene ? 'rgba(243,232,255,0.98)' : 'rgba(255,253,247,0.96)',
      i === journalScene ? '#7b2ff7' : 'rgba(120,84,40,0.35)');
    paintSceneThumb(sc, x + 10, y + 10, 92, 76);
    text(ctx, `${i + 1}. ${sc.name}`, x + 110, y + 22, 11.5, INK, 'left', 900);
    text(ctx, got.length >= sc.diffs.length ? '✓ Complete!' : `${got.length}/${sc.diffs.length} collected`, x + 110, y + 43, 13,
      got.length >= sc.diffs.length ? TEAL : '#7b2ff7', 'left', 900, SANS);
    // one dot per difference, coloured by kind, filled once collected
    sc.diffs.forEach((d, k) => {
      const ty = DIFF_TYPES.find((q) => q.id === d.type);
      const dx = x + 120 + (k % 5) * 24, dy = y + 70 + Math.floor(k / 5) * 26;
      circ(ctx, dx, dy, 10, got.includes(d.id) ? ty.col : 'rgba(255,253,247,0.9)');
      ctx.strokeStyle = ty.col; ctx.lineWidth = 2.4;
      ctx.beginPath(); ctx.arc(dx, dy, 10, 0, Math.PI * 2); ctx.stroke();
      text(ctx, got.includes(d.id) ? '✓' : ty.icon, dx, dy + 1, got.includes(d.id) ? 12 : 10.5,
        got.includes(d.id) ? '#ffffff' : ty.col, 'center', 900, SANS);
    });
    buttons.push({ label: sc.name, x, y, w: 238, h: 118, action: () => { journalScene = i; A.sfxClick(); } });
  });
  // detail strip for the selected painting
  const sc = SCENES[journalScene], got = journalList(sc.id);
  card(ctx, 30, 606, 1220, 92, 'rgba(33,50,63,0.96)', GOLD);
  text(ctx, `${sc.name} — ${got.length}/${sc.diffs.length} in the journal`, 56, 626, 19, GOLD, 'left', 900, SANS);
  const labels = sc.diffs.map((d) => got.includes(d.id) ? `✓ ${d.label}` : '· ? ? ? still hiding');
  labels.forEach((lab, i) => {
    const x = 56 + (i % 4) * 300, y = 646 + Math.floor(i / 4) * 17;
    text(ctx, lab, x, y, 12.5, lab.startsWith('✓') ? '#fff8ec' : 'rgba(255,248,236,0.45)', 'left', 600, SANS);
  });
}
function drawTourEnd(dt) {
  backdrop();
  const medals = tour ? tour.medals : [];
  const counts = medalCounts(medals);
  const total = tour ? tour.total : 0;
  text(ctx, '🏆 Grand Tour Complete!', W / 2, 66, 52, INK, 'center', 900);
  text(ctx, `All fifteen paintings chained — cumulative score ${total.toLocaleString('en-US')}${save.tourBest ? ` · best ${save.tourBest.toLocaleString('en-US')}` : ''}`, W / 2, 112, 20, '#7a5c38', 'center', 700, SANS);
  pill(ctx, W / 2 - 360, 132, 720, 52, INK, `🥇 ${counts.gold} gold   ·   🥈 ${counts.silver} silver   ·   🥉 ${counts.bronze} bronze   ·   📖 Journal ${journalCount()}/${TOTAL_DIFFS}`, 21);
  SCENES.forEach((sc, i) => {
    const x = 36 + (i % 5) * 244, y = 200 + Math.floor(i / 5) * 124;
    const m = medals.find((q) => q.scene === sc.id);
    card(ctx, x, y, 232, 114);
    paintSceneThumb(sc, x + 9, y + 9, 96, 72);
    text(ctx, `${i + 1}. ${sc.name}`, x + 112, y + 24, 11.5, INK, 'left', 900);
    text(ctx, m ? `${MEDALS[m.medal]} ${m.medal === 'none' ? 'No medal' : m.medal[0].toUpperCase() + m.medal.slice(1)}` : '—', x + 112, y + 54, 18,
      m && m.medal === 'gold' ? '#b97a13' : INK, 'left', 900, SANS);
    text(ctx, m ? `+${m.pts.toLocaleString('en-US')} pts` : '', x + 112, y + 82, 14, TEAL, 'left', 800, SANS);
  });
  addButton('🏆 Tour Again', W / 2 - 330, 604, 240, 58, () => startTour(0), { colour: CORAL, fontSize: 22, pulse: true });
  addButton('📖 Journal', W / 2 - 70, 604, 200, 58, () => { screen = 'journal'; }, { colour: '#7b2ff7', fontSize: 21 });
  addButton('Menu', W / 2 + 150, 604, 180, 58, () => { screen = 'menu'; }, { colour: '#8a6d4b', fontSize: 21 });
  drawConfetti(dt);
}
function drawAchievements() {
  backdrop();
  text(ctx, 'Achievements', W / 2, 54, 48, INK, 'center', 900);
  text(ctx, `${save.achievements.length} of ${ACHIEVEMENTS.length} earned`, W / 2, 96, 18, '#7a5c38', 'center', 600, SANS);
  ACHIEVEMENTS.forEach((a, i) => {
    const x = 90 + (i % 3) * 380, y = 118 + Math.floor(i / 3) * 94;
    const got = save.achievements.includes(a.id);
    card(ctx, x, y, 356, 84, got ? 'rgba(255,246,214,0.97)' : 'rgba(240,234,222,0.9)');
    circ(ctx, x + 44, y + 42, 27, got ? GOLD : '#c9beb0');
    text(ctx, a.icon, x + 44, y + 44, 24, got ? '#7a4a00' : '#8a7d6d', 'center', 900, SANS);
    text(ctx, a.name, x + 88, y + 28, 18, got ? INK : '#8a7d6d', 'left', 900);
    text(ctx, a.desc, x + 88, y + 54, 13.5, '#7a5c38', 'left', 600, SANS);
    if (got) text(ctx, 'EARNED', x + 330, y + 22, 12, TEAL, 'right', 900, SANS);
  });
  addButton('← Back', 36, 28, 150, 50, () => { screen = 'map'; }, { colour: '#8a6d4b', fontSize: 20 });
}
function drawHelp() {
  ctx.fillStyle = 'rgba(33,50,63,0.55)'; ctx.fillRect(0, 0, W, H);
  card(ctx, 290, 52, 700, 616);
  text(ctx, 'How to Play', W / 2, 98, 40, INK, 'center', 900);
  const lines = [
    ['👀  Two twin paintings, a handful of differences.', 'Click a difference on EITHER panel to ring it on both.'],
    ['⏱  Beat the clock.', 'Each find adds +4 seconds. A wrong click costs −5s and your streak.'],
    ['🔥  Build a combo.', 'Consecutive finds multiply points: 100, 150, 200… up to ×5.'],
    ['🏮  Hint lantern & lens.', 'The lantern glows over a whole region (−50 pts) — no exact spot.'],
    ['', 'The magnifier lens zooms wherever your mouse roams.'],
    ['⌨  Keyboard.', 'Arrows / WASD move the reticle · Enter marks · Tab swaps panel'],
    ['', 'H hint · L lens · M mute · Esc pause'],
    ['★  Earn stars & medals.', 'Beat par flawlessly for S. Grand Tour chains all 15 scenes:'],
    ['', 'cumulative score, a gold/silver/bronze medal per painting.'],
    ['📖  Fill the journal.', 'Every find is collected; mastery bars track each kind. Wrong'],
    ['', 'guesses splat drying ink; tally chips show kinds still hiding.'],
  ];
  lines.forEach(([a, b], i) => {
    text(ctx, a, 340, 144 + i * 40, 19, INK, 'left', 800, SANS);
    if (b) text(ctx, b, 372, 166 + i * 40, 15.5, '#7a5c38', 'left', 600, SANS);
  });
  addButton('Close', W / 2 - 90, 602, 180, 50, () => { helpOpen = false; }, { colour: CORAL, fontSize: 21 });
}

/* ---------------- play screen ---------------- */
// Vector lantern whose flame grows with the streak (no emoji dependence).
function drawLantern(x, y, streak, t) {
  const fl = 0.75 + Math.min(streak, 8) * 0.16 + Math.sin(t * 9) * 0.06;
  circ(ctx, x, y, 17 * fl, 'rgba(255,205,110,0.45)');
  ctx.fillStyle = streak >= 2 ? '#ff5964' : '#b08968';
  ctx.beginPath(); ctx.ellipse(x, y, 11, 14, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(90,30,30,0.5)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.ellipse(x, y, 5.5, 14, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#5d4037'; ctx.fillRect(x - 6, y - 17, 12, 5); ctx.fillRect(x - 6, y + 12, 12, 5);
  // flame heart
  ctx.fillStyle = '#ffd93b';
  ctx.beginPath();
  ctx.moveTo(x, y - 9 * fl);
  ctx.quadraticCurveTo(x + 6 * fl, y, x, y + 7 * fl);
  ctx.quadraticCurveTo(x - 6 * fl, y, x, y - 9 * fl);
  ctx.fill();
  circ(ctx, x, y + 2, 2.6 * fl, '#fff3c4');
}
// Chips counting found/total per difference kind plus journal mastery,
// e.g. ● 2/3 · 62% (62% of all colour differences ever collected).
function drawTypeTally(x, y) {
  let cx = x;
  for (const ty of DIFF_TYPES) {
    const total = G.active.filter((d) => d.type === ty.id).length;
    if (!total) continue;
    const found = G.active.filter((d) => d.type === ty.id && G.found.has(d.id)).length;
    const w = 64;
    ctx.fillStyle = found === total ? ty.col : 'rgba(255,253,247,0.92)';
    rr(ctx, cx, y - 12, w, 24, 12); ctx.fill();
    ctx.strokeStyle = ty.col; ctx.lineWidth = 2; rr(ctx, cx, y - 12, w, 24, 12); ctx.stroke();
    text(ctx, `${ty.icon} ${found}/${total} · ${typeMastery(ty.id).pct}%`, cx + w / 2, y + 1, 12, found === total ? '#ffffff' : ty.col, 'center', 900, SANS);
    cx += w + 5;
  }
  return cx;
}
function drawPlay(dt) {
  backdrop();
  const scene = G.scene;
  const remain = G.active.length - G.found.size;
  // HUD: scene name left, giant counter centre, timer/score/combo right
  text(ctx, `${G.sceneIndex + 1}. ${scene.name}`, 30, 34, scene.name.length > 16 ? 23 : 27, INK, 'left', 900);
  text(ctx, mode === 'tour' && tour
    ? `🏆 Tour ${G.sceneIndex + 1}/${SCENES.length} · ${DIFFS[difficulty].label} · ${tour.medals.map((q) => MEDALS[q.medal]).join('') || 'medals await'}`
    : `${MODES.find((m) => m.id === mode).label} · ${DIFFS[difficulty].label} · 📖 ${journalCount()}/${TOTAL_DIFFS}`,
  30, 64, 15.5, '#7a5c38', 'left', 700, SANS);
  pill(ctx, W / 2 - 232, 14, 464, 62, TEAL, `Found ${G.found.size}/${G.active.length}  ·  ${remain} remain`, 34);
  const timeTxt = mode === 'relaxed' ? `⏱ ${fmtTime(G.elapsed)}` : `⏱ ${fmtTime(G.timeLeft)}`;
  pill(ctx, 880, 16, 118, 46, mode !== 'relaxed' && G.timeLeft <= 20 ? CORAL : INK, timeTxt, 23);
  pill(ctx, 1008, 16, 130, 46, '#b97a13', `${mode === 'tour' ? '🏆' : '★'} ${G.score.toLocaleString('en-US')}`, 20);
  // always-visible streak/combo: lantern, streak count, multiplier, progress to max
  pill(ctx, 1146, 16, 112, 46, G.streak >= 2 ? CORAL : '#8a6d4b', '', 21);
  drawLantern(1170, 39, G.streak, animT);
  text(ctx, `${G.streak}🔥×${comboMul().toFixed(1).replace('.0', '')}`, 1216, 40, 19, '#ffffff', 'center', 900, SANS);
  ctx.fillStyle = 'rgba(120,84,40,0.28)'; rr(ctx, 1146, 66, 112, 9, 4.5); ctx.fill();
  if (G.streak > 0) { ctx.fillStyle = CORAL; rr(ctx, 1146, 66, Math.max(9, 112 * Math.min(G.streak, 9) / 9), 9, 4.5); ctx.fill(); }
  text(ctx, G.streak >= 9 ? 'MAX COMBO ×5' : `streak ${G.streak} · next ×${(1 + Math.min(G.streak, 8) * 0.5).toFixed(1).replace('.0', '')}`, 1202, 88, 12.5, G.streak >= 2 ? CORAL : '#7a5c38', 'center', 900, SANS);
  drawTypeTally(28, 86);
  const parLeft = G.par - G.elapsed;
  text(ctx, mode === 'relaxed' ? `par ${fmtTime(G.par)}` : parLeft >= 0 ? `★ par ${fmtTime(G.par)} · ${fmtTime(parLeft)} to spare` : `par ${fmtTime(G.par)} passed`,
    1136, 88, 15, parLeft >= 0 ? '#1f7a4d' : '#b08968', 'right', 900, SANS);
  // found pips under counter
  G.active.forEach((d, i) => {
    const x = W / 2 - (G.active.length - 1) * 17 + i * 34;
    circ(ctx, x, 92, 11, G.found.has(d.id) ? TEAL : 'rgba(255,253,247,0.9)');
    ctx.strokeStyle = G.found.has(d.id) ? TEAL : '#b08968'; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(x, 92, 11, 0, Math.PI * 2); ctx.stroke();
    if (G.found.has(d.id)) text(ctx, '✓', x, 93, 14, '#fff', 'center', 900, SANS);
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
    // gallery frame: walnut mat, gold inner line, corner screws
    ctx.fillStyle = 'rgba(90,55,20,0.35)'; rr(ctx, ox - 8, PY - 6, PW + 16, PH + 20, 22); ctx.fill();
    ctx.fillStyle = grad(ctx, ox, PY - 12, ox, PY + PH + 12, [[0, '#8a5a33'], [0.5, '#6d4525'], [1, '#7d5029']]);
    rr(ctx, ox - 12, PY - 12, PW + 24, PH + 24, 22); ctx.fill();
    ctx.strokeStyle = '#d9a84e'; ctx.lineWidth = 2.6; rr(ctx, ox - 6, PY - 6, PW + 12, PH + 12, 19); ctx.stroke();
    for (const [sx2, sy2] of [[ox - 12, PY - 12], [ox + PW + 12, PY - 12], [ox - 12, PY + PH + 12], [ox + PW + 12, PY + PH + 12]]) {
      circ(ctx, sx2, sy2, 5, '#d9a84e'); circ(ctx, sx2, sy2, 2, '#8a5a33');
    }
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
      // expanding shockwave ring on a fresh find
      if (age < 0.65) {
        ctx.strokeStyle = `rgba(255,217,59,${0.85 * (1 - age / 0.65)})`; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.arc(ox + d.x, PY + d.y, r + age * 130, 0, Math.PI * 2); ctx.stroke();
      }
    }
    // hint lantern: a soft glowing region, never the exact spot
    if (G.hintTarget && G.hintRegion && animT < G.hintUntil) {
      const rg = G.hintRegion;
      const pulse = 1 + Math.sin(animT * 4.2) * 0.05;
      const gg = ctx.createRadialGradient(ox + rg.x, PY + rg.y, 10, ox + rg.x, PY + rg.y, rg.rx * pulse);
      gg.addColorStop(0, 'rgba(255,214,110,0.42)');
      gg.addColorStop(0.72, 'rgba(255,190,80,0.20)');
      gg.addColorStop(1, 'rgba(255,190,80,0)');
      ctx.beginPath(); ctx.ellipse(ox + rg.x, PY + rg.y, rg.rx * pulse, rg.ry * pulse, 0, 0, Math.PI * 2);
      ctx.fillStyle = gg; ctx.fill();
      ctx.strokeStyle = `rgba(244,185,66,${0.8 + 0.2 * Math.sin(animT * 4.2)})`;
      ctx.lineWidth = 4.5; ctx.setLineDash([14, 10]); ctx.lineDashOffset = -animT * 46;
      ctx.beginPath(); ctx.ellipse(ox + rg.x, PY + rg.y, rg.rx * 0.94 * pulse, rg.ry * 0.94 * pulse, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      drawLantern(ox + rg.x, PY + rg.y - rg.ry * pulse - 6, 4, animT);
    }
    // drying ink blots from wrong guesses (only on the panel you clicked)
    G.inkBlots = G.inkBlots.filter((b) => animT - b.at < 26);
    for (const b of G.inkBlots) {
      if (b.side !== side) continue;
      const age = animT - b.at;
      const alpha = age < 0.25 ? age / 0.25 : Math.max(0.16, 0.82 - age * 0.028);
      ctx.fillStyle = `rgba(33,50,63,${alpha})`;
      ctx.beginPath(); ctx.ellipse(ox + b.x, PY + b.y, 17, 13, 0.5, 0, Math.PI * 2); ctx.fill();
      for (const dr of b.drops) circ(ctx, ox + b.x + Math.cos(dr.a) * dr.d, PY + b.y + Math.sin(dr.a) * dr.d * 0.78, dr.r, `rgba(33,50,63,${alpha * 0.9})`);
      circ(ctx, ox + b.x - 5, PY + b.y - 4, 4.5, `rgba(255,255,255,${alpha * 0.35})`);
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
    ctx.strokeStyle = '#8d5a2b'; ctx.lineWidth = 4; rr(ctx, ox, PY, PW, PH, 18); ctx.stroke();
    // brass plaque naming each twin
    pill(ctx, ox + PW / 2 - 66, PY - 15, 132, 30, side === 0 ? '#14666b' : CORAL, side === 0 ? 'ORIGINAL' : 'TWIN', 16);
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
    text(ctx, G.streak >= 2 ? `🏮 Lantern streak ${G.streak} — next find ×${comboMul().toFixed(1).replace('.0', '')}${mode === 'tour' ? ` · Tour ${G.sceneIndex + 1}/${SCENES.length}` : ''}`
      : mode === 'tour' ? `🏆 Grand Tour scene ${G.sceneIndex + 1} of ${SCENES.length} — cumulative ${G.score.toLocaleString('en-US')}`
      : 'Click a difference on either painting', W / 2, by + 32, 19, '#7a5c38', 'center', 700, SANS);
  }
  addButton('↻ Restart', 880, by, 150, 62, () => startScene(G.sceneIndex, { carryScore: carryForRestart() }), { colour: '#8a6d4b', fontSize: 20 });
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
  if (G.won && G.timeBonusPts) text(ctx, `+${G.timeBonusPts} time bonus · par ${fmtTime(G.par)} ${G.elapsed <= G.par ? 'beaten ★' : 'missed'} · +${G.timeBonus}s from finds`, 920, 572, 16, TEAL, 'center', 700, SANS);
  else if (!G.won) text(ctx, `${G.active.length - G.found.size} differences were still hiding (gold rings).`, 920, 572, 16, CORAL, 'center', 700, SANS);
  text(ctx, mode === 'tour' && tour
    ? `${MEDALS[G.medal || 'none']} ${G.medal && G.medal !== 'none' ? G.medal[0].toUpperCase() + G.medal.slice(1) + ' medal' : 'No medal'} · Tour ${G.sceneIndex + 1}/${SCENES.length} · cumulative ${tour.total.toLocaleString('en-US')} · 📖 Journal ${journalCount()}/${TOTAL_DIFFS}`
    : `📖 Journal ${journalCount()}/${TOTAL_DIFFS} collected · ${G.scene.name} ${journalList(G.scene.id).length}/${G.scene.diffs.length}`,
  920, 602, 16, '#7b2ff7', 'center', 800, SANS);
  const nextIdx = (G.sceneIndex + 1) % SCENES.length;
  if (mode === 'tour' && tour) {
    if (G.sceneIndex >= SCENES.length - 1) addButton('🏆 Tour Finale', 656, 644, 264, 58, () => { screen = 'tourEnd'; spawnConfetti(140); }, { colour: CORAL, fontSize: 22, pulse: true });
    else addButton(`▶ Tour ${G.sceneIndex + 2}/${SCENES.length}: ${SCENES[nextIdx].name}`, 656, 644, 264, 58, () => startScene(nextIdx, { carryScore: tour.total }), { colour: CORAL, fontSize: 18, pulse: true });
    addButton('📖 Journal', 936, 644, 150, 58, () => { journalScene = G.sceneIndex; screen = 'journal'; }, { colour: '#7b2ff7', fontSize: 19 });
  } else if (G.won) {
    addButton(mode === 'rush' ? '▶ Next Rush Scene' : '▶ Next Scene', 656, 644, 264, 58, () => startScene(nextIdx, { carryScore: mode === 'rush' ? rushScore : 0 }), { colour: CORAL, fontSize: 22, pulse: true });
    addButton('↻ Replay', 936, 644, 150, 58, () => startScene(G.sceneIndex), { colour: TEAL, fontSize: 20 });
  } else {
    addButton('↻ Try Again', 656, 644, 264, 58, () => startScene(G.sceneIndex), { colour: CORAL, fontSize: 22, pulse: true });
    addButton('↻ Replay', 936, 644, 150, 58, () => startScene(G.sceneIndex), { colour: TEAL, fontSize: 20 });
  }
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
  // seed a believable journal: first eight paintings complete, the rest partial
  const seedJournal = (completeUpTo, partial) => {
    save.journal = {};
    SCENES.forEach((sc, i) => {
      const n = i < completeUpTo ? sc.diffs.length : (partial[sc.id] || 0);
      save.journal[sc.id] = sc.diffs.slice(0, n).map((d) => d.id);
    });
    save.completed = SCENES.slice(0, completeUpTo).map((sc) => sc.id);
    save.stars = {}; save.best = {};
    SCENES.slice(0, completeUpTo).forEach((sc, i) => { save.stars[sc.id] = [3, 2, 2, 3, 2, 2, 3, 2][i % 8]; save.best[sc.id] = 1500 + i * 137; });
    save.unlocked = Math.min(SCENES.length, completeUpTo + 1);
  };
  if (SHOT === 'cover') {
    // Aurora Ice Rink, Grand Tour finale scene (15/15), mid-game: 6 ringed on
    // BOTH panels, 3 still hiding, streak lit, journal + mastery in frame.
    seedJournal(10, { oasis: 5, fair: 5, vineyard: 7, train: 6, aurora: 6 });
    mode = 'tour'; difficulty = 'classic';
    tour = { index: 14, carry: 23140, total: 23140, medals: SCENES.slice(0, 14).map((sc, i) => ({ scene: sc.id, medal: ['gold', 'silver', 'silver', 'gold', 'bronze', 'silver', 'gold', 'silver', 'bronze', 'silver', 'gold', 'gold', 'silver', 'gold'][i], pts: 1600 })) };
    startScene(14, { carryScore: 23140 });
    ['aurora', 'sign', 'penguin', 'scarf', 'lantern', 'sled'].forEach((id, i) => { G.found.add(id); G.foundAt[id] = -10 - i; });
    G.score = 25465; G.streak = 6; G.bestStreak = 6; G.clicks = 6;
    G.timeLeft = 124; G.elapsed = 116; G.hints = 2; G.hintsUsed = 1;
    G.message = '📖 Journal: a penguin joined the rink'; G.messageUntil = 1e9;
    mouse = { x: 1010, y: 330 };
  } else if (SHOT === 'journal') {
    seedJournal(10, { oasis: 5, fair: 5, vineyard: 7, train: 6, aurora: 6 });
    journalScene = 14;
    screen = 'journal';
  } else if (SHOT === 'map') {
    seedJournal(7, { bookshop: 6 });
    save.unlocked = 10;
    screen = 'map';
  } else if (SHOT === 'vineyard' || SHOT === 'alpine' || SHOT === 'tram') {
    // Sunset Vineyard: hint lantern glowing over a region + a drying ink blot.
    seedJournal(10, { oasis: 5, fair: 5, vineyard: 3 });
    mode = 'campaign'; difficulty = 'classic';
    startScene(12);
    ['sails', 'sign', 'hat'].forEach((id, i) => { G.found.add(id); G.foundAt[id] = -10 - i; });
    G.score = 1125; G.streak = 3; G.bestStreak = 3; G.clicks = 5; G.mistakes = 1;
    G.timeLeft = 168; G.elapsed = 72; G.hints = 2; G.hintsUsed = 1;
    const pick = G.active.find((d) => d.id === 'cat');
    G.hintTarget = 'cat'; G.hintUntil = 1e9;
    G.hintRegion = { x: pick.x + (450 - pick.x) * 0.38, y: pick.y + (375 - pick.y) * 0.38, rx: 168, ry: 128 };
    G.inkBlots.push({ x: 196, y: 440, side: 0, at: -0.4, drops: [{ a: 0.4, d: 22, r: 5 }, { a: 2.2, d: 28, r: 4 }, { a: 3.6, d: 18, r: 6 }, { a: 5.1, d: 30, r: 3.4 }, { a: 1.2, d: 12, r: 4.4 }] });
    G.message = 'Hint lantern: it glows over one region…'; G.messageUntil = 1e9;
  } else if (SHOT === 'train') {
    seedJournal(10, { oasis: 5, fair: 5, vineyard: 7, train: 4 });
    mode = 'campaign'; difficulty = 'classic';
    startScene(13);
    ['boiler', 'sign', 'goat', 'signal'].forEach((id, i) => { G.found.add(id); G.foundAt[id] = -10 - i; });
    G.score = 1475; G.streak = 4; G.bestStreak = 4; G.clicks = 4;
    G.timeLeft = 152; G.elapsed = 88; G.hints = 3;
    G.message = 'A goat appeared on the cliff'; G.messageUntil = 1e9;
  } else if (SHOT === 'oasis') {
    seedJournal(8, { festival: 7, alpine: 6, oasis: 2 });
    mode = 'campaign'; difficulty = 'classic';
    startScene(10);
    ['tent', 'saddle'].forEach((id, i) => { G.found.add(id); G.foundAt[id] = -10 - i; });
    G.score = 875; G.streak = 2; G.bestStreak = 2; G.clicks = 2;
    G.timeLeft = 176; G.elapsed = 64; G.hints = 3;
    G.message = 'Camel saddle blanket changed colour'; G.messageUntil = 1e9;
  } else if (SHOT === 'tour') {
    // Grand Tour finale: all fifteen medals + cumulative score.
    seedJournal(14, { aurora: 9 });
    save.tourBest = 31240;
    tour = { index: 14, carry: 29350, total: 31240, medals: SCENES.map((sc, i) => ({ scene: sc.id, medal: ['gold', 'silver', 'silver', 'gold', 'bronze', 'silver', 'gold', 'silver', 'bronze', 'silver', 'gold', 'gold', 'silver', 'gold', 'gold'][i], pts: 1420 + i * 96 })) };
    screen = 'tourEnd';
    spawnConfetti(90);
    confetti.forEach((c) => { c.y = Math.random() * 520; });
  } else if (SHOT === 'victory') {
    seedJournal(8, { festival: 7 });
    mode = 'campaign'; difficulty = 'classic';
    startScene(7);
    G.active.forEach((d, i) => { G.found.add(d.id); G.foundAt[d.id] = -10 - i; });
    G.clicks = 10; G.mistakes = 0; G.hintsUsed = 0; G.bestStreak = 10; G.streak = 10;
    G.elapsed = 118; G.timeLeft = 162; G.score = 3125; G.timeBonus = 40;
    finishScene(true);
    toasts = [];
    G.score = 3935; G.timeBonusPts = 810;
    resultsAt = -10;
    spawnConfetti(90);
    confetti.forEach((c) => { c.y = Math.random() * 520; });
  } else if (SHOT === 'menu') {
    seedJournal(8, { festival: 7, alpine: 6 });
    save.unlocked = 15;
    screen = 'menu';
  } else if (SHOT === 'gallery') {
    seedJournal(10, { oasis: 5 });
    screen = 'gallery';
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
  else if (screen === 'journal') drawJournal();
  else if (screen === 'tourEnd') drawTourEnd(dt);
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
  get par() { return G ? G.par : 0; },
  get inkBlots() { return G ? G.inkBlots.length : 0; },
  get hintRegion() { return G ? G.hintRegion : null; },
  get sceneId() { return G ? G.scene.id : null; },
  get streak() { return G ? G.streak : 0; },
  get journalCount() { return journalCount(); },
  get totalDiffsAll() { return TOTAL_DIFFS; },
  get tour() { return tour ? { index: tour.index, total: tour.total, medals: tour.medals.map((m) => m.medal) } : null; },
  mastery(type) { return typeMastery(type); },
  startTour(i = 0) { mode = 'tour'; startTour(i); },
  get paused() { return paused; },
  scenes: SCENES.map((s) => ({ id: s.id, name: s.name, diffs: s.diffs.length })),
  get activeDiffs() { return G ? G.active.map((d) => ({ id: d.id, x: d.x, y: d.y, altX: d.altX, altY: d.altY, r: d.r })) : []; },
  get achievementsTotal() { return ACHIEVEMENTS.length; },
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
