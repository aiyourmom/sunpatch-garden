# sunpatch-garden

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/aiyourmom/sunpatch-garden/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/aiyourmom/sunpatch-garden/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Sunpatch Garden is a complete, original gardening game that plays offline in a desktop browser from static files. Grow a garden across 4 seasons in 20 days: plant Sunpea, Cloudberry, Moonpumpkin and Frostmint, keep the soil damp so crops grow overnight, squash the aphids that spread at dawn, and harvest each crop in its own season — a season-star crop sells for double. Beds hold crops at four visible growth stages, the watering can is always in hand, and every day ends with a clean summary before the next dawn.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open http://localhost:8080 in a desktop browser. No build step, no network requests, no external assets — the game is plain HTML, CSS and ES modules under `game/`.

## How to play

- **Goal:** earn the best final score in 20 days (coins earned + harvests + aphids squashed).
- **Click a bed** to plant the selected seed, water a growing crop, harvest a ripe one, or squash an aphid sitting on it. Ripe crops show a gold READY tag.
- **Keys 1-4** pick a seed (Sunpea 1 day, Frostmint 2, Cloudberry 3, Moonpumpkin 5). Click **+** on a seed card to buy more seeds with coins.
- **Space** (or the Sleep button) ends the day: crops grow overnight if their soil is damp, aphids may arrive, and a summary card shows the day's harvest, earnings and goal bonus.
- **P** pause, **M** sound on/off, **R** restart.
- **Seasons:** each season stars one crop that sells for double — plant the slow crop now or the fast one for quick coins. Moisture carries between days, so water today to grow tomorrow.

## Files

- `game/index.html` — the page (960x600 canvas, no external references)
- `game/src/config.js` — constants, palette, crop and season definitions
- `game/src/state.js` — game state and calendar helpers
- `game/src/crops.js` — growth stages and sell prices
- `game/src/soil.js` — soil moisture
- `game/src/pests.js` — aphid spawning and wilting
- `game/src/seasons.js` — day-end advance and summary
- `game/src/harvest.js` — harvesting, seed shop and score
- `game/src/audio.js` — WebAudio bleeps, no audio files
- `game/src/input.js` — mouse and keyboard input
- `game/src/hud.js` — top bar, seed pouch, harvest basket, buttons
- `game/src/render.js` — beds, plants, pests, overlays, watering-can cursor
- `game/src/shots.js` — staged screenshot scenes (`?shot=cover|water|dayend|final`)
- `game/src/main.js` — game loop and wiring
- `main.ts` — entrypoint (Node 22 stdlib only): copies `game/` + `screenshots/` to `$MAKEFUN_OUTPUT_DIR` and writes `dossier.json` via `vendor/makefun-game.ts`
- `screenshots/` — 4 real renders of the game's own code (cover first)

---

<sub>Entered on [make.fun](https://make.fun/?ref=9sg7hwxd&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards</sub>
