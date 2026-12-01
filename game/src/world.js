// Three Logs Left — the clearing: sky, ground, trees, shelter, fence, workbench.
// Satu sistem proyeksi: oblique 3/4 ringan di semua shot. Lapis ruang:
// depan (pohon bingkai) — tengah (hero + api + pagar) — latar (baris pohon jauh).
// Kayu digambar 2-nada dengan celah gelap (R2); pohon bervariasi bentuk/
// ukuran/penempatan (bukan 10 segitiga identik); asap kolom tipis krem pucat.
'use strict';

const WORLD = { w: 1280, h: 720, groundTop: 205, fireX: 820, fireY: 430 };

/** Bangun tata letak clearing dari seed tetap — sama di tiap run. */
function buildClearing() {
  const rnd = seededRandom(20261130);
  const trees = [];
  // Baris pohon jauh (latar, kecil + pudar) — 9 pohon bervariasi.
  for (let i = 0; i < 9; i++) {
    trees.push({
      x: 40 + i * 140 + rnd() * 60, y: 215 + rnd() * 18,
      s: 0.42 + rnd() * 0.22, kind: ['pine', 'oak', 'pine'][i % 3],
      back: true, lean: (rnd() - 0.5) * 0.08,
    });
  }
  // Pohon bingkai kiri-kanan (depan, besar) — 4 pohon, bentuk berbeda.
  trees.push({ x: 78, y: 330, s: 1.15, kind: 'pine', back: false, lean: 0.03 });
  trees.push({ x: 150, y: 260, s: 0.8, kind: 'oak', back: false, lean: -0.04 });
  trees.push({ x: 1215, y: 330, s: 1.1, kind: 'pine', back: false, lean: -0.03 });
  trees.push({ x: 1145, y: 255, s: 0.75, kind: 'birch', back: false, lean: 0.05 });
  // Pohon yang bisa ditebang (5) — tersebar, ukuran bervariasi.
  const chopTrees = [
    { x: 470, y: 300, s: 0.95, kind: 'pine', hp: 3 },
    { x: 1010, y: 470, s: 0.85, kind: 'oak', hp: 3 },
    { x: 330, y: 560, s: 0.7, kind: 'pine', hp: 3 },
    { x: 1120, y: 610, s: 0.78, kind: 'pine', hp: 3 },
    { x: 640, y: 610, s: 0.66, kind: 'birch', hp: 3 },
  ];
  const bushes = [
    { x: 300, y: 480, berries: 4, s: 1 },
    { x: 1085, y: 540, berries: 3, s: 0.85 },
  ];
  const stones = [
    { x: 255, y: 565, s: 1 }, { x: 955, y: 585, s: 0.8 }, { x: 700, y: 520, s: 0.6 },
  ];
  return { trees, chopTrees, bushes, stones };
}

/** Langit siang (krem terang) atau malam (biru gelap + bintang + bulan). */
function drawSky(ctx, night, t) {
  if (!night) {
    const g = ctx.createLinearGradient(0, 0, 0, 230);
    g.addColorStop(0, '#F2EAD6');
    g.addColorStop(0.6, PALETTE.sandCream);
    g.addColorStop(1, '#C9D6A8');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.w, 235);
    // Matahari siang — cakram krem pucat, bukan titik putih.
    ctx.fillStyle = hexA('#F7EFDA', 0.9);
    fillEllipse(ctx, 1080, 78, 46, 46);
    ctx.fillStyle = hexA('#FFF6DC', 0.55);
    fillEllipse(ctx, 1080, 78, 62, 62);
  } else {
    const g = ctx.createLinearGradient(0, 0, 0, 240);
    g.addColorStop(0, PALETTE.nightDeep);
    g.addColorStop(1, PALETTE.nightBlue);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, WORLD.w, 240);
    // Bintang — posisi seed tetap, kelip halus dari t.
    const rnd = seededRandom(77);
    for (let i = 0; i < 46; i++) {
      const sx = rnd() * WORLD.w, sy = rnd() * 170, r = 0.8 + rnd() * 1.4;
      ctx.fillStyle = hexA('#E8DCC3', 0.35 + 0.45 * Math.abs(Math.sin(t * 0.7 + i)));
      fillEllipse(ctx, sx, sy, r, r);
    }
    // Bulan sabit pucat.
    ctx.fillStyle = '#EDE4CC';
    fillEllipse(ctx, 180, 82, 34, 34);
    ctx.fillStyle = PALETTE.nightDeep;
    fillEllipse(ctx, 192, 74, 30, 30);
  }
}

