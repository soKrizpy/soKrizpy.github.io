import { renderArcadeGame } from "./gameArcade.js";

// =========================
// TERSEDAK GAME
// =========================

// Konfigurasi khusus topik tersedak.
export function renderGameTersedak(app, state, onComplete) {
  renderArcadeGame(app, state, onComplete, {
    title: "Simulasi Tersedak",
    description: "ikuti langkah penanganan tersedak dengan tenang.",
    gameUrl: "https://arcade.makecode.com/---run?id=S20319-02076-43947-31576",
  });
}
