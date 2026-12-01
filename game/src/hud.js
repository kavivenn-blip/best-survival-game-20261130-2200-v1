// Three Logs Left — HUD: papan kayu, satu seni dengan dunia (kriteria 4).
// Bar Health merah + Hunger jingga (style-guide §7), angka ≥18px di 1280,
// inventory 6 slot, chip hari/malam, tombol keputusan, layar judul/menang/kalah.
'use strict';

const DISPLAY_FONT = '"Rubik Mono One", monospace';
const BODY_FONT = '"Atkinson Hyperlegible", sans-serif';

/** Panel papan kayu cokelat + krem — dipakai HUD + panel craft. */
function drawWoodPanel(ctx, x, y, w, h) {
  ctx.save();
  ctx.fillStyle = PALETTE.woodBrown;
  roundRectPath(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.strokeStyle = hexA(PALETTE.woodLight, 0.7);
  ctx.lineWidth = 1.5;
  roundRectPath(ctx, x + 5, y + 5, w - 10, h - 10, 5);
  ctx.stroke();
  ctx.restore();
}

/** Satu bar status (label + bar + angka). Panjang bar = nilai persis. */
function drawStatusBar(ctx, x, y, w, label, value, fillColor) {
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.font = 'bold 15px ' + BODY_FONT;
  ctx.fillStyle = PALETTE.sandCream;
  ctx.fillText(label, x, y + 15);
  // Latar bar.
  ctx.fillStyle = '#101B33';
  roundRectPath(ctx, x + 78, y, w, 20, 5);
  ctx.fill();
  // Isi bar — lebar = value% dari w (P2-4: sesuai angka §6, jangan salin thumbnail).
  const fw = Math.max(0, Math.round((w * clamp(value, 0, 100)) / 100));
  if (fw > 0) {
    ctx.fillStyle = fillColor;
    roundRectPath(ctx, x + 80, y + 2, fw - 4 > 0 ? fw - 4 : fw, 16, 4);
    ctx.fill();
  }
  // Angka besar di kanan bar.
  ctx.font = 'bold 19px ' + BODY_FONT;
  ctx.fillStyle = PALETTE.sandCream;
  ctx.textAlign = 'right';
  ctx.fillText(String(Math.round(value)), x + w + 118, y + 17);
  ctx.restore();
}

/** Panel status kiri atas: nama + Health + Hunger. */
function drawStatusPanel(ctx, S) {
  const x = 16, y = 16, w = 316, h = 104;
  drawWoodPanel(ctx, x, y, w, h);
  ctx.save();
  ctx.fillStyle = PALETTE.sandCream;
  ctx.font = '16px ' + DISPLAY_FONT;
  ctx.textAlign = 'left';
  ctx.fillText('MARA THE KEEPER', x + 16, y + 26);
  drawStatusBar(ctx, x + 16, y + 40, 168, 'HEALTH', S.mara.health, PALETTE.dangerRed);
  drawStatusBar(ctx, x + 16, y + 68, 168, 'HUNGER', S.mara.hunger, PALETTE.fireOrange);
  ctx.restore();
}

/** Chip hari/malam + meter api + kondisi pagar, kanan atas. */
function drawDayChip(ctx, S) {
  const x = 948, y = 16, w = 316, h = 52;
  drawWoodPanel(ctx, x, y, w, h);
  ctx.save();
  ctx.fillStyle = PALETTE.sandCream;
  ctx.font = '21px ' + DISPLAY_FONT;
  ctx.textAlign = 'center';
  ctx.fillText(S.dayLabel, x + w / 2, y + 35);
  ctx.restore();
  // Meter api + pagar di bawah chip.
  const y2 = y + 62;
  drawWoodPanel(ctx, x, y2, w, 30);
  ctx.save();
  ctx.font = 'bold 14px ' + BODY_FONT;
  // L4: teks peringatan memakai flameCore, bukan dangerRed — merah di atas
  // panel cokelat kontrasnya ~1,1:1 (hampir tak terbaca); flameCore ~5,8:1.
  ctx.fillStyle = PALETTE.flameCore;
  ctx.textAlign = 'left';
  ctx.fillText(S.fireFuel < 25 ? 'FUEL LOW' : 'FIRE ' + Math.round(S.fireFuel), x + 14, y2 + 20);
  const broken = S.fence.filter((s) => s.broken).length;
  ctx.fillStyle = broken > 0 ? PALETTE.flameCore : PALETTE.sandCream;
  ctx.textAlign = 'right';
  ctx.fillText(broken > 0 ? `FENCE BROKEN ×${broken}` : `FENCE ${S.fence.length - broken}/${S.fence.length}`, x + w - 14, y2 + 20);
  ctx.restore();
}

/** Indikator ancaman — jumlah makhluk dekat, tengah atas. */
function drawThreatIndicator(ctx, S) {
  const near = S.wolves.filter((w) => !w.dead && w.state !== 'approach').length;
  const approaching = S.wolves.filter((w) => !w.dead).length;
  if (approaching === 0) return;
  const label = near > 0 ? `${approaching} CREATURE${approaching > 1 ? 'S' : ''} NEAR` : `${approaching} CREATURE${approaching > 1 ? 'S' : ''} IN THE DARK`;
  ctx.save();
  ctx.font = 'bold 17px ' + BODY_FONT;
  const w = ctx.measureText(label).width + 44;
  const x = (WORLD.w - w) / 2, y = 18;
  ctx.fillStyle = hexA('#101B33', 0.8);
  roundRectPath(ctx, x, y, w, 30, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dangerRed;
  ctx.lineWidth = 2;
  ctx.stroke();
  // Ikon mata.
  ctx.fillStyle = PALETTE.dangerRed;
  fillEllipse(ctx, x + 20, y + 15, 4, 4);
  fillEllipse(ctx, x + 32, y + 15, 4, 4);
  ctx.fillStyle = PALETTE.sandCream;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 42, y + 16);
  ctx.restore();
}

/** Ikon mini tiap isi inventory (digambar, bukan emoji). */
function drawInventoryIcon(ctx, kind, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#101B33';
  if (kind === 'wood') {
    ctx.fillStyle = PALETTE.woodBrown;
    ctx.fillRect(-14, -6, 28, 12);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(-14, -6, 28, 4);
    ctx.fillStyle = PALETTE.sandCream;
    fillEllipse(ctx, 14, 0, 3, 6);
  } else if (kind === 'berries') {
    ctx.fillStyle = PALETTE.dangerRed;
    fillEllipse(ctx, -8, 4, 6, 6);
    fillEllipse(ctx, 6, -2, 6, 6);
    fillEllipse(ctx, 2, 8, 5, 5);
    ctx.fillStyle = PALETTE.leafDark;
    ctx.fillRect(-2, -12, 8, 4);
  } else if (kind === 'stone') {
    ctx.fillStyle = '#9A8F74';
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.lineTo(-4, -10);
    ctx.lineTo(12, -6);
    ctx.lineTo(10, 8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'fence') {
    ctx.fillStyle = PALETTE.woodBrown;
    ctx.fillRect(-4, -14, 8, 28);
    ctx.beginPath();
    ctx.moveTo(-4, -14);
    ctx.lineTo(0, -22);
    ctx.lineTo(4, -14);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(-14, -4, 28, 5);
  } else if (kind === 'axe') {
    ctx.strokeStyle = PALETTE.woodBrown;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-12, 12);
    ctx.lineTo(10, -12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.steelPale;
    ctx.beginPath();
    ctx.moveTo(10, -12);
    ctx.lineTo(20, -8);
    ctx.lineTo(16, 2);
    ctx.lineTo(8, -2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  } else if (kind === 'pelt') {
    ctx.fillStyle = PALETTE.wolfGrey;
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 11, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.wolfDark;
    fillEllipse(ctx, -8, -4, 6, 4);
  }
  ctx.restore();
}

/** Strip inventory 6 slot, kiri bawah. */
function drawInventoryStrip(ctx, S) {
  const slots = [
    ['wood', S.inv.wood], ['berries', S.inv.berries], ['stone', S.inv.stone],
    ['fence', S.inv.fence], ['axe', S.inv.axe], ['pelt', S.inv.pelt],
  ];
  const labels = ['WOOD', 'BERRIES', 'STONE', 'FENCE', 'AXE', 'PELT'];
  const x0 = 16, y0 = 640, size = 58, gap = 8;
  ctx.save();
  slots.forEach(([kind, count], i) => {
    const x = x0 + i * (size + gap), y = y0;
    drawWoodPanel(ctx, x, y, size, size);
    drawInventoryIcon(ctx, kind, x + size / 2, y + size / 2 - 4);
    // Jumlah di pojok kanan bawah slot.
    ctx.font = 'bold 16px ' + BODY_FONT;
    ctx.textAlign = 'right';
    ctx.fillStyle = PALETTE.sandCream;
    ctx.strokeStyle = '#101B33';
    ctx.lineWidth = 3;
    const txt = kind === 'axe' ? (count >= 2 ? 'II' : 'I') : String(count);
    ctx.strokeText(txt, x + size - 6, y + size - 6);
    ctx.fillText(txt, x + size - 6, y + size - 6);
    ctx.font = 'bold 10px ' + BODY_FONT;
    ctx.textAlign = 'center';
    ctx.fillStyle = hexA(PALETTE.sandCream, 0.75);
    ctx.fillText(labels[i], x + size / 2, y + size + 13);
  });
  ctx.restore();
}

/** Tombol keputusan shot 2: FEED FIRE atau FIX FENCE (1 kayu masing-masing). */
function drawDecisionButtons(ctx, S) {
  const y = 640, bw = 208, bh = 58;
  const feed = { x: 470, y, w: bw, h: bh, label: 'FEED FIRE', sub: '1 WOOD · [F]', enabled: S.inv.wood >= 1 };
  const fix = { x: 694, y, w: bw, h: bh, label: 'FIX FENCE', sub: '1 WOOD · [R]', enabled: S.inv.wood >= 1 && S.fence.some((s) => s.broken) };
  S.buttons = { feed, fix };
  [feed, fix].forEach((b) => {
    ctx.save();
    ctx.fillStyle = b.enabled ? PALETTE.fireOrange : '#4A4A42';
    roundRectPath(ctx, b.x, b.y, b.w, b.h, 8);
    ctx.fill();
    ctx.strokeStyle = '#101B33';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = b.enabled ? '#101B33' : hexA(PALETTE.sandCream, 0.6);
    ctx.font = '19px ' + DISPLAY_FONT;
    ctx.textAlign = 'center';
    ctx.fillText(b.label, b.x + b.w / 2, b.y + 26);
    ctx.font = 'bold 13px ' + BODY_FONT;
    ctx.fillText(b.sub, b.x + b.w / 2, b.y + 46);
    ctx.restore();
  });
}

/** Baris petunjuk konteks, tengah bawah. */
function drawContextPrompt(ctx, S) {
  if (!S.prompt) return;
  ctx.save();
  ctx.font = 'bold 16px ' + BODY_FONT;
  const w = ctx.measureText(S.prompt).width + 28;
  const x = (WORLD.w - w) / 2, y = 606;
  ctx.fillStyle = hexA('#101B33', 0.75);
  roundRectPath(ctx, x, y, w, 28, 6);
  ctx.fill();
  ctx.fillStyle = PALETTE.sandCream;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(S.prompt, WORLD.w / 2, y + 15);
  ctx.restore();
}

/** Teks melayang (damage, pickup) di ruang dunia. */
function drawFloatingTexts(ctx, S) {
  ctx.save();
  ctx.textAlign = 'center';
  S.floaters.forEach((f) => {
    const age = 1 - f.life / f.maxLife;
    ctx.globalAlpha = clamp(f.life / f.maxLife, 0, 1);
    ctx.font = 'bold 26px ' + BODY_FONT;
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#101B33';
    ctx.strokeText(f.text, f.x, f.y - age * 46);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y - age * 46);
  });
  ctx.restore();
}

/** Layar judul — judul + subjudul + kontrol, di atas dunia siang. */
function drawTitleScreen(ctx, S, t) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,27,51,0.55)';
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.sandCream;
  ctx.font = '58px ' + DISPLAY_FONT;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#101B33';
  ctx.strokeText('THREE LOGS LEFT', WORLD.w / 2, 240);
  ctx.fillText('THREE LOGS LEFT', WORLD.w / 2, 240);
  ctx.font = '26px ' + DISPLAY_FONT;
  ctx.fillStyle = PALETTE.flameCore;
  ctx.fillText('7 NIGHTS OF FIREWOOD AND FENCES', WORLD.w / 2, 292);
  ctx.font = 'bold 18px ' + BODY_FONT;
  ctx.fillStyle = PALETTE.sandCream;
  ctx.fillText('Mara the Keeper gathers wood by day and holds the fire by night.', WORLD.w / 2, 340);
  ctx.fillText('Feed the fire, or fix the fence — three logs are never enough for both.', WORLD.w / 2, 368);
  ctx.font = 'bold 16px ' + BODY_FONT;
  ctx.fillStyle = hexA(PALETTE.sandCream, 0.85);
  ctx.fillText('WASD / ARROWS — move   ·   CLICK — chop / fight   ·   E — gather / craft', WORLD.w / 2, 420);
  ctx.fillText('F — feed fire (1 wood)   ·   R — fix fence (1 wood)   ·   Q — eat berries', WORLD.w / 2, 446);
  if (Math.floor(t * 1.6) % 2 === 0) {
    ctx.font = '22px ' + DISPLAY_FONT;
    ctx.fillStyle = PALETTE.fireOrange;
    ctx.fillText('— CLICK TO BEGIN —', WORLD.w / 2, 520);
  }
  ctx.restore();
}