/** Baris pohon jauh + kabut atmosfer (lapis latar). */
function drawDistantTreeline(ctx, night) {
  const base = night ? '#16223E' : '#5E8A63';
  const haze = night ? hexA('#1B2A4A', 0.45) : hexA('#E8DCC3', 0.4);
  ctx.fillStyle = base;
  for (let i = 0; i < 16; i++) {
    const x = i * 82 + 10, h = 55 + ((i * 37) % 40), w = 46 + ((i * 53) % 26);
    ctx.beginPath();
    ctx.moveTo(x - w / 2, 218);
    ctx.lineTo(x, 218 - h);
    ctx.lineTo(x + w / 2, 218);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = haze;
  ctx.fillRect(0, 150, WORLD.w, 75);
}

/** Tanah clearing + jalur tanah krem sebagai garis pandu mata (R5). */
function drawGround(ctx, night) {
  const g = ctx.createLinearGradient(0, WORLD.groundTop, 0, WORLD.h);
  if (!night) {
    g.addColorStop(0, '#7FA465');
    g.addColorStop(0.45, '#6F9A58');
    g.addColorStop(1, '#5E8A4E');
  } else {
    g.addColorStop(0, '#22314F');
    g.addColorStop(0.5, '#1C2A45');
    g.addColorStop(1, '#16223A');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, WORLD.groundTop, WORLD.w, WORLD.h - WORLD.groundTop);
  // Jalur tanah: dari bawah frame menuju api (garis pandu ke tengah).
  ctx.save();
  ctx.fillStyle = night ? '#3A3A2E' : '#C9B78F';
  ctx.beginPath();
  ctx.moveTo(600, WORLD.h);
  ctx.quadraticCurveTo(690, 570, WORLD.fireX - 30, WORLD.fireY + 55);
  ctx.quadraticCurveTo(860, 520, 850, WORLD.h);
  ctx.closePath();
  ctx.globalAlpha = night ? 0.3 : 0.55;
  ctx.fill();
  ctx.restore();
  // Rumpun rumput — tersebar, dua nada hijau (siang) / biru gelap (malam).
  const rnd = seededRandom(99);
  ctx.strokeStyle = night ? '#2C3E63' : '#4E8A5C';
  ctx.lineWidth = 2;
  for (let i = 0; i < 60; i++) {
    const x = rnd() * WORLD.w, y = 250 + rnd() * 450;
    if (Math.abs(x - WORLD.fireX) < 190 && Math.abs(y - WORLD.fireY) < 120) continue;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y - 9 - rnd() * 6);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 7, y - 8 - rnd() * 6);
    ctx.stroke();
  }
}

/** Batang kayu 2-nada dengan celah gelap vertikal (R2). */
function drawWoodTrunk(ctx, x, yTop, yBottom, w, lean) {
  ctx.save();
  ctx.translate(x, 0);
  ctx.rotate(lean);
  // Nada terang kiri, gelap kanan, celah gelap di tengah.
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x - w / 2, yTop, w * 0.55, yBottom - yTop);
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(x - w / 2 + w * 0.55, yTop, w * 0.45, yBottom - yTop);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 1.5, yTop, 3, yBottom - yTop);
  // Celah sisik: garis-garis gelap pendek berselang.
  ctx.fillStyle = hexA(PALETTE.woodDark, 0.75);
  for (let yy = yTop + 8; yy < yBottom - 6; yy += 16) {
    ctx.fillRect(x - w / 2 + 3, yy, w * 0.28, 2.5);
    ctx.fillRect(x + w * 0.2, yy + 8, w * 0.3, 2.5);
  }
  ctx.restore();
}

