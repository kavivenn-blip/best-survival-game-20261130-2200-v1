// Three Logs Left — palette + small canvas helpers.
// Palet final L2 (style-guide.md §6): 5 warna utama + cokelat kayu + asap.
// Semua gambar game memakai keluarga warna ini; tidak ada warna di luarnya
// kecuali turunan terang/gelap dari warna yang sama.
'use strict';

const PALETTE = {
  forestGreen: '#3E7A4E', // hijau hutan siang — daun, rumput, dunia siang
  nightBlue: '#1B2A4A',   // biru malam gelap — langit malam, bayangan, bahaya
  fireOrange: '#E8862E',  // jingga api unggun — api, cahaya malam, aksen hangat
  sandCream: '#E8DCC3',   // krem tulang/pasir — tanah, kayu terang, panel HUD
  dangerRed: '#B3372E',   // merah bahaya — bar health rendah, mata makhluk
  woodBrown: '#6B4A2F',   // cokelat kayu (pendukung) — batang, tunggul, pagar
  smokePale: '#D8D2C4',   // asap krem pucat — kolom asap, BUKAN hijau
  // Turunan (terang/gelap dari warna di atas — bukan warna baru):
  leafDark: '#2F5D3C',
  leafLight: '#4E8A5C',
  woodDark: '#4A3220',
  woodLight: '#8A6238',
  nightDeep: '#101B33',
  nightSoft: '#2C3E63',
  flameMid: '#F0A13E',
  flameCore: '#F5D67A',
  skinTone: '#D9B98C',
  hairDark: '#3A2A1A',
  steelPale: '#D8D2C4',
  wolfGrey: '#5A6478',
  wolfDark: '#232F4A',
};

const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const lerp = (a, b, t) => a + (b - a) * t;

/** Deterministic PRNG (mulberry32) — dunia yang sama di tiap run. */
function seededRandom(seed) {
  let s = seed >>> 0;
  return function () {
    s = (s + 0x6D2B79F5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Campur dua warna hex -> hex. */
function mixHex(a, b, t) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16));
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  const out = pa.map((v, i) => Math.round(lerp(v, pb[i], t)));
  return '#' + out.map((v) => v.toString(16).padStart(2, '0')).join('');
}

/** hex + alpha -> rgba() string. */
function hexA(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/** Elips terisi. */
function fillEllipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Persegi bersudut membulat (path saja, tanpa fill). */
function roundRectPath(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Bayangan kontak elips di tanah — penanda posisi tiap objek (R10). */
function contactShadow(ctx, x, y, rx, ry, alpha) {
  ctx.save();
  ctx.fillStyle = `rgba(16,27,51,${alpha})`;
  fillEllipse(ctx, x, y, rx, ry);
  ctx.restore();
}

/** Garis lurus tebal (dipakai untuk gagang, kaki, rel pagar). */
function thickLine(ctx, x1, y1, x2, y2, width, color) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
  ctx.restore();
}