/** Layar menang / kalah. */
function drawEndScreen(ctx, S, won) {
  ctx.save();
  ctx.fillStyle = won ? 'rgba(62,122,78,0.72)' : 'rgba(27,42,74,0.78)';
  ctx.fillRect(0, 0, WORLD.w, WORLD.h);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.sandCream;
  ctx.font = '54px ' + DISPLAY_FONT;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#101B33';
  const title = won ? 'SEVEN NIGHTS HELD' : (S.deathCause === 'hunger' ? 'OUT OF FOOD' : 'THE FIRE WENT OUT');
  ctx.strokeText(title, WORLD.w / 2, 300);
  ctx.fillText(title, WORLD.w / 2, 300);
  ctx.font = 'bold 19px ' + BODY_FONT;
  ctx.fillText(
    won
      ? `Mara kept the fire alive through 7 nights. Wood gathered: ${S.stats.wood}. Wolves down: ${S.stats.wolvesDown}.`
      : (S.deathCause === 'hunger'
        ? `Hunger took Mara on day ${S.day}. The Grey Watchers own the clearing now.`
        : `Night ${S.day} took Mara. The Grey Watchers own the clearing now.`),
    WORLD.w / 2, 352,
  );
  ctx.font = '20px ' + DISPLAY_FONT;
  ctx.fillStyle = PALETTE.flameCore;
  ctx.fillText('CLICK TO PLAY AGAIN', WORLD.w / 2, 420);
  ctx.restore();
}
