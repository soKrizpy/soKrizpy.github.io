import { renderArcadeGame } from "./gameArcade.js";

// =========================
// GEMPA GAME
// =========================

// Konfigurasi khusus topik gempa.
export function renderGameGempa(app, state, onComplete) {
  renderArcadeGame(app, state, onComplete, {
    title: "Simulasi Gempa",
    description: "selesaikan simulasi dengan tepat.",
    fallbackName: "Pahlawan",
    gameUrl: "https://arcade.makecode.com/---run?id=_Kcbhd6XFJEvv",
  });
}
