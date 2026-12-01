# Three Logs Left — 7 Nights of Firewood and Fences

[![make.fun bounty](https://img.shields.io/badge/make.fun-bounty-blue)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![rank](https://img.shields.io/badge/rank-unranked-lightgrey)](https://make.fun/bounty/best-survival-game-20261130-2200)
[![reward](https://img.shields.io/badge/reward-%24100%20USDC-green)](https://make.fun/bounty/best-survival-game-20261130-2200)

A 2D survival game built for make.fun's **"Make the best survival game"** bounty ($100 in USDC).

Mara the Keeper gathers wood by day and holds the fire by night. Grey Watchers
prowl the dark: one gnaws the fence, one waits at the edge of the light. Three
logs are never enough for both — feed the fire, or fix the fence. Survive
7 nights.

## Play

Open `game/index.html` in a browser (or serve the `game/` folder statically).
No build step, no network, no dependencies — plain Canvas + JavaScript.

- **WASD / arrows** — move · **Click** — chop / fight
- **E** — gather / craft at the workbench · **F** — feed fire (1 wood)
- **R** — fix fence (1 wood) · **Q** — eat berries (+25 hunger) · **M** — mute

Win by surviving night 7. Lose if Mara's health reaches 0.

## Systems

- Day/night cycle (24h per 120s) with a fire-light radius that grows with fuel
- Health + hunger (hunger drains, starvation drains health)
- Gathering: chop trees (3 hits → +2 wood), pick berries (+3), collect stone
- Crafting at the workbench: fence (3 wood), Axe II (1 wood + 1 stone, damage 12 → 20)
- Wolves at night: one attacks the fence, one waits at the light's edge until
  the fuel runs low, then lunges (bite −8 HP); killing one drops a pelt
- HUD: health/hunger bars, inventory (wood, berries, stone, fence, axe, pelt),
  day/night clock, fire + fence status, threat indicator

## Screenshots

Staged deterministically via `?shot=1..4` (frozen states, see
`game/src/screenshot-states.js`):

1. `1-day-gather.jpg` — cover: day, Mara chopping at the stump
2. `2-night-decision.jpg` — night, wood ×3: FEED FIRE or FIX FENCE
3. `3-craft-build.png` — day, crafting a fence at the workbench
4. `4-fight-threat.jpg` — night, axe hit "−12" on a Grey Watcher

Retake them with the headless shell, e.g.:

```sh
chromium_headless_shell --no-sandbox --screenshot \
  --window-size=1280,720 --virtual-time-budget=5000 \
  --screenshot=screenshots/1-day-gather.png "file://$PWD/game/index.html?shot=1"
```

## Repo layout

- `main.ts` — packs `game/` + `screenshots/` into `/output` (or
  `$MAKEFUN_OUTPUT_DIR`) and writes `dossier.json` via `buildDossier`
  from `vendor/makefun-game.ts`. Run twice to verify byte-identical output:
  `MAKEFUN_OUTPUT_DIR=/tmp/out1 node main.ts`
- `game/` — the game: `index.html` + `src/*.js` (plain scripts, no libraries)
  + `fonts/` (Rubik Mono One + Atkinson Hyperlegible, SIL OFL 1.1, embedded locally)
- `screenshots/` — the 4 bounty screenshots (each ≤256 KiB, 1280×720)
- `vendor/makefun-game.ts` — make.fun dossier builder, unchanged from the kit

## License

MIT — see `LICENSE`. Fonts under SIL OFL 1.1 (see `game/fonts/`).
