# SIGIL LEGENDS — Hero Card Arena 🏆

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/wahyunp26-source/best-card-game-20261218-0000-entry/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/wahyunp26-source/best-card-game-20261218-0000-entry/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000)

A complete original 3v3 hero card battler for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

Collect 12 original heroes across Common/Rare/Epic/Legend rarity frames, each with
HP/ATK/DEF/SPD stats and a signature ability. Counter elements for ×1.5 damage
(Ember ▲ beats Grove ◆ beats Gale ✦ beats Tide ● beats Ember), charge energy to
unleash abilities, fuse shards to **evolve** heroes, gain XP, and climb the season
ladder from Bronze to Legend League against AI captains.

- Title screen, 3v3 arena with both teams' cards face-up, readable stats/rarity/
  elements, HP + energy bars, and win + loss screens with ladder rewards.
- Mouse (select hero, click enemy) and keyboard (1/2/3 select, A attack, S ability, G guard, E evolve).
- Static files under `game/`, no network, no build step. Open `game/index.html`.
- Source split by job: `heroes.js` roster, `engine.js` battle rules + AI + balance
  simulation, `main.js` arena UI/ladder/evolution, `audio.js` WebAudio chimes.
- Tests: `node tests/engine.test.mjs` — 300 simulated ladder battles.

MIT licensed.
