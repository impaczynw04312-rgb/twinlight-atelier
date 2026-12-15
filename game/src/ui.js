// Twinlight Atelier — shared UI painting helpers + achievement table.
import { rr, text, SANS } from './util.js';

export const INK = '#21323f';
export const TEAL = '#0f766e';
export const CORAL = '#e63946';
export const GOLD = '#f4b942';
export const CREAM = '#fff8ec';

export function card(ctx, x, y, w, h, fill = 'rgba(255,253,247,0.96)', stroke = 'rgba(120,84,40,0.35)') {
  ctx.fillStyle = 'rgba(90,55,20,0.18)'; rr(ctx, x + 3, y + 5, w, h, 16); ctx.fill();
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, 16); ctx.fill();
  ctx.strokeStyle = stroke; ctx.lineWidth = 2; rr(ctx, x, y, w, h, 16); ctx.stroke();
}

export function drawButton(ctx, b, hover, t) {
  const { x, y, w, h } = b;
  const base = b.disabled ? '#b8c2c9' : (b.colour || TEAL);
  ctx.fillStyle = 'rgba(60,35,10,0.25)'; rr(ctx, x, y + 4, w, h, 13); ctx.fill();
  ctx.fillStyle = base; rr(ctx, x, y + (hover && !b.disabled ? -2 : 0), w, h, 13); ctx.fill();
  if (b.selected) {
    ctx.strokeStyle = GOLD; ctx.lineWidth = 4;
    rr(ctx, x - 3, y - 3 + (hover ? -2 : 0), w + 6, h + 6, 16); ctx.stroke();
  } else {
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.6;
    rr(ctx, x + 2, y + 2 + (hover && !b.disabled ? -2 : 0), w - 4, h - 4, 11); ctx.stroke();
  }
  if (b.pulse && !b.disabled) {
    ctx.strokeStyle = `rgba(244,185,66,${0.55 + 0.4 * Math.sin(t * 5)})`; ctx.lineWidth = 3.4;
    rr(ctx, x - 5, y - 5, w + 10, h + 10, 17); ctx.stroke();
  }
  text(ctx, b.label, x + w / 2, y + h / 2 + 1 + (hover && !b.disabled ? -2 : 0),
    b.fontSize || 19, b.disabled ? '#eef3f6' : (b.ink || '#ffffff'), 'center', 800, SANS);
  if (b.sub) text(ctx, b.sub, x + w / 2, y + h - 13, 12.5, 'rgba(255,255,255,0.88)', 'center', 600, SANS);
}

export function pill(ctx, x, y, w, h, fill, label, size = 20, ink = '#ffffff') {
  ctx.fillStyle = 'rgba(60,35,10,0.22)'; rr(ctx, x, y + 3, w, h, h / 2); ctx.fill();
  ctx.fillStyle = fill; rr(ctx, x, y, w, h, h / 2); ctx.fill();
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, ink, 'center', 800, SANS);
}

export function star(ctx, x, y, r, filled, pop = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 ? r * 0.46 : r;
    const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? GOLD : 'rgba(140,150,160,0.35)'; ctx.fill();
  ctx.strokeStyle = filled ? '#c07f13' : 'rgba(120,130,140,0.5)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.restore();
}

export const ACHIEVEMENTS = [
  { id: 'first-find', icon: '◎', name: 'First Spot', desc: 'Find your first difference' },
  { id: 'combo-5', icon: '🏮', name: 'Lantern Streak', desc: 'Reach a 5-find lantern streak' },
  { id: 'flawless', icon: '✦', name: 'Flawless Eye', desc: 'Finish a scene with no mistakes' },
  { id: 's-rank', icon: 'S', name: 'S-Rank Artist', desc: 'Earn an S rating on any scene' },
  { id: 'three-scenes', icon: '▦', name: 'Gallery Regular', desc: 'Complete 3 different scenes' },
  { id: 'all-scenes', icon: '♛', name: 'Master of Twins', desc: 'Complete all 15 scenes' },
  { id: 'no-hints', icon: '👁', name: 'Unaided', desc: 'Finish a scene without hints' },
  { id: 'speedy', icon: '⚡', name: 'Under Par', desc: 'Finish a scene inside its par time' },
  { id: 'daily', icon: '☀', name: 'Daily Devotee', desc: 'Complete a Daily scene' },
  { id: 'finds-25', icon: '✿', name: 'Keen Collector', desc: 'Find 25 differences in total' },
  { id: 'rush-3', icon: '⏱', name: 'Rush Hour', desc: 'Clear 3 Timed Rush scenes' },
  { id: 'relaxed', icon: '🍵', name: 'Slow Looking', desc: 'Finish a Relaxed scene' },
  { id: 'grand-tour', icon: '🏆', name: 'Grand Tourist', desc: 'Chain all 15 scenes in a Grand Tour' },
  { id: 'journal-half', icon: '📖', name: 'Journal Keeper', desc: 'Collect half of all 135 differences' },
  { id: 'type-master', icon: '✿', name: 'Kindred Eye', desc: 'Collect every difference of one kind' },
  { id: 'combo-8', icon: '🔥', name: 'Blazing Lantern', desc: 'Reach an 8-find lantern streak' },
  { id: 'finds-100', icon: '💯', name: 'Century Eye', desc: 'Find 100 differences in total' },
  { id: 'curator', icon: '🖼', name: 'Grand Curator', desc: 'Collect all 135 journal differences' },
];
