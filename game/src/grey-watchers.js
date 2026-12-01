// Three Logs Left — the Grey Watchers (serigala malam).
// Anatomi dari referensi tubuh-utuh R10d (foto domain publik NPS, serigala
// Druid pack berdiri profil di jalan bersalju — NOTES/referensi/
// R10d-wolf-druid.jpg): badan horizontal rendah, panjang badan ~1,8x kaki,
// punggung nyaris datar, ekor menggantung sampai tumit, telinga segitiga
// tegak, moncong panjang. Kepala dari R4 (telinga segitiga + moncong panjang).
// Pola non-serakah (M8): 1 menyerang pagar, 1 MENUNGGU di tepi cahaya.
'use strict';

/**
 * Gambar serigala. x,y = posisi kaki. s = skala (1 = badan ~190px).
 * facing: 1 kanan, -1 kiri. pose: stand|walk|attack|lunge|hit.
 * state: 'wait' | 'attack' | 'lunge' | 'dead' — untuk tag + mata.
 * t = waktu animasi. rim: true bila di tepi cahaya api (rim light jingga).
 */
function drawGreyWatcher(ctx, x, y, s, facing, pose, state, t, rim) {
  const L = 190 * s; // panjang badan (R10d: ~1,8x tinggi kaki)
  const legH = 105 * s; // tinggi kaki
  const bodyH = 62 * s;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(facing * s, s);
  const dark = '#101B33';
  // Malam: bulu lebih terang dari latar gelap supaya siluet terbaca
  // (bukan lubang hitam) — tetap gelap, tapi terpisah dari tanah malam.
  const fur = rim ? '#46587A' : PALETTE.wolfDark;
  const furLight = rim ? '#5E7296' : '#33415E';
  const furFar = rim ? '#2E3C58' : '#1A2438';
  ctx.lineWidth = 3;
  ctx.strokeStyle = dark;
  ctx.lineJoin = 'round';
  const tilt = pose === 'hit' ? -0.35 : pose === 'lunge' ? 0.12 : pose === 'attack' ? 0.1 : 0;
  const bob = pose === 'walk' ? Math.abs(Math.sin(t * 7)) * 3 : 0;
  ctx.rotate(tilt);
  ctx.translate(0, -bob);

  // --- Kaki jauh — L4-putaran-perbaikan (P1-1): kaki jauh DIGESER KE
  // DALAM (pusat -25/+15, bukan -65/+53) supaya keempat kaki terbaca
  // sebagai vertikal terpisah. Sebelumnya kaki jauh nyaris berhimpit
  // dengan kaki dekat sehingga keduanya menyatu jadi 2 pilar tebal
  // (badan + 2 pilar = terbaca sebagai "meja", bukan hewan berkaki
  // empat). Posisi -15/+15 dipilih supaya celah antar-kaki tetap ada di
  // semua pose (lunge menggeser kaki dekat ±10 px; celah terkecil 15 px).
  // Warna kaki jauh = furLight (sama dengan kaki dekat): furFar yang
  // gelap (#2E3C58) sama terangnya dengan tanah malam yang tercuci
  // cahaya api sehingga kaki jauh tidak terbaca di 390px (diukur:
  // luminansi kaki jauh 71 vs celah 70-94). Tinggi kaki + panjang badan
  // TIDAK diubah (R10d utuh: badan 190, kaki 105).
  const step = pose === 'walk' ? Math.sin(t * 7) * 14 : pose === 'lunge' ? 26 : 0;
  ctx.fillStyle = furLight;
  ctx.fillRect(-L * 0.08 - 7, -legH, 15, legH);
  ctx.fillRect(L * 0.08 - 7, -legH, 15, legH);
  // --- Ekor menggantung sampai tumit (R10d) ---
  // L4: lebih tebal + warna perut (terang) supaya tidak hilang di gelap (S1);
  // rim jingga di ekor ditambah di blok rim di bawah.
  ctx.strokeStyle = furLight;
  ctx.lineWidth = 15 * s;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-L * 0.48, -bodyH * 0.75);
  ctx.quadraticCurveTo(-L * 0.58, -bodyH * 0.2, -L * 0.52, -legH * 0.25);
  ctx.stroke();
  // --- Badan: elips meruncing ke dada, punggung datar ---
  // Lebih ramping dari sebelumnya (ry 0.44, bukan 0.5) supaya tidak
  // terbaca sebagai gelembung — dada dalam, perut naik (R10d).
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(-L * 0.02, -legH - bodyH * 0.44, L * 0.5, bodyH * 0.44, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // Punggung lebih gelap (pita dorsal) — L4: badan bukan elips polos lagi,
  // ada pemisah nada punggung/perut supaya terbaca sebagai hewan, bukan balon.
  ctx.fillStyle = furFar;
  ctx.beginPath();
  ctx.ellipse(-L * 0.02, -legH - bodyH * 0.68, L * 0.42, bodyH * 0.16, 0, 0, Math.PI * 2);
  ctx.fill();
  // Perut lebih terang + punggung lebih gelap (2 nada).
  ctx.fillStyle = furLight;
  ctx.beginPath();
  ctx.ellipse(-L * 0.02, -legH - bodyH * 0.18, L * 0.42, bodyH * 0.26, 0, 0, Math.PI);
  ctx.fill();
  // Rumbai leher (dada berbulu, R10d).
  ctx.fillStyle = furLight;
  ctx.beginPath();
  ctx.moveTo(L * 0.34, -legH - bodyH * 0.9);
  ctx.lineTo(L * 0.5, -legH - bodyH * 0.3);
  ctx.lineTo(L * 0.3, -legH - bodyH * 0.25);
  ctx.closePath();
  ctx.fill();

  // --- Kepala: baji + moncong panjang + telinga segitiga tegak (R4) ---
  // Kepala lebih besar (30x22) dan lebih tinggi (hy -0.95) supaya terpisah
  // dari badan — bukan kelanjutan gelembung badan.
  // L4: baji leher menghubungkan kepala ke badan (kepala tidak lagi
  // menempel di sudut elips), kepala diperbesar 33x24 supaya terbaca.
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(L * 0.28, -legH - bodyH * 0.55);
  ctx.lineTo(L * 0.44, -legH - bodyH * 1.0);
  ctx.lineTo(L * 0.56, -legH - bodyH * 0.55);
  ctx.closePath();
  ctx.fill();
  const hx = L * 0.44, hy = -legH - bodyH * 0.92 + (pose === 'attack' ? 22 : 0);
  ctx.save();
  ctx.translate(hx, hy);
  // Moncong panjang.
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.moveTo(-6, -14);
  ctx.lineTo(52, -4);
  ctx.lineTo(54, 6);
  ctx.lineTo(-8, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Hidung hitam.
  ctx.fillStyle = '#0A0F1E';
  fillEllipse(ctx, 50, 0, 7, 5.5);
  // Rahang bawah + gigi (saat menyerang).
  if (pose === 'attack' || pose === 'lunge') {
    ctx.fillStyle = '#E8DCC3';
    ctx.beginPath();
    ctx.moveTo(28, 8);
    ctx.lineTo(34, 16);
    ctx.lineTo(40, 8);
    ctx.closePath();
    ctx.fill();
  }
  // Kepala.
  ctx.fillStyle = fur;
  ctx.beginPath();
  ctx.ellipse(0, 0, 33, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // Telinga segitiga tegak — dua, satu di depan satu di belakang.
  // L4-putaran-perbaikan (P1-1): telinga memakai furLight (bukan fur) —
  // telinga gelap tidak terbaca di 390px melawan latar malam (diukur:
  // jarak warna telinga-latar hanya 9 pada w1 shot 2). Bentuk/ukuran/
  // posisi telinga TIDAK diubah.
  ctx.fillStyle = furLight;
  ctx.beginPath();
  ctx.moveTo(-18, -12);
  ctx.lineTo(-12, -38);
  ctx.lineTo(-2, -14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(2, -14);
  ctx.lineTo(10, -40);
  ctx.lineTo(18, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  // Mata — merah menyala di malam (bahaya), kuning di siang.
  // L4-putaran-perbaikan (P1-1): mata 4,5 -> 6 px + glow 9 -> 12 px
  // supaya titik merah terbaca di 390px (mata 4,5 px = 1,4 px di 390px,
  // hilang dalam sampling). Bentuk/posisi mata TIDAK diubah.
  ctx.fillStyle = PALETTE.dangerRed;
  fillEllipse(ctx, 10, -4, 6, 6);
  ctx.fillStyle = hexA(PALETTE.dangerRed, 0.35);
  fillEllipse(ctx, 10, -4, 12, 12);
  ctx.restore();

  // --- Kaki dekat — L4: lebih lebar + warna perut (terang) supaya terbaca ---
  ctx.fillStyle = furLight;
  ctx.fillRect(-L * 0.3 - 8 + step * 0.4, -legH, 16, legH);
  ctx.fillRect(L * 0.32 - 8 - step * 0.4, -legH, 16, legH);
  // Cakar.
  ctx.fillStyle = dark;
  ctx.fillRect(-L * 0.3 - 8 + step * 0.4, -6, 17, 6);
  ctx.fillRect(L * 0.32 - 8 - step * 0.4, -6, 17, 6);

  // --- Rim light jingga di sisi menghadap api (P2-3: pemisah visual) ---
  if (rim) {
    ctx.strokeStyle = hexA(PALETTE.fireOrange, 0.95);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(-L * 0.02, -legH - bodyH * 0.44, L * 0.5, bodyH * 0.44, 0, -1.1, 1.1);
    ctx.stroke();
    // Rim di kepala juga — kepala harus terpisah dari kapak saat dipukul.
    ctx.beginPath();
    ctx.arc(L * 0.44, -legH - bodyH * 0.92, 30, -1.4, 1.4);
    ctx.stroke();
    // Rim di ekor (S1) — ekor tidak lagi hilang di gelap malam.
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-L * 0.48, -bodyH * 0.75);
    ctx.quadraticCurveTo(-L * 0.58, -bodyH * 0.2, -L * 0.52, -legH * 0.25);
    ctx.stroke();
  }
  ctx.restore();

  // --- Tag WAITING di atas serigala yang menunggu (bukan hanya posisi) ---
  // Duduk tepat di atas telinga (bukan melayang jauh di atasnya).
  // L4-putaran-perbaikan (P1-1): jarak tag ke puncak badan 78 -> 94 px —
  // pada staging shot 4 kedua serigala bertumpuk vertikal dan tag w2
  // (86 px di atas badannya) menempel di punggung w1; dengan 94 px tag
  // duduk 8 px di atas punggung w1 sehingga asosiasi label-subjek jelas.
  if (state === 'wait') {
    ctx.save();
    ctx.font = 'bold 15px "Atkinson Hyperlegible", sans-serif';
    const label = 'WAITING';
    const w = ctx.measureText(label).width + 18;
    const tx = x - w / 2, ty = y - (legH + bodyH + 94) * s;
    ctx.fillStyle = hexA('#101B33', 0.85);
    roundRectPath(ctx, tx, ty, w, 24, 4);
    ctx.fill();
    ctx.strokeStyle = PALETTE.fireOrange;
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = PALETTE.sandCream;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, ty + 13);
    ctx.restore();
  }
}

/** Buat serigala baru di tepi peta (malam). role: 'attack' | 'wait'. */
function spawnGreyWatcher(x, y, role) {
  return {
    x, y, role, hp: 30, state: 'approach', t: 0,
    speed: 26 + Math.random() * 10, attackCooldown: 0, lungeCooldown: 0,
    targetFence: -1, dead: false, fade: 1,
  };
}

/**
 * AI serigala — satu langkah update (dt detik).
 * - approach: berjalan ke tepi lingkaran api.
 * - attack: menggerogoti segmen pagar (fenceHp -1 tiap 2 dtk).
 * - wait: diam di tepi cahaya sampai api meredup (fuel < 25), lalu lunge.
 * - lunge: menerjang Mara; bila api menyala lagi / kena pukul, mundur.
 */
function updateGreyWatcher(w, dt, S) {
  w.t += dt;
  const fireR = fireLightRadius(S.fireFuel);
  const dx = w.x - WORLD.fireX, dy = (w.y - WORLD.fireY) / 0.62;
  const dist = Math.hypot(dx, dy);
  const edge = fireR + 30;
  if (w.dead) { w.fade -= dt * 1.5; return; }
  if (w.state === 'approach') {
    const nx = dx / (dist || 1), ny = dy / (dist || 1);
    w.x -= nx * w.speed * dt;
    w.y -= ny * w.speed * dt * 0.62;
    if (dist <= edge) {
      if (w.role === 'attack') {
        w.state = 'attack';
        w.targetFence = nearestFenceSegment(S, w.x, w.y);
      } else {
        w.state = 'wait';
      }
    }
  } else if (w.state === 'attack') {
    w.attackCooldown -= dt;
    const seg = S.fence[w.targetFence];
    if (!seg || seg.broken) {
      // Pagar jebol: masuk ke dalam lingkaran, kejar Mara.
      w.state = 'lunge';
    } else if (w.attackCooldown <= 0) {
      w.attackCooldown = 2;
      seg.hp -= 1;
      if (seg.hp <= 0) seg.broken = true;
      spawnParticles(S, seg.x, seg.y - 40, 6, PALETTE.woodLight);
      playSound('chew');
    }
  } else if (w.state === 'wait') {
    // Menunggu api meredup — tidak menyerang duluan (pola non-serakah).
    if (S.fireFuel < 25) w.state = 'lunge';
  } else if (w.state === 'lunge') {
    const mx = S.mara.x - w.x, my = S.mara.y - w.y;
    const d = Math.hypot(mx, my) || 1;
    w.x += (mx / d) * 95 * dt;
    w.y += (my / d) * 95 * dt;
    if (d < 70) {
      // Gigitan: Mara -8 HP, lalu mundur sejenak.
      S.mara.health = Math.max(0, S.mara.health - 8);
      S.mara.hurtUntil = S.time + 0.5;
      spawnFloatingText(S, S.mara.x, S.mara.y - 320, '-8', PALETTE.dangerRed);
      playSound('bite');
      w.state = 'approach';
      w.x -= (mx / d) * 60;
      w.y -= (my / d) * 60;
    }
    if (S.fireFuel >= 40) w.state = 'approach'; // api menyala lagi: mundur
  }
}

/** Segmen pagar terdekat dari (x,y) — target serigala penyerang. */
function nearestFenceSegment(S, x, y) {
  let best = 0, bd = Infinity;
  S.fence.forEach((seg, i) => {
    const d = Math.hypot(seg.x - x, seg.y - y);
    if (d < bd) { bd = d; best = i; }
  });
  return best;
}
