// LANTERNFALL rendering: fighter bars, hands, intent banner, log, end screens.
import { SUITS } from "./cards.js";
import { canPlay } from "./engine.js";

const $ = (id) => document.getElementById(id);

export function cardEl(card, opts = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement("div");
  el.className = `card ${card.suit}${opts.mini ? " mini" : ""}` +
    (opts.unaffordable ? " unaffordable" : "");
  el.innerHTML =
    `<div class="cost" title="Lantern cost">${card.cost}</div>` +
    `<div class="suit-line" style="color:${suit.color}">${suit.icon} ${suit.name.toUpperCase()}</div>` +
    `<div class="art">${suit.glyph}</div>` +
    `<div class="card-name">${card.name}</div>` +
    `<div class="card-text">${card.text}</div>` +
    (card.atk ? `<div class="atk" title="Attack">⚔${card.atk}</div>` : "");
  if (opts.onClick) el.addEventListener("click", opts.onClick);
  return el;
}

function fighterBar(who, avatar, isPlayer) {
  const pct = Math.round((who.hp / who.maxHp) * 100);
  const badges = [
    who.shield ? `<span class="badge">🛡 Shield ${who.shield}</span>` : "",
    who.burn ? `<span class="badge fire">🔥 Burn ${who.burn}</span>` : "",
    who.weaken ? `<span class="badge">🌊 Weak −${who.weaken}</span>` : "",
    who.lastSuit ? `<span class="badge">${SUITS[who.lastSuit].glyph} ${SUITS[who.lastSuit].name}</span>` : "",
  ].join("");
  return `<div class="fighter"><div class="avatar">${avatar}</div>
    <div><div class="name">${who.name}</div><div class="title">${who.title}</div></div>
    <div class="hp-wrap"><div class="hp-num">❤ ${who.hp} <small>/ ${who.maxHp} HP</small></div>
    <div class="hp-bar"><div class="hp-fill${isPlayer ? " player" : ""}" style="width:${pct}%"></div></div></div>
    <div class="badges">${badges}</div></div>`;
}

export function render(state, handlers) {
  $("foe-bar").innerHTML = fighterBar(state.foe, "🧙", false) +
    `<div class="spacer"></div>
     <div class="pile">DECK<b>${state.foe.deck.length}</b></div>
     <div class="pile">DISCARD<b>${state.foe.discard.length}</b></div>`;

  const foeHand = $("foe-hand");
  foeHand.innerHTML = "";
  state.foe.hand.forEach(() => {
    const back = document.createElement("div");
    back.className = "card-back"; back.textContent = "🏮";
    foeHand.appendChild(back);
  });

  const intent = state.intent;
  $("intent").innerHTML =
    `<div class="intent-title">⚠ KEEPER'S INTENT — COUNTER IT!</div>
     <div class="intent-main">${intent ? intent.label : "—"}</div>
     <div class="intent-sub">${intent ? `Next: ${intent.card.name} · cost ${intent.card.cost} 🏮` : ""}</div>`;

  const zone = $("played-zone");
  zone.innerHTML = "";
  if (state.played.length) {
    zone.appendChild(cardEl(state.played[0].card, { mini: true }));
    const vs = document.createElement("div");
    vs.className = "vs";
    vs.textContent = state.played[0].side === "player" ? "⚔▶" : "◀⚔";
    zone.appendChild(vs);
  } else {
    zone.innerHTML = `<div class="vs">🏮 ⚔ 🏮</div>`;
  }

  $("log").innerHTML = state.log.map((l) => `<div>${l}</div>`).join("");

  const hand = $("player-hand");
  hand.innerHTML = "";
  state.player.hand.forEach((card, i) => {
    hand.appendChild(cardEl(card, {
      unaffordable: !canPlay(state, card),
      onClick: () => handlers.play(i),
    }));
  });

  const lanterns = "🏮".repeat(state.energy) + "·".repeat(Math.max(0, state.maxEnergy - state.energy));
  $("player-bar").innerHTML = fighterBar(state.player, "🦊", true) +
    `<div class="spacer"></div>
     <div class="turn-label">TURN ${state.turn}</div>
     <div class="combo">🔥 COMBO ×${Math.max(1, state.combo)}${state.comboSuit ? " " + SUITS[state.comboSuit].glyph : ""}</div>
     <div class="energy" title="Lantern energy">${lanterns} ${state.energy}/${state.maxEnergy}</div>
     <button id="end-turn">END TURN ▶</button>`;
  $("end-turn").addEventListener("click", handlers.endTurn);
}

export function showScreen(name) {
  for (const id of ["title-screen", "table-screen", "end-screen"])
    $(id).classList.toggle("hidden", id !== name);
}

export function renderEnd(state, onRestart) {
  const won = state.winner === "player";
  const el = $("end-screen");
  el.className = `screen ${won ? "win" : "lose"}`;
  el.innerHTML =
    `<div class="end-icon">${won ? "🏆🏮✨" : "🌊🕯️🌑"}</div>
     <h1>${won ? "YOU WIN!" : "YOU LOSE"}</h1>
     <p class="end-sub">${won
       ? "The Keeper bows. Every lantern on the stair burns for you."
       : "The tide takes your lantern… this time. Relight and duel again!"}</p>
     <div class="end-stats">❤ Your HP: <b>${state.player.hp}/${state.player.maxHp}</b>
       &nbsp;·&nbsp; 🧙 Keeper HP: <b>${state.foe.hp}/${state.foe.maxHp}</b><br>
       ⚔ Turns fought: <b>${state.turn}</b> &nbsp;·&nbsp; 🏮 Final Combo: <b>×${Math.max(1, state.combo)}</b></div>
     <button class="big-btn" id="again-btn">↻ &nbsp;DUEL AGAIN</button>`;
  showScreen("end-screen");
  $("again-btn").addEventListener("click", onRestart);
}
