// Three Logs Left — Mara the Keeper, the survivor.
// Proporsi 7,5 kepala (R9), bahu lebar, kapak diagonal = aksi (R8).
// Pose dibekukan di ekstrem gerakan (Tahap 8): ayunan di atas kepala /
// pukulan turun, bukan di tengah. Rim light jingga di sisi menghadap api.
'use strict';

/**
 * Gambar Mara. x,y = posisi kaki (tengah). s = skala (1 = ~300px).
 * facing: 1 kanan, -1 kiri. pose: idle|walk|chop|swing|hurt.
 * t = waktu animasi. rimFire: {x} posisi api untuk rim light, atau null.
 */
function drawMara(ctx, x, y, s, facing, pose, t, rimFire) {
  const H = 300 * s; // tinggi total
  const head = H / 7.5;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  const outline = '#101B33';
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  ctx.lineJoin = 'round';
  const bob = pose === 'walk' ? Math.abs(Math.sin(t * 6)) * 4 : 0;
  const oy = -bob; // naik-turun langkah
  const swing = pose === 'chop' ? -1 : pose === 'swing' ? 1 : 0;

  // --- Kaki (sepatu bot + celana cokelat gelap) ---
  const step = pose === 'walk' ? Math.sin(t * 6) * 16 : pose === 'chop' ? 14 : 8;
  ctx.fillStyle = PALETTE.woodDark;
  // Kaki belakang.
  ctx.beginPath();
  ctx.moveTo(-16, -92 + oy);
  ctx.lineTo(-30 - step, 0);
  ctx.lineTo(-12 - step, 0);
  ctx.lineTo(-2, -92 + oy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Kaki depan.
  ctx.fillStyle = '#5A4632';
  ctx.beginPath();
  ctx.moveTo(2, -92 + oy);
  ctx.lineTo(16 + step, 0);
  ctx.lineTo(34 + step, 0);
  ctx.lineTo(18, -92 + oy);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sepatu bot.
  ctx.fillStyle = PALETTE.hairDark;
  ctx.fillRect(-34 - step, -12, 26, 12);
  ctx.fillRect(12 + step, -12, 28, 12);
  ctx.strokeRect(-34 - step, -12, 26, 12);
  ctx.strokeRect(12 + step, -12, 28, 12);

  // --- Badan: tunik hijau gelap + sabuk kayu + trim krem ---
  const lean = pose === 'chop' ? -0.1 : pose === 'swing' ? 0.18 : 0.04;
  ctx.save();
  ctx.translate(0, -92 + oy);
  ctx.rotate(lean);
  ctx.fillStyle = PALETTE.leafDark;
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(20, -96);
  ctx.lineTo(-20, -96);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Sisi terang tunik (cel 2 nada).
  ctx.fillStyle = PALETTE.forestGreen;
  ctx.beginPath();
  ctx.moveTo(4, 0);
  ctx.lineTo(26, 0);
  ctx.lineTo(20, -96);
  ctx.lineTo(2, -96);
  ctx.closePath();
  ctx.fill();
  // Sabuk + trim krem.
  ctx.fillStyle = PALETTE.woodBrown;
  ctx.fillRect(-26, -52, 52, 10);
  ctx.fillStyle = PALETTE.sandCream;
  ctx.fillRect(-26, -96, 52, 5);
  // Kantong kecil di sabuk.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(8, -48, 14, 16);
  ctx.restore();

  // --- Kepala: kulit krem, rambut gelap, bandana krem ---
  const hy = -92 + oy - 96 - head * 0.42;
  ctx.save();
  ctx.translate(4, hy);
  // Leher.
  ctx.fillStyle = PALETTE.skinTone;
  ctx.fillRect(-6, head * 0.42, 14, 10);
  // Wajah.
  ctx.fillStyle = PALETTE.skinTone;
  ctx.beginPath();
  ctx.ellipse(0, 0, head * 0.42, head * 0.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Hidung + mata (1 titik, profil 3/4).
  ctx.fillStyle = outline;
  fillEllipse(ctx, head * 0.2, -head * 0.05, 2.4, 3.4);
  ctx.beginPath();
  ctx.moveTo(head * 0.4, head * 0.08);
  ctx.lineTo(head * 0.4 + 5, head * 0.14);
  ctx.stroke();
  // Rambut + bandana.
  ctx.fillStyle = PALETTE.hairDark;
  ctx.beginPath();
  ctx.ellipse(-2, -head * 0.32, head * 0.44, head * 0.26, -0.15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.dangerRed;
  ctx.fillRect(-head * 0.44, -head * 0.42, head * 0.88, head * 0.16);
  // Ujung bandana berkibar.
  ctx.beginPath();
  ctx.moveTo(-head * 0.4, -head * 0.36);
  ctx.lineTo(-head * 0.72, -head * 0.2);
  ctx.lineTo(-head * 0.38, -head * 0.22);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- Lengan + kapak ---
  drawMaraArmsAndAxe(ctx, swing, pose, t, rimFire !== null);

  // --- Rim light jingga (malam, sisi menghadap api) ---
  if (rimFire) {
    const side = rimFire.x >= x ? 1 : -1;
    ctx.save();
    ctx.strokeStyle = hexA(PALETTE.fireOrange, 0.95);
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    // Tepi badan + kepala di sisi api.
    ctx.beginPath();
    ctx.moveTo(side * 26, -92 + oy);
    ctx.lineTo(side * 20, -188 + oy);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(4 + side * head * 0.3, hy, head * 0.42, -1.2, 1.2);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** Lengan + kapak Mara. swing: -1 ayun atas, 0 bahu, 1 pukul turun. */
function drawMaraArmsAndAxe(ctx, swing, pose, t, night) {
  const outline = '#101B33';
  ctx.save();
  ctx.lineWidth = 3;
  ctx.strokeStyle = outline;
  // Sudut lengan + kapak per pose.
  let armA, axeA, axeX, axeY;
  if (swing === -1) {
    // Ayun ekstrem di atas kepala (R8): dua tangan di atas, kapak diagonal.
    armA = -2.2; axeA = -0.7; axeX = 26; axeY = -218;
  } else if (swing === 1) {
    // Pukulan turun ke depan bawah — kepala kapak menyentuh kepala sasaran
    // (jarak genggaman -> kepala serigala dihitung dari pose shot 4:
    //  kepala kapak menempel di rahang bawah serigala).
    // Tangan mengikuti gagang: armA 0.55 menaruh telapak di gagang.
    armA = 0.55; axeA = 0.55; axeX = 12; axeY = -172;
  } else if (pose === 'walk') {
    armA = 0.25 + Math.sin(t * 6) * 0.18; axeA = 0.5; axeX = 22; axeY = -96;
  } else {
    // Idle: kapak bertumpu di bahu.
    armA = 0.35; axeA = 0.35; axeX = 18; axeY = -150;
  }
  // Lengan belakang.
  ctx.strokeStyle = PALETTE.leafDark;
  ctx.lineWidth = 13;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -176);
  ctx.lineTo(Math.cos(armA + 0.5) * 34 - 8, -176 + Math.sin(armA + 0.5) * 34);
  ctx.stroke();
  // Gagang kapak (diagonal panjang — garis aksi).
  ctx.save();
  ctx.translate(axeX, axeY);
  ctx.rotate(axeA);
  ctx.strokeStyle = PALETTE.woodBrown;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-52, 0);
  ctx.lineTo(52, 0);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.woodLight;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-52, -2);
  ctx.lineTo(52, -2);
  ctx.stroke();
  // Kepala kapak — baja krem-putih dingin, outline gelap TEBAL agar
  // terbaca terpisah dari bulu serigala walau di bawah cahaya api (P2-3).
  // Bilah lebih besar dari sebelumnya supaya siluetnya jelas.
  ctx.fillStyle = '#EDF1F7';
  ctx.beginPath();
  ctx.moveTo(50, -20);
  ctx.lineTo(86, -12);
  ctx.lineTo(86, 14);
  ctx.lineTo(50, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = outline;
  ctx.lineWidth = 5;
  ctx.stroke();
  // Mata kapak (bagian tajam) lebih terang + rim jingga malam.
  ctx.fillStyle = '#F8FAFF';
  ctx.beginPath();
  ctx.moveTo(76, -12);
  ctx.lineTo(86, -12);
  ctx.lineTo(86, 14);
  ctx.lineTo(76, 14);
  ctx.closePath();
  ctx.fill();
  if (night) {
    ctx.strokeStyle = hexA(PALETTE.fireOrange, 0.95);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(84, -14);
    ctx.lineTo(88, 16);
    ctx.stroke();
  }
  ctx.restore();
  // Lengan depan (tangan menggenggam gagang).
  ctx.strokeStyle = PALETTE.skinTone;
  ctx.lineWidth = 12;
  ctx.beginPath();
  ctx.moveTo(2, -176);
  ctx.lineTo(Math.cos(armA) * 40, -176 + Math.sin(armA) * 40);
  ctx.stroke();
  ctx.fillStyle = PALETTE.skinTone;
  fillEllipse(ctx, Math.cos(armA) * 40, -176 + Math.sin(armA) * 40, 8, 8);
  ctx.restore();
}
