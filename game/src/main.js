// Three Logs Left — boot + input + loop.
// ?shot=1..4 -> adegan staging deterministik (screenshot).
// Tanpa parameter -> layar judul, klik untuk mulai bermain.
'use strict';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotParam = Number(params.get('shot') || 0);

let S;
let keys = new Set();
let lastTs = 0;
let frozenT = 0.6;

function startGame() {
  if (shotParam >= 1 && shotParam <= 4) {
    S = buildShot(shotParam);
  } else {
    S = newGameState();
    // Layar judul memakai dunia siang yang sama dengan gameplay.
    S.night = false;
    S.dayLabel = 'DAY 1 — 08:00';
  }
  window.__threeLogsLeft = S; // untuk playtest / debug
}

/** Klik: mulai (title) / ayun kapak (play) / tombol keputusan / ulang (win/lose). */
function onClick(e) {
  ensureAudio();
  const rect = canvas.getBoundingClientRect();
  const cx = ((e.clientX - rect.left) / rect.width) * WORLD.w;
  const cy = ((e.clientY - rect.top) / rect.height) * WORLD.h;
  if (!S) return;
  if (S.screen === 'title') { S.screen = 'play'; return; }
  if (S.screen === 'win' || S.screen === 'lose') { S = newGameState(); S.screen = 'play'; window.__threeLogsLeft = S; return; }
  if (S.frozen) return;
  // Tombol keputusan (shot 2 / malam di dekat api).
  if (S.buttons) {
    const b = S.buttons;
    if (cx >= b.feed.x && cx <= b.feed.x + b.feed.w && cy >= b.feed.y && cy <= b.feed.y + b.feed.h) { feedFire(S); return; }
    if (cx >= b.fix.x && cx <= b.fix.x + b.fix.w && cy >= b.fix.y && cy <= b.fix.y + b.fix.h) { fixBrokenFence(S); return; }
  }
  // Klik di dunia: arahkan Mara + ayun kapak ke titik itu.
  S.mara.facing = cx >= S.mara.x ? 1 : -1;
  maraSwing(S);
}

function onKey(e) {
  if (e.repeat) return;
  keys.add(e.code);
  if (!S || S.frozen) return;
  if (S.screen === 'title' && (e.code === 'Enter' || e.code === 'Space')) { S.screen = 'play'; return; }
  if (S.screen !== 'play') return;
  if (e.code === 'KeyE') {
    if (S.craftOpen) {
      // Craft resep pertama yang mampu dibuat (FENCE dulu, lalu AXE).
      const r = RECIPES.find((rec) => canCraftRecipe(rec, S.inv));
      if (r) craftRecipe(S, r);
    } else {
      maraInteract(S);
    }
  }
  if (e.code === 'KeyF') feedFire(S);
  if (e.code === 'KeyR') fixBrokenFence(S);
  if (e.code === 'KeyQ') maraEat(S);
  if (e.code === 'Space') maraSwing(S);
  if (e.code === 'KeyM') muted = !muted;
  if (e.code === 'Escape') S.craftOpen = false;
}

function loop(ts) {
  const dt = Math.min(0.05, (ts - lastTs) / 1000 || 0);
  lastTs = ts;
  if (!S.frozen && S.screen === 'play') updateGame(S, dt, keys);
  const t = S.frozen ? frozenT : S.time;
  drawFrame(ctx, S, t);
  requestAnimationFrame(loop);
}

window.addEventListener('keydown', onKey);
window.addEventListener('keyup', (e) => keys.delete(e.code));
canvas.addEventListener('mousedown', onClick);

// Font OFL lokal harus termuat sebelum frame pertama digambar,
// supaya teks HUD memakai Rubik Mono One / Atkinson Hyperlegible.
Promise.all([
  document.fonts.load('20px "Rubik Mono One"'),
  document.fonts.load('bold 16px "Atkinson Hyperlegible"'),
  document.fonts.ready,
]).catch(() => {}).finally(() => {
  startGame();
  requestAnimationFrame(loop);
});
