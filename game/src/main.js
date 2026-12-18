// LANTERNFALL boot: screens, input (mouse + keyboard), screenshot poses.
import { endTurn, log, newDuel, playCard } from "./engine.js";
import { render, renderEnd, showScreen } from "./render.js";
import { sfx } from "./audio.js";

let state = newDuel();

function refresh() {
  if (state.winner) {
    renderEnd(state, restart);
    if (state.winner === "player") sfx.win(); else sfx.lose();
  } else {
    showScreen("table-screen");
    render(state, { play, endTurn: doEndTurn });
  }
}

function play(index) {
  const card = state.player.hand[index];
  const events = playCard(state, index);
  if (!events) { sfx.click(); return; }
  if (card.atk) sfx.hit(); else if (card.shield) sfx.shield(); else sfx.play();
  refresh();
}

function doEndTurn() {
  sfx.click();
  endTurn(state);
  refresh();
}

function restart() {
  state = newDuel((Date.now() % 100000) + 7);
  refresh();
}

document.getElementById("start-btn").addEventListener("click", () => {
  sfx.play();
  state = newDuel(20261218);
  refresh();
});

window.addEventListener("keydown", (e) => {
  if (document.getElementById("title-screen").classList.contains("hidden") === false) {
    if (e.key === "Enter" || e.key === " ") document.getElementById("start-btn").click();
    return;
  }
  if (state.winner) {
    if (e.key === "Enter") restart();
    return;
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= state.player.hand.length) play(n - 1);
  else if (e.key === "Enter") doEndTurn();
});

// Deterministic poses so screenshots show the real game at its best.
const shot = new URLSearchParams(location.search).get("shot");
if (shot === "table") {
  state = newDuel(42);
  state.turn = 4; state.energy = 4; state.maxEnergy = 4;
  state.combo = 2; state.comboSuit = "ember";
  state.player.hp = 23; state.player.shield = 8; state.player.lastSuit = "ember";
  state.foe.hp = 19; state.foe.shield = 6; state.foe.burn = 2; state.foe.lastSuit = "grove";
  state.intent = {
    card: { id: "floodgate", name: "Floodgate", suit: "tide", cost: 3, atk: 12,
            text: "Strike 12. Gain 6 Shield.", kind: "strike", shield: 6 },
    label: "Strike 12 🌊",
  };
  log(state, "Pyre Lance hits for 15 (counter! ×1.5) 🔥");
  log(state, "Keeper intends Strike 12 — counter with Gale ✦!");
  state.played = [{ side: "player", card: {
    id: "pyre-lance", name: "Pyre Lance", suit: "ember", cost: 2, atk: 10,
    text: "Strike 10.", kind: "strike",
  } }];
  refresh();
} else if (shot === "win") {
  state = newDuel(42);
  state.turn = 9; state.combo = 3; state.comboSuit = "tide";
  state.player.hp = 14; state.foe.hp = 0; state.winner = "player"; state.phase = "over";
  refresh();
} else if (shot === "loss") {
  state = newDuel(42);
  state.turn = 11; state.combo = 1;
  state.player.hp = 0; state.foe.hp = 12; state.winner = "foe"; state.phase = "over";
  refresh();
} else if (shot === "title") {
  showScreen("title-screen");
}
