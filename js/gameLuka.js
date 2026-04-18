import { renderArcadeGame } from "./gameArcade.js";

// =========================
// LUKA BAKAR GAME
// =========================

// Konfigurasi khusus topik luka bakar.
export function renderGameLuka(app, state, onComplete) {
  renderArcadeGame(app, state, onComplete, {
    title: "Simulasi Luka Bakar",
    description: "fokus pada langkah pertolongan pertama yang tepat.",
    gameUrl: "https://arcade.makecode.com/---run?id=S22223-57788-89016-15229",
  });
}
