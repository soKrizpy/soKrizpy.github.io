import { renderArcadeGame } from "./gameArcade.js";

// =========================
// KEBAKARAN GAME
// =========================

// Konfigurasi khusus topik kebakaran.
export function renderGameKebakaran(app, state, onComplete) {
  renderArcadeGame(app, state, onComplete, {
    title: "Simulasi Kebakaran",
    description: "pahami langkah awal saat kebakaran terjadi.",
    gameUrl: "https://arcade.makecode.com/---run?id=S19399-40365-73860-83529",
  });
}
