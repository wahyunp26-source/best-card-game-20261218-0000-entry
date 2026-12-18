# LANTERNFALL — Ember & Tide Duel 🏮

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wahyunp26-source/best-card-game-20261218-0000-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wahyunp26-source/best-card-game-20261218-0000-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete original card duel for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

Out-duel **The Keeper of the Drowned Stair**: four suits in a counter cycle
(Ember ▲ beats Grove ◆ beats Gale ✦ beats Tide ● beats Ember), lantern energy,
same-suit Combo chains, shields, burn, weaken, and a telegraphed enemy intent
you can read and counter for ×1.5 damage.

- Title screen, duel table with both hands, readable costs/suits/attack,
  HP totals, and win + loss screens.
- Mouse (click a card) and keyboard (1–8 play, Enter ends turn).
- Static files under `game/`, no network, no build step. Open `game/index.html`.
- Source split by job: `cards.js` catalogue, `engine.js` duel rules + AI,
  `render.js` table rendering, `audio.js` WebAudio chimes, `main.js` boot/input.

MIT licensed.
