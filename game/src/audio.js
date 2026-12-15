// Twinlight Atelier — synthesized WebAudio: no files, no network.
let ac = null, master = null, muted = false, ambientNodes = null;

export function setMuted(m) { muted = m; if (master) master.gain.value = m ? 0 : 0.5; }
export function isMuted() { return muted; }

function ctx() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ac = new AC();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.5;
    master.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(freq, t0, dur, type = 'sine', vol = 0.22, slideTo = null) {
  const c = ctx(); if (!c) return;
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(master);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
const now = () => { const c = ctx(); return c ? c.currentTime : 0; };

// Find chime: a rising arpeggio that climbs with the combo streak.
export function sfxFind(streak = 1) {
  const t = now(); if (!t) return;
  const base = 523.25 * Math.pow(2, Math.min(streak - 1, 8) / 12);
  [1, 1.25, 1.5, 2].forEach((m, i) => tone(base * m, t + i * 0.07, 0.34, 'triangle', 0.2));
  tone(base * 3, t + 0.28, 0.4, 'sine', 0.08);
}
export function sfxMiss() {
  const t = now(); if (!t) return;
  tone(140, t, 0.22, 'sine', 0.3, 70);
  tone(95, t, 0.26, 'triangle', 0.22, 55);
}
export function sfxHint() {
  const t = now(); if (!t) return;
  [1568, 2093, 2637].forEach((f, i) => tone(f, t + i * 0.06, 0.3, 'sine', 0.09));
}
export function sfxClick() { const t = now(); if (t) tone(880, t, 0.07, 'triangle', 0.08); }
export function sfxTick() { const t = now(); if (t) tone(1175, t, 0.06, 'square', 0.04); }
export function sfxWin() {
  const t = now(); if (!t) return;
  [523.25, 659.25, 783.99, 1046.5, 783.99, 1046.5, 1318.5].forEach((f, i) =>
    tone(f, t + i * 0.13, 0.5, 'triangle', 0.2));
  [261.6, 329.6, 392].forEach((f) => tone(f, t + 0.8, 1.1, 'sine', 0.1));
}
export function sfxLose() {
  const t = now(); if (!t) return;
  [392, 349.2, 311.1, 261.6].forEach((f, i) => tone(f, t + i * 0.18, 0.4, 'triangle', 0.16));
}
export function sfxStar(i) { const t = now(); if (t) tone(1046.5 * Math.pow(2, i * 4 / 12), t, 0.45, 'sine', 0.16); }

// Soft ambient pad (two detuned triangles through a slow LFO gain).
export function startAmbient() {
  const c = ctx(); if (!c || ambientNodes) return;
  const g = c.createGain(); g.gain.value = 0.0;
  g.gain.linearRampToValueAtTime(0.035, c.currentTime + 2);
  const lfo = c.createOscillator(), lfoG = c.createGain();
  lfo.frequency.value = 0.07; lfoG.gain.value = 0.015;
  lfo.connect(lfoG); lfoG.connect(g.gain); lfo.start();
  const oscs = [196, 294, 392.5].map((f) => {
    const o = c.createOscillator(); o.type = 'triangle'; o.frequency.value = f;
    o.connect(g); o.start(); return o;
  });
  g.connect(master);
  ambientNodes = { g, oscs, lfo };
}
export function stopAmbient() {
  if (!ambientNodes || !ac) return;
  const { g, oscs, lfo } = ambientNodes;
  g.gain.linearRampToValueAtTime(0, ac.currentTime + 0.6);
  setTimeout(() => { oscs.forEach((o) => { try { o.stop(); } catch (e) {} }); try { lfo.stop(); } catch (e) {} }, 700);
  ambientNodes = null;
}
