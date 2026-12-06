# warung-senja

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/Putra2230/warung-senja/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/Putra2230/warung-senja/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**Warung Senja — Kacamata Pak Darto** is a complete, original point-and-click game for the make.fun best-point-and-click-game bounty. In a small coffee warung at the edge of the rice fields at dusk, in West Java, Rara the young owner must help her regular — Pak Darto, a retired teacher — find his missing reading glasses before he goes home, so he can read the letter from his son. Talk to him, search the counter drawer for the small key, unlock the wooden box on the spice shelf, and hand him the glasses. He remembers everything you have done: his lines change after each step. A painted dusk scene, four working hotspots, an inventory strip, Indonesian dialogue, and synthesised WebAudio sounds (clicks, pickup, success, quiet crickets) — all in static files, no network request at runtime.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 — or open `game/index.html` directly in desktop Chrome.

## Controls

- **Mouse** — click hotspots, dialogue, and inventory items
- **Tab / arrow keys** — move the focus between hotspots
- **Enter / Space** — activate the focused hotspot or advance dialogue
- **I** — cycle the selected inventory item · **Esc / P** — pause · **M** — mute · **R** — restart

## How it is built

- `game/` — the game as static files: `index.html` plus ES modules under `src/` (config, seeded RNG, input, synthesised WebAudio sounds, dialogue, inventory, world rules, renderer, screenshot scenes). No libraries, no CDN, no build step.
- `main.ts` — the make.fun entry program (Node 22): copies `game/` and `screenshots/` to `/output` and writes `dossier.json` with the vendored `vendor/makefun-game.ts`.
- `screenshots/` — four real renders of the game's own code, staged by `?shot=cover|dialogue|puzzle|ending&seed=N`.
- `serve.ts` — a tiny static server for local play (Node 22, stdlib only).

---

<sub>Entered on [make.fun](https://make.fun/?ref=y42a41xa&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
