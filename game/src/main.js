// SIGIL LEGENDS — 3v3 hero card arena with ladder, XP and evolution.
import { ELEMENTS, RARITIES, ENEMY_TEAMS } from "./heroes.js";
import {
  makeFighter, basicAttack, useAbility, aiAct, alive, teamDown,
  elementMult, xpForLevel, ladderTitle, evolveCost, mulberry,
} from "./engine.js";
import { blip, fanfare } from "./audio.js";

const rng = mulberry(20261218);
const state = {
  screen: "battle", // title | battle | win | lose
  rating: 1240, shards: 7, xp: 0, level: 5, round: 1, foeIndex: 2,
  mine: [], foes: [], selected: 0, log: "", busy: false,
};

function buildTeams() {
  state.mine = [
    makeFighter("kael", state.level, 2),
    makeFighter("sylva", state.level, 1),
    makeFighter("zephyr", state.level, 1),
  ];
  const team = ENEMY_TEAMS[state.foeIndex];
  state.foes = team.ids.map((id) => makeFighter(id, state.level, 1));
  state.mine[0].energy = 100;
  state.mine[1].energy = 64;
  state.mine[2].energy = 38;
  state.foes[0].energy = 72;
  state.foes[1].hp = Math.round(state.foes[1].maxHp * 0.78);
  state.foes[2].shield = 18;
  state.selected = 0;
  state.round = 1;
  state.log = `Round 1 — <b>Kael</b> is charged! Pick a hero, then strike a foe.`;
}

function cardHTML(f, side, i) {
  const el = ELEMENTS[f.element];
  const rar = RARITIES[f.rarity];
  const hpPct = Math.max(0, Math.round((f.hp / f.maxHp) * 100));
  const sel = side === "mine" && state.selected === i && f.hp > 0 ? " selected" : "";
  const tgt = side === "foes" && f.hp > 0 && state.screen === "battle" ? " targetable" : "";
  const dead = f.hp <= 0 ? " dead" : "";
  const status = [
    f.shield > 0 ? `🛡 Shield ${f.shield}` : "",
    f.burn > 0 ? `🔥 Burning ${f.burn}` : "",
    f.rooted > 0 ? "🌿 Rooted" : "",
    f.hp <= 0 ? "✖ Fallen" : "",
  ].filter(Boolean).join(" · ");
  return `<article class="card${sel}${tgt}${dead}" data-side="${side}" data-i="${i}"
    style="--frame:${rar.frame};--glow:${rar.glow};--el:${el.color};--deep:${el.deep}">
    <div class="top"><span class="rarity">${f.rarity}</span>
      <span class="stars">${"★".repeat(rar.stars)}${"☆".repeat(4 - rar.stars)}</span></div>
    <div class="name">${f.name}</div>
    <div class="title">${f.title}</div>
    <div class="portrait"><span class="sigil">${f.sigil}</span>
      <span class="el-badge">${el.glyph} ${f.element.toUpperCase()}</span>
      <span class="lvl">Lv ${f.level}</span>
      <span class="evo">${"◆".repeat(f.evolveStage)}</span></div>
    <div class="hpbar${hpPct < 35 ? " low" : ""}"><div class="fill" style="width:${hpPct}%"></div>
      <span>HP ${f.hp} / ${f.maxHp}</span></div>
    <div class="energy${f.energy >= 100 ? " full" : ""}"><div class="fill" style="width:${f.energy}%"></div></div>
    <div class="stats">
      <div><b>${f.atk}</b><i>ATK</i></div><div><b>${f.def}</b><i>DEF</i></div>
      <div><b>${f.spd}</b><i>SPD</i></div><div><b>${f.energy}</b><i>ENERGY</i></div>
    </div>
    <div class="ability"><b>✦ ${f.ability}</b><p>${f.abilityText}</p></div>
    <div class="status">${status}</div>
  </article>`;
}

function headerHTML() {
  return `<header>
    <div class="logo">SIGIL <span class="gold">LEGENDS</span><small>HERO CARD ARENA · 3V3 LADDER</small></div>
    <div class="hud">
      <span class="pill">🏆 <b>${state.rating}</b> ${ladderTitle(state.rating)}</span>
      <span class="pill">⭐ Lv <b>${state.level}</b> · XP ${state.xp}/${xpForLevel(state.level)}</span>
      <span class="pill">◆ Shards <b>${state.shards}</b></span>
    </div></header>`;
}

