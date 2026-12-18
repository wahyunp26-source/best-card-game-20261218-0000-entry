// LANTERNFALL engine tests: full simulated duels must terminate with a winner.
import assert from "node:assert";
import { advantage, buildDeck } from "../game/src/cards.js";
import { endTurn, mulberry32, newDuel, playCard } from "../game/src/engine.js";

assert.equal(advantage("ember", "grove"), 1.5);
assert.equal(advantage("grove", "ember"), 0.75);
assert.equal(advantage("tide", "tide"), 1);
assert.equal(buildDeck(mulberry32(1)).length, 32);

let wins = 0;
for (let seed = 1; seed <= 300; seed++) {
  const s = newDuel(seed * 7919);
  let guard = 0;
  while (!s.winner && guard++ < 200) {
    // Greedy player: play every affordable card, cheapest first.
    let moved = true;
    while (moved && !s.winner) {
      moved = false;
      const idx = s.player.hand.findIndex((c) => c.cost <= s.energy);
      if (idx >= 0) { playCard(s, idx); moved = true; }
    }
    if (!s.winner) endTurn(s);
  }
  assert.ok(s.winner, `seed ${seed} duel must end`);
  assert.ok(s.player.hp >= 0 && s.foe.hp >= 0);
  if (s.winner === "player") wins++;
}
console.log(`300 duels finished, greedy player won ${wins}`);
assert.ok(wins > 30 && wins < 290, "duel should be contestable both ways");
console.log("ALL TESTS PASS");
