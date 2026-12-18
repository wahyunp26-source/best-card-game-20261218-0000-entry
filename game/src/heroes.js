// SIGIL LEGENDS roster — original heroes, elements, rarities and abilities.
export const ELEMENTS = {
  Ember: { beats: "Grove", color: "#ff7a3c", deep: "#7a1e05", glyph: "▲" },
  Grove: { beats: "Gale", color: "#57d977", deep: "#0d4d24", glyph: "◆" },
  Gale: { beats: "Tide", color: "#c792ff", deep: "#3d1663", glyph: "✦" },
  Tide: { beats: "Ember", color: "#3cc8ff", deep: "#073a5e", glyph: "●" },
};

export const RARITIES = {
  Common: { stars: 1, frame: "#9aa7b8", glow: "rgba(154,167,184,.45)", mult: 1.0 },
  Rare: { stars: 2, frame: "#3cc8ff", glow: "rgba(60,200,255,.55)", mult: 1.12 },
  Epic: { stars: 3, frame: "#c792ff", glow: "rgba(199,146,255,.65)", mult: 1.18 },
  Legend: { stars: 4, frame: "#ffc93c", glow: "rgba(255,201,60,.8)", mult: 1.32 },
};

// id, name, title, element, rarity, hp, atk, def, spd, ability, abilityText, sigil
export const HEROES = [
  ["kael", "Kael Embermane", "Flame Duelist", "Ember", "Legend", 128, 34, 14, 22,
    "Meteor Brand", "Strike all foes for 70% ATK and burn them.", "♞"],
  ["sylva", "Sylva Thornqueen", "Verdant Sovereign", "Grove", "Legend", 142, 29, 18, 16,
    "Thorn Coronation", "Heal the team 22 HP, then root the fastest foe.", "♛"],
  ["zephyr", "Zephyr Ninewind", "Storm Herald", "Gale", "Epic", 108, 32, 11, 30,
    "Cyclone Waltz", "Hit twice; the second blow ignores DEF.", "♜"],
  ["maris", "Maris Deepcaller", "Tide Oracle", "Tide", "Epic", 118, 30, 15, 19,
    "Abyssal Hymn", "Drain 26 HP from a foe into your weakest ally.", "♝"],
  ["brann", "Brann Ironroot", "Oathbound Wall", "Grove", "Epic", 168, 22, 26, 9,
    "Living Bastion", "Shield the whole team for 30 and taunt foes.", "♟"],
  ["pyra", "Pyra Cindersong", "Ash Bard", "Ember", "Rare", 102, 31, 10, 24,
    "Encore of Ash", "Burning foes take +12; refresh your energy.", "♪"],
  ["orin", "Orin Galeblade", "Sky Reaver", "Gale", "Rare", 112, 28, 13, 26,
    "Razor Updraft", "Strike, then swap SPD with the target.", "⚔"],
  ["neris", "Neris Mistveil", "Fog Assassin", "Tide", "Rare", 98, 33, 9, 28,
    "Silent Undertow", "Bonus damage to foes below half HP.", "☾"],
  ["tala", "Tala Mossstep", "Grove Scout", "Grove", "Common", 110, 24, 14, 20,
    "Seedling Volley", "Three small shots at random foes.", "❧"],
  ["rudd", "Rudd Coalhand", "Forge Brawler", "Ember", "Common", 124, 26, 16, 13,
    "Anvil Slam", "Heavy blow that lowers foe DEF by 4.", "⚒"],
  ["wisp", "Wisp Lumen", "Lantern Spirit", "Gale", "Common", 92, 25, 10, 27,
    "Guiding Flare", "Reveal foe intent and gain +6 SPD.", "✧"],
  ["coral", "Coral Tideborn", "Reef Guardian", "Tide", "Common", 136, 23, 19, 12,
    "Reef Aegis", "Guard an ally; reflect 8 damage.", "♆"],
].map(([id, name, title, element, rarity, hp, atk, def, spd, ability, abilityText, sigil]) =>
  ({ id, name, title, element, rarity, hp, atk, def, spd, ability, abilityText, sigil }));

export const ENEMY_TEAMS = [
  { name: "Bronze Gate Trio", rating: 1020, ids: ["tala", "rudd", "wisp"] },
  { name: "Silver Reef Guard", rating: 1180, ids: ["coral", "pyra", "orin"] },
  { name: "Violet Storm Court", rating: 1340, ids: ["zephyr", "neris", "brann"] },
  { name: "Golden Sigil Champions", rating: 1520, ids: ["kael", "sylva", "maris"] },
];

export function heroById(id) {
  return HEROES.find((h) => h.id === id);
}