function battleHTML() {
  const foe = ENEMY_TEAMS[state.foeIndex];
  const hero = state.mine[state.selected];
  const canAbility = hero && hero.hp > 0 && hero.energy >= 100 && !state.busy;
  const canEvolve = hero && hero.hp > 0 && state.shards >= evolveCost(hero.evolveStage) && !state.busy;
  return `${headerHTML()}
    <div class="team-label"><span class="foe-name">⚔ ENEMY TEAM — ${foe.name.toUpperCase()} · ${foe.rating}</span>
      <span>EMBER ▲ &gt; GROVE ◆ &gt; GALE ✦ &gt; TIDE ● &gt; EMBER</span></div>
    <section class="row enemy">${state.foes.map((f, i) => cardHTML(f, "foes", i)).join("")}</section>
    <div class="vsbar"><div class="line"></div><div class="vs">⚔ ROUND ${state.round} ⚔</div><div class="line"></div></div>
    <div id="log">${state.log}</div>
    <section class="row">${state.mine.map((f, i) => cardHTML(f, "mine", i)).join("")}</section>
    <div class="team-label"><span>🛡 YOUR TEAM — click a hero, then click an enemy to attack</span>
      <span>${hero ? `${hero.name} · ${hero.element} counters ${ELEMENTS[hero.element].beats}` : ""}</span></div>
    <div class="actions">
      <button id="btn-attack" ${state.busy ? "disabled" : ""}>⚔ ATTACK</button>
      <button id="btn-ability" class="violet" ${canAbility ? "" : "disabled"}>✦ ${hero ? hero.ability.toUpperCase() : "ABILITY"}</button>
      <button id="btn-guard" class="blue" ${state.busy ? "disabled" : ""}>🛡 GUARD +ENERGY</button>
      <button id="btn-evolve" class="ghost" ${canEvolve ? "" : "disabled"}>◆ EVOLVE (${hero ? evolveCost(hero.evolveStage) : "—"} shards)</button>
    </div>
    <p class="hint">Element counter deals ×1.5 damage · abilities unlock at 100 energy · win to climb the season ladder and earn XP + shards</p>`;
}

function overlayHTML() {
  if (state.screen === "title") {
    const showcase = [makeFighter("kael", 5, 2), makeFighter("sylva", 5, 1), makeFighter("maris", 5, 1)];
    return `<div class="overlay">
      <h1>SIGIL <span class="gold">LEGENDS</span></h1>
      <h2>HERO CARD ARENA</h2>
      <p>Collect legendary heroes, fuse shards to <b>evolve</b> them, and climb the
      season ladder in 3v3 card duels. Counter elements, charge signature abilities,
      and outplay the AI captains guarding every league.</p>
      <section class="row">${showcase.map((f, i) => cardHTML(f, "show", i)).join("")}</section>
      <button class="big-btn" id="btn-start">⚔ ENTER THE ARENA</button>
      <p class="hint">Mouse: select hero → click enemy · Keyboard: 1/2/3 select, A attack, S ability, G guard</p>
    </div>`;
  }
  const win = state.screen === "win";
  return `<div class="overlay">
    <div class="trophy">${win ? "🏆" : "💀"}</div>
    <h1>${win ? "VICTORY!" : "DEFEATED"}</h1>
    <h2>${win ? `${ENEMY_TEAMS[state.foeIndex].name} has fallen` : "Your heroes fought bravely"}</h2>
    <p>${win
      ? `The crowd roars your name. Rating climbs to <b>${state.rating}</b> — ${ladderTitle(state.rating)}.
         Your heroes gain XP and evolution shards for the next league.`
      : `The ladder is merciless, champion. Evolve a hero, counter their elements,
         and charge abilities before you strike back.`}</p>
    <div class="reward">
      <span class="pill">🏆 Rating <b>${state.rating}</b></span>
      <span class="pill">⭐ XP <b>${state.xp}/${xpForLevel(state.level)}</b></span>
      <span class="pill">◆ Shards <b>${state.shards}</b></span>
      <span class="pill">⚔ Rounds <b>${state.round}</b></span>
    </div>
    <button class="big-btn" id="btn-again">${win ? "⚔ NEXT LADDER MATCH" : "↻ REMATCH"}</button>
  </div>`;
}

function render() {
  const app = document.getElementById("app");
  app.innerHTML = state.screen === "battle" ? battleHTML() : battleHTML() + overlayHTML();
  bind();
}

function finishIfDone() {
  if (teamDown(state.foes)) {
    state.screen = "win"; state.rating += 24; state.shards += 3; state.xp += 60;
    if (state.xp >= xpForLevel(state.level)) { state.xp -= xpForLevel(state.level); state.level++; }
    fanfare(true); render(); return true;
  }
  if (teamDown(state.mine)) {
    state.screen = "lose"; state.rating = Math.max(900, state.rating - 14); state.xp += 20;
    fanfare(false); render(); return true;
  }
  return false;
}

