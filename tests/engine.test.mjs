// SIGIL LEGENDS engine tests — node tests/engine.test.mjs
import assert from "node:assert";
import { HEROES, ENEMY_TEAMS } from "../game/src/heroes.js";
import {
  elementMult, makeFighter, simulateBattle, useAbility, evolveCost, ladderTitle,
} from "../game/src/engine.js";

// Roster shape: 12 heroes, all rarities and elements present.
assert.equal(HEROES.length, 12);
for (const r of ["Common", "Rare", "Epic", "Legend"])
  assert.ok(HEROES.some((h) => h.rarity === r), `rarity ${r}`);
for (const e of ["Ember", "Tide", "Grove", "Gale"])
  assert.ok(HEROES.some((h) => h.element === e), `element ${e}`);

// Element counter cycle.
assert.equal(elementMult("Ember", "Grove"), 1.5);
assert.equal(elementMult("Grove", "Ember"), 0.75);
assert.equal(elementMult("Tide", "Tide"), 1.0);

// Rarity, level and evolution all raise stats.
const base = makeFighter("tala", 1, 0);
const grown = makeFighter("tala", 6, 2);
assert.ok(grown.maxHp > base.maxHp && grown.atk > base.atk);
assert.ok(makeFighter("kael", 5, 0).atk > makeFighter("rudd", 5, 0).atk);
assert.equal(evolveCost(0), 3);
assert.equal(ladderTitle(1240), "Gold League");

// Every signature ability runs without crashing and spends energy.
for (const h of HEROES) {
  const user = makeFighter(h.id, 5, 1); user.energy = 100;
  const allies = [user, makeFighter("coral", 5, 0)];
  const foes = [makeFighter("rudd", 5, 0), makeFighter("wisp", 5, 0)];
  const lines = useAbility(user, foes[0], { allies, foes, rng: () => 0.5 });
  assert.ok(lines.length >= 1, `${h.id} ability logs`);
  assert.equal(user.energy, 0);
}

// Balance: 300 simulated 3v3 ladder battles, contestable both ways.
const playerTeam = ["kael", "sylva", "zephyr"];
let wins = 0, totalRounds = 0, battles = 0;
for (const foe of ENEMY_TEAMS) {
  for (let seed = 1; seed <= 75; seed++) {
    const r = simulateBattle(playerTeam, foe.ids, seed * 7919);
    battles++; totalRounds += r.rounds;
    assert.ok(r.rounds >= 1 && r.rounds < 60, "battle finishes");
    if (r.win) wins++;
  }
}
const winRate = wins / battles;
console.log(`battles=${battles} greedyWins=${wins} winRate=${winRate.toFixed(3)} avgRounds=${(totalRounds / battles).toFixed(1)}`);
assert.ok(winRate > 0.25 && winRate < 0.97, `contestable win rate, got ${winRate}`);
console.log("ALL TESTS PASS");
