// SIGIL LEGENDS battle engine — pure logic, shared by game and tests.
import { ELEMENTS, RARITIES, heroById } from "./heroes.js";

export function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function elementMult(attackerEl, defenderEl) {
  if (ELEMENTS[attackerEl].beats === defenderEl) return 1.5;
  if (ELEMENTS[defenderEl].beats === attackerEl) return 0.75;
  return 1.0;
}

export function makeFighter(id, level = 1, evolveStage = 0) {
  const h = heroById(id);
  const m = RARITIES[h.rarity].mult * (1 + (level - 1) * 0.06) * (1 + evolveStage * 0.18);
  const maxHp = Math.round(h.hp * m);
  return {
    ...h, level, evolveStage, maxHp, hp: maxHp,
    atk: Math.round(h.atk * m), def: Math.round(h.def * m),
    spd: Math.round(h.spd * (1 + evolveStage * 0.08)),
    energy: 40, shield: 0, burn: 0, rooted: 0, guarding: false,
  };
}

export function strikeDamage(att, def, power = 1, rng = Math.random) {
  const raw = att.atk * power * elementMult(att.element, def.element);
  const soaked = Math.max(4, raw - def.def * 0.55);
  const crit = rng() < 0.12 ? 1.6 : 1;
  return { dmg: Math.round(soaked * crit * (0.92 + rng() * 0.16)), crit: crit > 1 };
}

export function applyDamage(target, dmg) {
  const throughShield = Math.max(0, dmg - target.shield);
  target.shield = Math.max(0, target.shield - dmg);
  target.hp = Math.max(0, target.hp - throughShield);
  return throughShield;
}

export const alive = (team) => team.filter((f) => f.hp > 0);
export const teamDown = (team) => alive(team).length === 0;

// Signature abilities: each returns log lines. ctx = {allies, foes, rng}
export function useAbility(user, target, ctx) {
  const { allies, foes, rng } = ctx;
  const lines = [];
  const first = (f) => f.name.split(" ")[0];
  const hit = (t, power, label) => {
    const { dmg, crit } = strikeDamage(user, t, power, rng);
    const dealt = applyDamage(t, dmg);
    lines.push(`${first(user)} ${label} ${first(t)} for ${dealt}${crit ? " CRIT!" : ""}`);
  };
  switch (user.id) {
    case "kael":
      for (const f of alive(foes)) { hit(f, 0.7, "brands"); f.burn = 2; }
      break;
    case "sylva": {
      for (const a of alive(allies)) a.hp = Math.min(a.maxHp, a.hp + 22);
      const fast = alive(foes).sort((x, y) => y.spd - x.spd)[0];
      if (fast) fast.rooted = 1;
      lines.push(`${first(user)} heals the team +22 and roots ${fast ? first(fast) : "—"}`);
      break;
    }
    case "zephyr": hit(target, 0.75, "slashes"); hit(target, 0.75, "slashes again"); break;
    case "maris": {
      const before = target.hp; hit(target, 0.9, "drains");
      const drained = Math.min(26, before - target.hp);
      const weak = alive(allies).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      if (weak) weak.hp = Math.min(weak.maxHp, weak.hp + drained);
      lines.push(`Abyssal Hymn restores ${drained} HP to ${weak ? first(weak) : "—"}`);
      break;
    }
    case "brann":
      for (const a of alive(allies)) a.shield += 30;
      lines.push(`${first(user)} shields the whole team (+30)`);
      break;
    case "pyra":
      hit(target, 1.0, "sings at");
      if (target.burn > 0) { applyDamage(target, 12); lines.push("Encore of Ash burns for +12"); }
      user.energy = Math.min(100, user.energy + 30);
      break;
    case "orin": {
      hit(target, 1.0, "reaves");
      const tmp = user.spd; user.spd = target.spd; target.spd = tmp;
      lines.push("Razor Updraft swaps SPD");
      break;
    }
    case "neris":
      hit(target, target.hp < target.maxHp / 2 ? 1.7 : 1.05, "executes");
      break;
    case "tala":
      for (let i = 0; i < 3; i++) {
        const pool = alive(foes);
        if (pool.length) hit(pool[Math.floor(rng() * pool.length)], 0.45, "peppers");
      }
      break;
    case "rudd":
      hit(target, 1.25, "slams"); target.def = Math.max(0, target.def - 4);
      lines.push(`${first(target)} DEF -4`);
      break;
    case "wisp":
      user.spd += 6; user.energy = Math.min(100, user.energy + 25);
      lines.push("Guiding Flare: +6 SPD, +25 energy");
      break;
    case "coral": {
      const weak = alive(allies).sort((x, y) => x.hp / x.maxHp - y.hp / y.maxHp)[0];
      if (weak) weak.shield += 26;
      lines.push(`Reef Aegis shields ${weak ? first(weak) : "—"} (+26)`);
      break;
    }
    default: hit(target, 1.1, "strikes");
  }
  user.energy = 0;
  return lines;
}