function enemyTurn() {
  if (finishIfDone()) return;
  const lines = [];
  for (const foe of alive(state.foes)) {
    if (teamDown(state.mine)) break;
    if (foe.burn > 0) { foe.hp = Math.max(0, foe.hp - 7); foe.burn--; }
    if (foe.hp <= 0) continue;
    if (foe.rooted > 0) { foe.rooted--; lines.push(`${foe.name.split(" ")[0]} is rooted!`); continue; }
    lines.push(...aiAct(foe, state.foes, state.mine, rng));
  }
  state.round++;
  state.log = lines.join(" · ") || state.log;
  state.busy = false;
  if (!finishIfDone()) render();
}

function playerAct(kind, targetIndex) {
  if (state.busy || state.screen !== "battle") return;
  const hero = state.mine[state.selected];
  if (!hero || hero.hp <= 0) return;
  const target = state.foes[targetIndex ?? state.foes.findIndex((f) => f.hp > 0)];
  if (!target || target.hp <= 0) return;
  let lines = [];
  if (kind === "attack") lines = basicAttack(hero, target, rng);
  else if (kind === "ability") {
    if (hero.energy < 100) { state.log = `<b>${hero.name}</b> needs 100 energy for ${hero.ability} (now ${hero.energy}).`; render(); return; }
    lines = useAbility(hero, target, { allies: state.mine, foes: state.foes, rng });
  } else if (kind === "guard") {
    hero.shield += 22; hero.energy = Math.min(100, hero.energy + 40);
    lines = [`${hero.name.split(" ")[0]} guards: +22 shield, +40 energy`];
  }
  blip(kind === "ability" ? 880 : 520);
  state.log = lines.join(" · ");
  state.busy = true;
  render();
  if (!finishIfDone()) setTimeout(enemyTurn, 650);
}

function evolveSelected() {
  const hero = state.mine[state.selected];
  const cost = evolveCost(hero.evolveStage);
  if (state.shards < cost) return;
  state.shards -= cost;
  const fresh = makeFighter(hero.id, hero.level, hero.evolveStage + 1);
  fresh.hp = Math.min(fresh.maxHp, hero.hp + Math.round(fresh.maxHp * 0.25));
  fresh.energy = hero.energy;
  state.mine[state.selected] = fresh;
  state.log = `◆ <b>${fresh.name}</b> evolved to stage ${fresh.evolveStage}! Stats surged.`;
  blip(990); render();
}

function bind() {
  document.querySelectorAll(".card").forEach((el) => {
    el.addEventListener("click", () => {
      const i = Number(el.dataset.i);
      if (el.dataset.side === "mine" && state.mine[i].hp > 0) {
        state.selected = i; blip(660); render();
      } else if (el.dataset.side === "foes") playerAct("attack", i);
    });
  });
  const on = (id, fn) => document.getElementById(id)?.addEventListener("click", fn);
  on("btn-attack", () => playerAct("attack"));
  on("btn-ability", () => playerAct("ability"));
  on("btn-guard", () => playerAct("guard"));
  on("btn-evolve", evolveSelected);
  on("btn-start", () => { state.screen = "battle"; buildTeams(); render(); });
  on("btn-again", () => {
    if (state.screen === "win") state.foeIndex = Math.min(ENEMY_TEAMS.length - 1, state.foeIndex + 1);
    state.screen = "battle"; buildTeams(); render();
  });
}

document.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  if (["1", "2", "3"].includes(k)) { state.selected = Number(k) - 1; render(); }
  else if (k === "a") playerAct("attack");
  else if (k === "s") playerAct("ability");
  else if (k === "g") playerAct("guard");
  else if (k === "e") evolveSelected();
});

// Screenshot scenes: ?scene=title|battle|win|lose renders that real state.
const scene = new URLSearchParams(location.search).get("scene") || "title";
buildTeams();
if (scene === "win") {
  state.foes.forEach((f) => { f.hp = 0; });
  state.rating += 24; state.shards += 3; state.xp += 60; state.round = 6;
  state.screen = "win";
} else if (scene === "lose") {
  state.mine.forEach((f) => { f.hp = 0; });
  state.rating -= 14; state.xp += 20; state.round = 7;
  state.screen = "lose";
} else if (scene === "battle") {
  state.screen = "battle";
} else {
  state.screen = "title";
}
render();
export { elementMult };
