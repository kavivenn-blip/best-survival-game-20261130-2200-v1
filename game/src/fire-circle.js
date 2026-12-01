// Three Logs Left — the Fire Circle (signature device).
// Api + radius cahaya + busur pagar: garis pertahanan yang terlihat,
// meter bahan bakar (besar lingkaran = sisa kayu), dan focal point tiap
// shot malam. Falloff cepat + glow hangat + rim light (R6).
// Asap: kolom vertikal tipis krem pucat (R1), BUKAN bola bertumpuk / hijau.
'use strict';

/** Radius cahaya dari bahan bakar (0-100) — meter yang terlihat. */
function fireLightRadius(fuel) {
  return 120 + fuel * 1.9;
}

/** Nyala api — 3 lapis lidah dengan flicker deterministik dari t. */
function drawFireFlames(ctx, x, y, fuel, t) {
  const strength = 0.45 + (fuel / 100) * 0.75;
  const flick = (i) => Math.sin(t * 9 + i * 2.1) * 4 + Math.sin(t * 23 + i) * 2;
  ctx.save();
  // Lidah luar (jingga).
  ctx.fillStyle = PALETTE.fireOrange;
  ctx.beginPath();
  ctx.moveTo(x - 26 * strength, y + 6);
  ctx.quadraticCurveTo(x - 30 * strength, y - 34 * strength + flick(0), x - 6 + flick(1), y - 62 * strength);
  ctx.quadraticCurveTo(x + 4, y - 78 * strength + flick(2), x + 10, y - 52 * strength);
  ctx.quadraticCurveTo(x + 30 * strength, y - 30 * strength, x + 26 * strength, y + 6);
  ctx.closePath();
  ctx.fill();
  // Lidah tengah (jingga terang).
  ctx.fillStyle = PALETTE.flameMid;
  ctx.beginPath();
  ctx.moveTo(x - 17 * strength, y + 6);
  ctx.quadraticCurveTo(x - 20 * strength, y - 26 * strength + flick(3), x - 2 + flick(4), y - 46 * strength);
  ctx.quadraticCurveTo(x + 6, y - 58 * strength, x + 8, y - 38 * strength);
  ctx.quadraticCurveTo(x + 18 * strength, y - 20 * strength, x + 17 * strength, y + 6);
  ctx.closePath();
  ctx.fill();
  // Inti (krem kekuningan).
  ctx.fillStyle = PALETTE.flameCore;
  ctx.beginPath();
  ctx.moveTo(x - 9 * strength, y + 6);
  ctx.quadraticCurveTo(x - 11 * strength, y - 16 * strength + flick(5), x + flick(6), y - 28 * strength);
  ctx.quadraticCurveTo(x + 10 * strength, y - 14 * strength, x + 9 * strength, y + 6);
  ctx.closePath();
  ctx.fill();
  // Bara: titik-titik jingga terang di dasar.
  ctx.fillStyle = '#F7DC7A';
  for (let i = 0; i < 5; i++) {
    const bx = x - 18 + i * 9;
    fillEllipse(ctx, bx, y + 2 + Math.sin(t * 5 + i * 3) * 1.5, 2.5, 2);
  }
  ctx.restore();
}

/** Glow + kolam cahaya di tanah — falloff cepat (R6). */
function drawFireGlow(ctx, x, y, fuel, night) {
  const r = fireLightRadius(fuel);
  ctx.save();
  // Kolam cahaya elips di tanah.
  const pool = ctx.createRadialGradient(x, y + 10, 10, x, y + 10, r);
  pool.addColorStop(0, hexA(PALETTE.fireOrange, night ? 0.5 : 0.28));
  pool.addColorStop(0.55, hexA(PALETTE.fireOrange, night ? 0.22 : 0.1));
  pool.addColorStop(1, hexA(PALETTE.fireOrange, 0));
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(x, y + 10, r, r * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  // Halo di sekitar nyala.
  const halo = ctx.createRadialGradient(x, y - 20, 4, x, y - 20, r * 0.55);
  halo.addColorStop(0, hexA('#F5D67A', night ? 0.55 : 0.3));
  halo.addColorStop(0.5, hexA(PALETTE.fireOrange, night ? 0.28 : 0.12));
  halo.addColorStop(1, hexA(PALETTE.fireOrange, 0));
  ctx.fillStyle = halo;
  ctx.fillRect(x - r, y - r, r * 2, r * 2);
  ctx.restore();
}

/** Kolom asap vertikal tipis, krem pucat, naik + hanyut ke kiri (R1).
 *  8 kepul bertumpang-tindih supaya terbaca sebagai kolom, bukan titik. */
function drawSmokeColumn(ctx, x, y, t, night) {
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const age = ((t * 0.3 + i / 8) % 1);
    const px = x - 10 - age * 42;
    const py = y - 66 - age * 170;
    const pr = 6 + age * 14;
    ctx.fillStyle = hexA(PALETTE.smokePale, (night ? 0.5 : 0.65) * (1 - age) * 0.75);
    ctx.beginPath();
    ctx.ellipse(px, py, pr * 0.6, pr, 0.15, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Overlay kegelapan malam dengan lubang cahaya di api (R6: falloff cepat).
 *  Alpha dijaga supaya dunia di luar cahaya tetap terbaca sebagai bentuk,
 *  bukan lubang hitam — pagar + serigala + shelter harus terlihat. */
function drawNightDarkness(ctx, fuel) {
  const x = WORLD.fireX, y = WORLD.fireY;
  const r = fireLightRadius(fuel);
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.35, x, y, r * 1.45);
  g.addColorStop(0, 'rgba(27,42,74,0)');
  g.addColorStop(0.45, 'rgba(27,42,74,0.18)');
  g.addColorStop(0.8, 'rgba(27,42,74,0.55)');
  g.addColorStop(1, 'rgba(16,27,51,0.72)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.restore();
}
