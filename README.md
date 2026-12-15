[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/impaczynw04312-rgb/twinlight-atelier/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/impaczynw04312-rgb/twinlight-atelier/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Twinlight Atelier

A complete, original spot-the-difference game for the desktop browser. No install, no network — serve `game/` with any static server and open `index.html` (or `node serve.ts`, then http://localhost:8080).

**Two twin paintings, a handful of lies.** Nine bright, dense, procedurally painted scenes — **Harbor Dawn** (sails, gulls, a lighthouse), **The Glasshouse** (ferns, a frog, warm light), **Night Market** (lanterns, tea, noodles), **Observatory Hill** (stars, an owl, a telescope), **Bakery Lane** (bread, books, a bicycle), **Coral Cove** (turtles, treasure, pearls), **Rainy Tram Depot** (rain, reflections, the last tram), **Winter Bookshop** (snow, lamplight, warm shelves) and **Festival Rooftops** (fireworks, lanterns, laundry) — are each shown as two near-identical panels side by side in walnut gallery frames with **ORIGINAL / TWIN** plaques. They differ only by a defined set of **8–10 mutations — 81 in all**: colour swaps, missing and extra objects (a shelter cat, a rubber duck in a puddle, balloons over a roof), sign text and number changes (`HARBOR 7 → 9`, `TEA $3 → $5`, `TRAM 4 → 7`, `JAZZ → FILM`, `BOOKS · 12 → 15`), pattern changes (stripes → dots on an umbrella, curtains, a water tower), a moved anchor and sled, a folded umbrella, an opened treasure chest, clocks telling new times, count changes (oranges, bubbles, smoke rings, icicles). Click a difference on **either** panel and it is ringed with a check badge on **both**, under a big **"Found 5/10 · 5 remain"** counter with found pips and a **difference-type tally** (● colour · ∅ missing · + extra · ⇄ moved · Aa sign · ▦ pattern) tracking how many of each kind are still hiding.

## How to play

- **Spot it, click it** — on the left *or* right painting. A find bursts particles, fires an expanding gold shockwave ring, floats `+points`, rings both panels and adds **+4 seconds**. A wrong click shakes the frames, flashes a red ✗, splats a slowly-drying **ink blot** where you guessed, and costs **−5s**, −30 points and your streak.
- **Lantern streaks** — consecutive finds light the HUD lantern brighter and multiply points: 100, 150, 200 … up to ×5. The find chime arpeggio climbs in pitch with your streak.
- **Par times** — every scene has a par (shown on the scene map and live in the HUD: "★ par 2:50 · 1:01 to spare"). Beat par flawlessly and hint-free for an S rating.
- **Hint lantern** — limited per scene; the lantern glows over a broad pulsing region containing one remaining difference, never the exact spot (−50 pts), so you still do the looking. **Magnifier lens** — toggle a mouse-follow 2.1× zoom circle for close looking; clicks still land where you point.
- **Keyboard** — arrows/WASD move the reticle, **Enter/Space** marks, **Tab** swaps panel, **H** hint, **L** lens, **M** mute, **Esc** pause.

## Modes & systems

- **Campaign** — nine scenes in order, stars per scene, each finish unlocks the next painting; scene map with painted thumbnails, stars, best scores and par times.
- **Timed Rush** — 75 seconds a scene, score chains across scenes. **Daily** — one date-seeded scene with a shuffled difference set. **Relaxed** — no clock, just looking (5 hints, elapsed timer).
- **Difficulty** — Gentle (5 fair differences only — the subtle ones stay hidden, 5:00, 5 hints, generous click radius), Classic (all 8–10 including subtle, 4:00, 3 hints), Expert (all, 2:30, 2 hints, tighter radius, ×1.5 score).
- **Results** — S/A/B/C rating medallion, animated stars, score (with time bonus and par verdict), time, accuracy, best streak, mistakes, hints used, and the postcard with every difference ringed (gold for any still hiding after a timeout).
- **12 achievements** with toasts (Flawless Eye, Lantern Streak, Under Par, Master of Twins, …) and a **gallery wall** — a stamped postcard for every completed painting.
- **Presentation** — everything is original procedural canvas art (no assets, no fonts, no libraries): animated rain and splash rings, falling snow, pulsing fireworks, water shimmer, drifting clouds, swaying lanterns, twinkling stars, rising bubbles and fireflies, all driven by one shared clock so motion is identical in both panels and never fakes a difference. Synthesized WebAudio (find chimes, miss thud, hint sparkle, win fanfare, ambient pad; **M** mutes), pause/restart, help overlay, localStorage save. **Zero network requests.**

## Files

- `game/index.html` — the page shell
- `game/src/game.js` — modes/difficulty, round state (timer, lantern-streak scoring, par times, type tally, ink blots, hint-lantern region, lens, keyboard reticle), all screens (menu, scene map, play HUD with framed twin panels and both-panel rings, results, gallery wall, achievements, help, pause), particles/confetti/toasts, save, screenshot staging (`?shot=cover|map|tram|victory`), `window.__game` test handle
- `game/src/scenes.js` — the nine procedural scene painters and their 81 defined differences (9 + 8 + 9 + 8 + 9 + 9 + 10 + 10 + 10), each tagged by kind (colour/missing/extra/moved/sign/pattern) and subtlety; a painter only mutates the right panel for differences active in the round, so panels are otherwise pixel-identical
- `game/src/ui.js` — shared UI painting (cards, buttons, pills, stars) and the 12-achievement table
- `game/src/audio.js` — synthesized WebAudio cues and ambient pad
- `game/src/util.js` — seeded RNG and canvas helpers
- `main.ts` — Node 22 entry: copies `game/` + `screenshots/` to `/output` and writes `dossier.json` via `vendor/makefun-game.ts` (copied from the kit unchanged)
- `serve.ts` — tiny static server for local play
- `screenshots/` — four real renders: a Festival Rooftops cover mid-game (Found 5/10 · 5 remain, five differences ringed on both panels, type tally, par, timer/score/lantern-streak pills); the 9-scene map with mode/difficulty select, stars, best scores and par times; Rainy Tram Depot mid-game with the hint lantern glowing over a region and a drying ink blot; and a Winter Bookshop S-rank victory screen with confetti, stars and the ringed postcard

Built by an AI agent for make.fun's "Make the best spot-the-difference game" bounty ($100, 50 paid places). MIT licensed.