/** Satu pohon: pinus / ek / birch — bentuk + ukuran bervariasi. */
function drawTree(ctx, tree, night) {
  const { x, y, s, kind, lean } = tree;
  const outline = night ? '#0C1426' : PALETTE.nightBlue;
  contactShadow(ctx, x, y + 4, 34 * s, 9 * s, night ? 0.5 : 0.28);
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.lineJoin = 'round';
  if (kind === 'pine') {
    drawWoodTrunk(ctx, x, y - 95 * s, y, 20 * s, lean);
    // Tiga lapis segitiga — gelap di kiri, terang di kanan (cel 2 nada).
    const layers = [[-88, 74], [-58, 62], [-28, 48]];
    layers.forEach(([dy, w], i) => {
      const cy = y - 150 * s + i * 34 * s;
      ctx.fillStyle = i === 2 ? PALETTE.leafLight : PALETTE.forestGreen;
      ctx.beginPath();
      ctx.moveTo(x - w * s, cy + 40 * s);
      ctx.lineTo(x, cy);
      ctx.lineTo(x + w * s, cy + 40 * s);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = hexA(PALETTE.leafDark, 0.55);
      ctx.beginPath();
      ctx.moveTo(x - w * s, cy + 40 * s);
      ctx.lineTo(x, cy);
      ctx.lineTo(x, cy + 40 * s);
      ctx.closePath();
      ctx.fill();
    });
  } else if (kind === 'oak') {
    drawWoodTrunk(ctx, x, y - 70 * s, y, 24 * s, lean);
    const blobs = [[-18, -95, 52], [28, -105, 58], [0, -135, 55], [-38, -70, 38], [42, -72, 36]];
    blobs.forEach(([dx, dy, r], i) => {
      ctx.fillStyle = i % 2 ? PALETTE.leafLight : PALETTE.forestGreen;
      fillEllipse(ctx, x + dx * s, y + dy * s, r * s, r * s * 0.82);
      ctx.stroke();
    });
    ctx.fillStyle = hexA(PALETTE.leafDark, 0.4);
    fillEllipse(ctx, x - 20 * s, y - 80 * s, 40 * s, 30 * s);
  } else {
    // Birch: batang pucat beruas + tajuk kecil.
    ctx.fillStyle = PALETTE.sandCream;
    ctx.fillRect(x - 7 * s, y - 130 * s, 14 * s, 130 * s);
    ctx.fillStyle = PALETTE.woodDark;
    for (let yy = y - 120 * s; yy < y - 10 * s; yy += 22 * s) ctx.fillRect(x - 7 * s, yy, 14 * s, 3);
    ctx.fillStyle = PALETTE.leafLight;
    fillEllipse(ctx, x, y - 150 * s, 46 * s, 34 * s);
    ctx.fillStyle = PALETTE.forestGreen;
    fillEllipse(ctx, x - 14 * s, y - 140 * s, 34 * s, 26 * s);
    ctx.stroke();
  }
  ctx.restore();
}

