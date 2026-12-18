// LANTERNFALL card catalogue: four suits in a counter cycle.
// Ember beats Grove, Grove beats Gale, Gale beats Tide, Tide beats Ember.
export const SUITS = {
  ember: { name: "Ember", icon: "▲", glyph: "🔥", color: "#ff7a2f", beats: "grove" },
  tide:  { name: "Tide",  icon: "●", glyph: "🌊", color: "#2fb9ff", beats: "ember" },
  grove: { name: "Grove", icon: "◆", glyph: "🌿", color: "#4fe08a", beats: "gale" },
  gale:  { name: "Gale",  icon: "✦", glyph: "💨", color: "#c792ff", beats: "tide" },
};

export const CARD_POOL = [
  { id: "cinder-jab",    name: "Cinder Jab",    suit: "ember", cost: 1, atk: 6,  text: "Strike 6. Combo +2.", kind: "strike" },
  { id: "pyre-lance",    name: "Pyre Lance",    suit: "ember", cost: 2, atk: 10, text: "Strike 10.", kind: "strike" },
  { id: "sunfall",       name: "Sunfall",       suit: "ember", cost: 3, atk: 15, text: "Strike 15. Burn 2.", kind: "strike", burn: 2 },
  { id: "ember-ward",    name: "Ember Ward",    suit: "ember", cost: 1, atk: 0,  text: "Gain 8 Shield.", kind: "shield", shield: 8 },
  { id: "tide-cut",      name: "Tide Cut",      suit: "tide",  cost: 1, atk: 5,  text: "Strike 5. Draw 1.", kind: "strike", draw: 1 },
  { id: "undertow",      name: "Undertow",      suit: "tide",  cost: 2, atk: 8,  text: "Strike 8. Weaken foe.", kind: "strike", weaken: 3 },
  { id: "moonwell",      name: "Moonwell",      suit: "tide",  cost: 2, atk: 0,  text: "Heal 7. Draw 1.", kind: "heal", heal: 7, draw: 1 },
  { id: "floodgate",     name: "Floodgate",     suit: "tide",  cost: 3, atk: 12, text: "Strike 12. Gain 6 Shield.", kind: "strike", shield: 6 },
  { id: "thorn-snap",    name: "Thorn Snap",    suit: "grove", cost: 1, atk: 6,  text: "Strike 6. Heal 2.", kind: "strike", heal: 2 },
  { id: "briar-wall",    name: "Briar Wall",    suit: "grove", cost: 2, atk: 0,  text: "Gain 12 Shield.", kind: "shield", shield: 12 },
  { id: "elder-bloom",   name: "Elder Bloom",   suit: "grove", cost: 3, atk: 9,  text: "Strike 9. Heal 6.", kind: "strike", heal: 6 },
  { id: "seed-bomb",     name: "Seed Bomb",     suit: "grove", cost: 0, atk: 3,  text: "Strike 3. Free!", kind: "strike" },
  { id: "gust-knife",    name: "Gust Knife",    suit: "gale",  cost: 0, atk: 4,  text: "Strike 4. Free!", kind: "strike" },
  { id: "cyclone-dance", name: "Cyclone Dance", suit: "gale",  cost: 2, atk: 7,  text: "Strike 7 twice if Combo.", kind: "strike", twin: true },
  { id: "sky-lantern",   name: "Sky Lantern",   suit: "gale",  cost: 1, atk: 0,  text: "Draw 2. Gain 1 Lantern.", kind: "draw", draw: 2, energy: 1 },
  { id: "storm-crown",   name: "Storm Crown",   suit: "gale",  cost: 3, atk: 14, text: "Strike 14. Draw 1.", kind: "strike", draw: 1 },
];

export function buildDeck(rng) {
  const deck = [];
  for (const card of CARD_POOL) { deck.push({ ...card }); deck.push({ ...card }); }
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function advantage(attackerSuit, defenderSuit) {
  if (!attackerSuit || !defenderSuit) return 1;
  if (SUITS[attackerSuit].beats === defenderSuit) return 1.5;
  if (SUITS[defenderSuit].beats === attackerSuit) return 0.75;
  return 1;
}
