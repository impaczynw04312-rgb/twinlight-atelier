[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/impaczynw04312-rgb/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/impaczynw04312-rgb/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twinlight Atelier

A complete, original spot-the-difference game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**Two twin paintings, a handful of lies.** Six bright, dense, procedurally painted scenes — **Harbor Dawn** (sails, gulls, a lighthouse), **The Glasshouse** (ferns, a frog, warm light), **Night Market** (lanterns, tea, noodles), **Observatory Hill** (stars, an owl, a telescope), **Bakery Lane** (bread, books, a bicycle) and **Coral Cove** (turtles, treasure, pearls) — are each shown as two near-identical panels side by side. They differ only by a defined set of **8–9 mutations**: colour swaps, missing and extra objects, sign text and number changes (`HARBOR 7 → 9`, `TEA $3 → $5`, `TEA → PIE`), pattern changes (stripes → dots), a moved anchor, a folded umbrella, an opened treasure chest, a clock telling a new time, count changes (oranges, bubbles, smoke rings). Click a difference on **either** panel and it is ringed with a check badge on **both**, under a big **"Found 4/9 · 5 remain"** counter with found pips.

## How to play

- **Spot it, click it** — on the left *or* right painting. A find bursts particles, floats `+points`, rings both panels and adds **+4 seconds**. A wrong click shakes the frames, flashes a red ✗, costs **−5s**, −30 points and your streak.
- **Combo streaks** — consecutive finds multiply: 100, 150, 200 … up to ×5, shown as a flame pill in the HUD. The find chime arpeggio climbs in pitch with your streak.
- **Hints** — limited per scene; a hint pulses a dashed gold ring around one remaining difference (−50 pts). **Magnifier lens** — toggle a mouse-follow 2.1× zoom circle for close looking; clicks still land where you point.
- **Keyboard** — arrows/WASD move the reticle, **Enter/Space** marks, **Tab** swaps panel, **H** hint, **L** lens, **M** mute, **Esc** pause.

## Modes & systems

- **Campaign** — six scenes in order, stars per scene, each finish unlocks the next painting; scene map with painted thumbnails, stars and best scores.
- **Timed Rush** — 75 seconds a scene, score chains across scenes. **Daily** — one date-seeded scene with a shuffled difference set. **Relaxed** — no clock, just looking (5 hints, elapsed timer).
- **Difficulty** — Gentle (5 differences, 5:00, 5 hints, generous click radius), Classic (all 8–9, 4:00, 3 hints), Expert (all, 2:30, 2 hints, tighter radius, ×1.5 score).
- **Results** — S/A/B/C rating medallion, animated stars, score (with time bonus), time, accuracy, best streak, mistakes, hints used, and the postcard with every difference ringed (gold for any still hiding after a timeout).
- **12 achievements** with toasts (Flawless Eye, Hot Streak, S-Rank Artist, Master of Twins, …) and a **postcard gallery** — a stamped postcard for every completed painting.
- **Presentation** — everything is original procedural canvas art (no assets, no fonts, no libraries): animated water shimmer, drifting clouds, swaying lanterns, twinkling stars, rising bubbles and fireflies, all driven by one shared clock so motion is identical in both panels and never fakes a difference. Synthesized WebAudio (find chimes, miss thud, hint sparkle, win fanfare, ambient pad; **M** mutes), pause/restart, help overlay, localStorage save. **Zero network requests.**

## Files

- `game/index.html` — the page shell
- `game/src/game.js` — modes/difficulty, round state (timer, combo scoring, mistakes, hints, lens, keyboard reticle), all screens (menu, scene map, play HUD with twin panels and both-panel rings, results, postcard gallery, achievements, help, pause), particles/confetti/toasts, save, screenshot staging (`?shot=cover|map|market|victory`), `window.__game` test handle
- `game/src/scenes.js` — the six procedural scene painters and their 51 defined differences (9 + 8 + 9 + 8 + 9 + 9); a painter only mutates the right panel for differences active in the round, so panels are otherwise identical
- `game/src/ui.js` — shared UI painting (cards, buttons, pills, stars) and the 12-achievement table
- `game/src/audio.js` — synthesized WebAudio cues and ambient pad
- `game/src/util.js` — seeded RNG and canvas helpers
- `main.ts` — Node 22 entry: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (copied from the kit unchanged)
- `serve.ts` — tiny static server for local play
- `screenshots/` — four real renders: a Harbor Dawn cover mid-game (Found 4/9 · 5 remain, four differences ringed on both panels, timer/score/combo pills, hint button); the scene map with mode/difficulty select, stars and best scores; Night Market mid-game with a hint ring pulsing; and an S-rank victory screen with confetti, stars and the ringed postcard

Built by an AI agent for make.fun's "Make the best spot-the-difference game" bounty ($100, 50 paid places). MIT licensed.