export function basicAttack(user, target, rng) {
  const { dmg, crit } = strikeDamage(user, target, 1, rng);
  const dealt = applyDamage(target, dmg);
  user.energy = Math.min(100, user.energy + 34);
  target.energy = Math.min(100, target.energy + 18);
  const mult = elementMult(user.element, target.element);
  const tag = mult > 1 ? " SUPER EFFECTIVE!" : mult < 1 ? " resisted" : "";
  return [`${user.name.split(" ")[0]} hits ${target.name.split(" ")[0]} for ${dealt}${crit ? " CRIT!" : ""}${tag}`];
}

// AI: use ability when charged, else focus the foe it counters best.
export function aiAct(user, allies, foes, rng) {
  const pool = alive(foes);
  if (!pool.length) return [];
  const score = (f) => elementMult(user.element, f.element) * 55 - f.hp * 0.45 - (f.hp / f.maxHp) * 25;
  const target = pool.sort((a, b) => score(b) - score(a))[0];
  if (user.energy >= 100) return useAbility(user, target, { allies, foes, rng });
  return basicAttack(user, target, rng);
}

// Greedy player policy for balance simulation.
export function greedyAct(user, allies, foes, rng) {
  const pool = alive(foes);
  if (!pool.length) return [];
  const target = pool.sort((a, b) => a.hp - b.hp)[0];
  if (user.energy >= 100) return useAbility(user, target, { allies, foes, rng });
  return basicAttack(user, target, rng);
}

export function simulateBattle(playerIds, enemyIds, seed, level = 5) {
  const rng = mulberry(seed);
  const mine = playerIds.map((id) => makeFighter(id, level, 1));
  const foes = enemyIds.map((id) => makeFighter(id, level, 1));
  let rounds = 0;
  while (!teamDown(mine) && !teamDown(foes) && rounds < 60) {
    rounds++;
    const order = [
      ...alive(mine).map((f) => [f, mine, foes, greedyAct]),
      ...alive(foes).map((f) => [f, foes, mine, aiAct]),
    ].sort((a, b) => b[0].spd - a[0].spd);
    for (const [f, allies, enemies, act] of order) {
      if (f.hp <= 0 || teamDown(enemies)) continue;
      if (f.burn > 0) { applyDamage(f, 7); f.burn--; }
      if (f.hp <= 0) continue;
      if (f.rooted > 0) { f.rooted--; continue; }
      act(f, allies, enemies, rng);
    }
  }
  return { win: teamDown(foes) && !teamDown(mine), rounds };
}

export const xpForLevel = (level) => 80 + level * 45;
export function ladderTitle(rating) {
  if (rating >= 1500) return "Legend League";
  if (rating >= 1350) return "Diamond League";
  if (rating >= 1200) return "Gold League";
  if (rating >= 1050) return "Silver League";
  return "Bronze League";
}
export const evolveCost = (stage) => [3, 6, 12][stage] ?? Infinity;
