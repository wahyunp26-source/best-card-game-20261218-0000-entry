// LANTERNFALL duel engine: turns, lantern energy, combos, telegraphed foe intent.
import { CARD_POOL, SUITS, advantage, buildDeck } from "./cards.js";

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function fighter(name, title, hp) {
  return { name, title, hp, maxHp: hp, shield: 0, burn: 0, weaken: 0,
           hand: [], deck: [], discard: [], lastSuit: null };
}

export function newDuel(seed = 20261218) {
  const rng = mulberry32(seed);
  const state = {
    rng, turn: 1, phase: "player", energy: 3, maxEnergy: 3,
    combo: 0, comboSuit: null, log: [], played: [], winner: null,
    player: fighter("You", "Lanternbearer", 30),
    foe: fighter("The Keeper", "Warden of the Drowned Stair", 42),
    intent: null,
  };
  state.player.deck = buildDeck(rng);
  state.foe.deck = buildDeck(rng);
  draw(state, state.player, 5);
  draw(state, state.foe, 5);
  planIntent(state);
  log(state, "The Keeper lights the stair. Your move, Lanternbearer.");
  return state;
}

export function log(state, text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 5);
}

export function draw(state, who, n) {
  for (let i = 0; i < n; i++) {
    if (!who.deck.length) { who.deck = who.discard; who.discard = []; }
    if (who.deck.length && who.hand.length < 8) who.hand.push(who.deck.pop());
  }
}

function hurt(state, target, amount, suit) {
  const mult = advantage(suit, target.lastSuit);
  let dmg = Math.max(0, Math.round(amount * mult));
  const absorbed = Math.min(target.shield, dmg);
  target.shield -= absorbed; dmg -= absorbed;
  target.hp = Math.max(0, target.hp - dmg);
  return { dmg, absorbed, mult };
}

export function canPlay(state, card) {
  return state.phase === "player" && !state.winner && card.cost <= state.energy;
}

export function playCard(state, index) {
  const card = state.player.hand[index];
  if (!card || !canPlay(state, card)) return null;
  state.player.hand.splice(index, 1);
  state.energy -= card.cost;
  const chained = state.comboSuit === card.suit;
  state.combo = chained ? state.combo + 1 : 1;
  state.comboSuit = card.suit;
  state.player.lastSuit = card.suit;
  const events = [];
  if (card.atk) {
    let hits = card.twin && chained ? 2 : 1;
    for (let h = 0; h < hits; h++) {
      const bonus = chained ? 2 * (state.combo - 1) : 0;
      const r = hurt(state, state.foe, card.atk + bonus, card.suit);
      events.push(`${card.name} hits for ${r.dmg}${r.mult > 1 ? " (counter! ×1.5)" : ""}`);
    }
  }
  if (card.shield) { state.player.shield += card.shield; events.push(`+${card.shield} Shield`); }
  if (card.heal) {
    state.player.hp = Math.min(state.player.maxHp, state.player.hp + card.heal);
    events.push(`Heal ${card.heal}`);
  }
  if (card.burn) { state.foe.burn += card.burn; events.push(`Keeper burns ${card.burn}`); }
  if (card.weaken) { state.foe.weaken += card.weaken; events.push(`Keeper weakened −${card.weaken}`); }
  if (card.energy) { state.energy += card.energy; events.push(`+${card.energy} Lantern`); }
  if (card.draw) draw(state, state.player, card.draw);
  state.player.discard.push(card);
  state.played = [{ card, side: "player" }];
  log(state, events.join(" · ") || card.name);
  checkEnd(state);
  return events;
}

export function planIntent(state) {
  const affordable = state.foe.hand.filter((c) => c.cost <= 3);
  const pool = affordable.length ? affordable : state.foe.hand;
  const card = pool[Math.floor(state.rng() * pool.length)] || CARD_POOL[0];
  const label = card.atk
    ? `Strike ${Math.max(1, card.atk - state.foe.weaken)} ${SUITS[card.suit].glyph}`
    : card.shield ? `Shield +${card.shield}` : card.heal ? `Heal ${card.heal}` : "Gather power";
  state.intent = { card, label };
}

export function endTurn(state) {
  if (state.phase !== "player" || state.winner) return;
  state.phase = "foe";
  const foe = state.foe;
  if (foe.burn > 0) {
    foe.hp = Math.max(0, foe.hp - foe.burn);
    log(state, `Burn bites the Keeper for ${foe.burn}.`);
    foe.burn = Math.max(0, foe.burn - 1);
    if (checkEnd(state)) return;
  }
  let energy = 3, guard = 0;
  while (guard++ < 4) {
    const playable = foe.hand.filter((c) => c.cost <= energy);
    if (!playable.length) break;
    playable.sort((a, b) => (b.atk || 0) - (a.atk || 0));
    const card = state.intent && playable.includes(state.intent.card)
      ? state.intent.card : playable[0];
    foe.hand.splice(foe.hand.indexOf(card), 1);
    energy -= card.cost;
    foe.lastSuit = card.suit;
    if (card.atk) {
      const r = hurt(state, state.player,
        Math.max(1, card.atk - foe.weaken), card.suit);
      log(state, `Keeper plays ${card.name} — you take ${r.dmg}.`);
    } else if (card.shield) {
      foe.shield += card.shield; log(state, `Keeper gains ${card.shield} Shield.`);
    } else if (card.heal) {
      foe.hp = Math.min(foe.maxHp, foe.hp + card.heal);
      log(state, `Keeper heals ${card.heal}.`);
    } else log(state, `Keeper plays ${card.name}.`);
    if (card.draw) draw(state, foe, card.draw);
    foe.discard.push(card);
    state.played = [{ card, side: "foe" }];
    if (checkEnd(state)) return;
    if (energy <= 0) break;
  }
  foe.weaken = 0;
  state.turn += 1;
  state.energy = state.maxEnergy = Math.min(5, 3 + Math.floor((state.turn - 1) / 3));
  state.combo = 0; state.comboSuit = null;
  state.player.shield = Math.floor(state.player.shield / 2);
  draw(state, state.player, 2);
  draw(state, foe, 2);
  planIntent(state);
  state.phase = "player";
}

export function checkEnd(state) {
  if (state.foe.hp <= 0) { state.winner = "player"; state.phase = "over"; }
  else if (state.player.hp <= 0) { state.winner = "foe"; state.phase = "over"; }
  return state.winner;
}