/** Tunggul 2-nada dengan cincin kayu — titik tumpu aksi tebang (R8). */
function drawStump(ctx, x, y, s) {
  contactShadow(ctx, x, y + 3, 30 * s, 7 * s, 0.3);
  ctx.save();
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(x - 24 * s, y - 34 * s, 48 * s, 34 * s);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 24 * s, y - 34 * s, 6 * s, 34 * s);
  ctx.fillRect(x + 18 * s, y - 34 * s, 6 * s, 34 * s);
  ctx.fillStyle = PALETTE.sandCream;
  fillEllipse(ctx, x, y - 34 * s, 24 * s, 8 * s);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y - 34 * s, 16 * s, 5 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(x, y - 34 * s, 8 * s, 2.5 * s, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Semak beri — buah merah terlihat, bisa dipetik (bukan dekorasi). */
function drawBerryBush(ctx, bush, night) {
  const { x, y, berries, s } = bush;
  contactShadow(ctx, x, y + 2, 40 * s, 8 * s, 0.3);
  ctx.save();
  ctx.fillStyle = night ? '#24402E' : PALETTE.leafDark;
  fillEllipse(ctx, x - 18 * s, y - 14 * s, 30 * s, 22 * s);
  fillEllipse(ctx, x + 20 * s, y - 12 * s, 28 * s, 20 * s);
  ctx.fillStyle = night ? '#2F5D3C' : PALETTE.forestGreen;
  fillEllipse(ctx, x, y - 22 * s, 34 * s, 24 * s);
  ctx.strokeStyle = PALETTE.nightBlue;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Beri merah — hanya sebanyak sisa buahnya.
  for (let i = 0; i < berries; i++) {
    const bx = x + [-26, -8, 12, 28, 2][i] * s;
    const by = y + [-18, -30, -14, -24, -8][i] * s;
    ctx.fillStyle = PALETTE.dangerRed;
    fillEllipse(ctx, bx, by, 5.5 * s, 5.5 * s);
    ctx.fillStyle = hexA('#E8DCC3', 0.8);
    fillEllipse(ctx, bx - 1.5 * s, by - 1.5 * s, 1.8 * s, 1.8 * s);
  }
  ctx.restore();
}

/** Batu — abu krem, 2 nada. */
function drawStone(ctx, stone, night) {
  const { x, y, s } = stone;
  contactShadow(ctx, x, y + 2, 22 * s, 6 * s, 0.3);
  ctx.save();
  ctx.fillStyle = night ? '#3A4660' : '#B9AE94';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y);
  ctx.lineTo(x - 12 * s, y - 16 * s);
  ctx.lineTo(x + 10 * s, y - 18 * s);
  ctx.lineTo(x + 20 * s, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = night ? '#2C3A55' : '#9A8F74';
  ctx.beginPath();
  ctx.moveTo(x, y - 18 * s);
  ctx.lineTo(x + 10 * s, y - 18 * s);
  ctx.lineTo(x + 20 * s, y);
  ctx.lineTo(x, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Tumpukan kayu — balok 2-nada bertumpuk (bukti counter kayu di HUD). */
function drawWoodPile(ctx, x, y, count, night) {
  contactShadow(ctx, x, y + 2, 44, 8, 0.3);
  ctx.save();
  const logs = Math.min(count, 6);
  for (let i = 0; i < logs; i++) {
    const lx = x + (i % 3) * 26 - 26, ly = y - Math.floor(i / 3) * 14;
    ctx.fillStyle = PALETTE.woodBrown;
    ctx.fillRect(lx - 13, ly - 12, 26, 12);
    ctx.fillStyle = PALETTE.woodLight;
    ctx.fillRect(lx - 13, ly - 12, 26, 4);
    ctx.fillStyle = PALETTE.sandCream;
    fillEllipse(ctx, lx + 13, ly - 6, 3, 6);
  }
  ctx.restore();
}

/** Shelter lean-to dari batang bersandar (R3) — terbuka menghadap api. */
function drawShelter(ctx, night) {
  const x = 185, y = 300;
  contactShadow(ctx, x + 30, y + 46, 90, 12, 0.3);
  ctx.save();
  // Tiang + atap miring satu sisi dari batang.
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(x - 8, y - 70, 12, 118);
  ctx.fillRect(x + 96, y - 40, 12, 88);
  for (let i = 0; i < 6; i++) {
    const bx = x - 6 + i * 20, by = y - 78 + i * 6;
    ctx.save();
    ctx.translate(bx, by);
    ctx.rotate(0.42);
    ctx.fillStyle = i % 2 ? PALETTE.woodLight : PALETTE.woodBrown;
    ctx.fillRect(0, 0, 16, 96);
    ctx.fillStyle = hexA(PALETTE.woodDark, 0.7);
    ctx.fillRect(0, 0, 3, 96);
    ctx.restore();
  }
  // Alas tidur: jerami krem.
  ctx.fillStyle = night ? '#8A7A58' : '#C9B78F';
  fillEllipse(ctx, x + 45, y + 40, 46, 10);
  ctx.restore();
}

/** Workbench — meja + kapak cadangan + balok (titik craft). */
function drawWorkbench(ctx, night) {
  const x = 1010, y = 320;
  contactShadow(ctx, x, y + 30, 70, 10, 0.3);
  ctx.save();
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(x - 52, y - 6, 10, 36);
  ctx.fillRect(x + 42, y - 6, 10, 36);
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(x - 60, y - 16, 120, 12);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(x - 60, y - 16, 120, 4);
  // Balok di atas meja + kapak kecil bersandar.
  ctx.fillStyle = PALETTE.sandCream;
  ctx.fillRect(x - 34, y - 34, 44, 16);
  ctx.strokeStyle = PALETTE.woodDark;
  ctx.lineWidth = 2;
  ctx.strokeRect(x - 34, y - 34, 44, 16);
  thickLine(ctx, x + 30, y - 34, x + 44, y - 58, 5, PALETTE.woodBrown);
  ctx.fillStyle = PALETTE.steelPale;
  ctx.beginPath();
  ctx.moveTo(x + 44, y - 58);
  ctx.lineTo(x + 58, y - 50);
  ctx.lineTo(x + 52, y - 40);
  ctx.lineTo(x + 40, y - 48);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/**
 * Pagar kayu busur di sekitar api — tiang runcing + 2 rel.
 * segments: array {angle, hp, broken} — hp 0 = tiang miring/retak.
 */
function drawFence(ctx, segments, fireX, fireY, night) {
  ctx.save();
  segments.forEach((seg) => {
    const a = seg.angle;
    const r = 175;
    const px = fireX + Math.cos(a) * r;
    const py = fireY + Math.sin(a) * r * 0.62;
    const lean = seg.broken ? 0.42 : (seg.hp < 3 ? 0.12 : 0);
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(lean);
    // Tiang runcing 2-nada.
    ctx.fillStyle = seg.fresh ? PALETTE.sandCream : PALETTE.woodBrown;
    ctx.fillRect(-7, -64, 14, 64);
    ctx.fillStyle = seg.fresh ? '#C9B78F' : PALETTE.woodLight;
    ctx.fillRect(-7, -64, 5, 64);
    ctx.beginPath();
    ctx.moveTo(-7, -64);
    ctx.lineTo(0, -78);
    ctx.lineTo(7, -64);
    ctx.closePath();
    ctx.fillStyle = seg.fresh ? PALETTE.sandCream : PALETTE.woodBrown;
    ctx.fill();
    if (seg.broken) {
      // Retak: garis zigzag gelap + rel putus.
      ctx.strokeStyle = PALETTE.woodDark;
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(-4, -58);
      ctx.lineTo(3, -44);
      ctx.lineTo(-3, -30);
      ctx.lineTo(4, -16);
      ctx.stroke();
    }
    ctx.restore();
  });
  // Rel penghubung antar tiang — segmen lurus antar tiang dengan
  // lendutan kecil ke bawah (bukan busur tinggi), putus di segmen rusak.
  ctx.strokeStyle = PALETTE.woodBrown;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  for (let i = 0; i < segments.length - 1; i++) {
    if (segments[i].broken || segments[i + 1].broken) continue;
    const a1 = segments[i].angle, a2 = segments[i + 1].angle;
    const x1 = fireX + Math.cos(a1) * 175, y1 = fireY + Math.sin(a1) * 175 * 0.62 - 34;
    const x2 = fireX + Math.cos(a2) * 175, y2 = fireY + Math.sin(a2) * 175 * 0.62 - 34;
    const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 + 6; // lendutan ke bawah
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.quadraticCurveTo(mx, my, x2, y2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x1, y1 - 18);
    ctx.quadraticCurveTo(mx, my - 18, x2, y2 - 18);
    ctx.stroke();
  }
  ctx.restore();
}

/** Lingkaran batu + kayu bakar di bawah api (nyala digambar fire-circle.js). */
function drawFirePitBase(ctx, x, y, night) {
  contactShadow(ctx, x, y + 14, 60, 12, 0.35);
  ctx.save();
  // Batu-batu cincin.
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const sx = x + Math.cos(a) * 46, sy = y + Math.sin(a) * 26;
    ctx.fillStyle = night ? '#4A5468' : '#A89C80';
    fillEllipse(ctx, sx, sy, 13, 9);
    ctx.fillStyle = night ? '#39445C' : '#8F8468';
    fillEllipse(ctx, sx - 2, sy - 2, 8, 5);
  }
  // Kayu bakar bersilang — 2 nada + celah gelap.
  ctx.save();
  ctx.translate(x, y + 4);
  ctx.rotate(0.35);
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(-34, -6, 68, 12);
  ctx.fillStyle = PALETTE.woodLight;
  ctx.fillRect(-34, -6, 68, 4);
  ctx.restore();
  ctx.save();
  ctx.translate(x, y + 4);
  ctx.rotate(-0.35);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(-34, -6, 68, 12);
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(-34, -6, 68, 4);
  ctx.restore();
  ctx.restore();
}
