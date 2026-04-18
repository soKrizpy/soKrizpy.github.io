// =========================
// GAME ROUTER
// =========================

import { renderGameGempa } from "./gameGempa.js";
import { renderGameTersedak } from "./gameTersedak.js";
import { renderGameKebakaran } from "./gameKebakaran.js";
import { renderGameLuka } from "./gameLuka.js";

// Menentukan renderer game yang dipakai berdasarkan topik aktif di state.
export function startGame(app, state, next) {
  if (state.currentTopic === "tersedak") {
    renderGameTersedak(app, state, next);
  } else if (state.currentTopic === "kebakaran") {
    renderGameKebakaran(app, state, next);
  } else if (state.currentTopic === "luka") {
    renderGameLuka(app, state, next);
  } else {
    renderGameGempa(app, state, next);
  }
}
