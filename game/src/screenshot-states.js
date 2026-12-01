// Three Logs Left — staged states untuk 4 screenshot (?shot=1..4).
// Tiap shot deterministik: posisi, angka HUD, dan pose dikunci di sini —
// render yang sama keluar tiap run (frozen: update tidak jalan, t tetap).
// Angka HUD mengikuti konsep.md §6 persis (P2-4: shot 4 Health 48,
// Hunger 35 — bar lebih pendek dari shot 2: 62 / 41).
'use strict';

/** State dasar shot: dunia siang/malam + Mara + api + pagar. */
function shotBase(night, day, clockMin) {
  const S = newGameState();
  S.screen = 'play';
  S.frozen = true;
  S.t = 0.6; // waktu beku — nyala api + asap deterministik
  S.night = night;
  S.day = day;
  S.clockMin = clockMin;
  S.dayLabel = dayLabelFor(S);
  S.mara.pose = 'idle';
  S.mara.x = 560;
  S.mara.y = 470;
  return S;
}

function buildShot(n) {
  if (n === 1) return buildShotDayGather();
  if (n === 2) return buildShotNightDecision();
  if (n === 3) return buildShotCraftBuild();
  return buildShotFightThreat();
}

/** Shot 1 — COVER: siang, Mara menebang di tunggul, momen paling ramai. */
function buildShotDayGather() {
  const S = shotBase(false, 2, 14 * 60);
  S.mara.x = 455; S.mara.y = 480; S.mara.facing = 1; S.mara.pose = 'chop';
  S.mara.health = 100; S.mara.hunger = 92;
  S.inv = { wood: 8, berries: 4, stone: 2, fence: 0, axe: 1, pelt: 0 };
  S.fireFuel = 70;
  S.prompt = 'CLICK — CHOP TREE';
  // Tunggul di depan Mara + pohon yang sedang ditebang di belakangnya.
  S.stump = { x: 545, y: 492 };
  S.clearing.chopTrees[0] = { x: 470, y: 300, s: 0.95, kind: 'pine', hp: 2 };
  S.clearing.bushes[0] = { x: 300, y: 480, berries: 4, s: 1 };
  return S;
}

/** Shot 2 — ADEGAN KEPUTUSAN: malam, kayu x3 — FEED FIRE atau FIX FENCE. */
function buildShotNightDecision() {
  const S = shotBase(true, 2, 23 * 60 + 40);
  S.mara.x = 600; S.mara.y = 520; S.mara.facing = 1; S.mara.pose = 'idle';
  S.mara.health = 62; S.mara.hunger = 41;
  S.inv = { wood: 3, berries: 1, stone: 1, fence: 0, axe: 1, pelt: 1 };
  S.fireFuel = 18; // FUEL LOW
  S.showDecision = true;
  S.prompt = 'Three logs left. Feed the fire, or fix the fence.';
  // Satu tiang pagar miring/retak (meter kedua = visual, bukan angka).
  S.fence[1].broken = true; S.fence[1].hp = 0;
  // Serigala 1 menyerang; serigala 2 MENUNGGU di tepi cahaya.
  // L4-putaran-perbaikan (P1-1): kedua serigala DIGESER MENJAUH dari garis
  // pagar — sebelumnya kaki menyatu dengan tiang pagar (tiang mengisi celah
  // antar-kaki sehingga badan terbaca sebagai cakram). Kini kaki berdiri di
  // atas tanah gelap terbuka: celah antar-kaki kosong, tiang hanya tampak
  // di atas punggung (tertutup badan). Mara digeser 640->600 supaya w1
  // tidak menutupi hero.
  const w1 = spawnGreyWatcher(0, 0, 'attack');
  w1.x = 760; w1.y = 520; w1.state = 'attack'; w1.targetFence = 1;
  const w2 = spawnGreyWatcher(0, 0, 'wait');
  w2.x = 910; w2.y = 530; w2.state = 'wait';
  S.wolves = [w1, w2];
  return S;
}

/** Shot 3 — CRAFT: siang, Mara di workbench, panel resep terbuka. */
function buildShotCraftBuild() {
  const S = shotBase(false, 3, 10 * 60 + 30);
  S.mara.x = 910; S.mara.y = 400; S.mara.facing = 1; S.mara.pose = 'idle';
  S.mara.health = 80; S.mara.hunger = 64;
  S.inv = { wood: 5, berries: 2, stone: 1, fence: 1, axe: 1, pelt: 1 };
  S.fireFuel = 55;
  S.craftOpen = true;
  S.craftPanelPos = { x: 880, y: 380 };
  S.craftFlash = { text: 'CRAFTED: FENCE +1', until: 9999, woodBefore: 8, woodAfter: 5 };
  S.prompt = 'Workbench — wood becomes fence.';
  // Segmen pagar segar (kayu krem baru) di kiri api — terlihat di ruang terbuka.
  S.fence[2].fresh = true; S.fence[2].hp = 3;
  // Semak kanan digeser agar tidak tertutup panel craft.
  S.clearing.bushes[1] = { x: 620, y: 600, berries: 2, s: 0.85 };
  return S;
}

/** Shot 4 — COMBAT: malam, pukulan + "-12" + partikel + serigala WAITING. */
function buildShotFightThreat() {
  const S = shotBase(true, 3, 1 * 60 + 10);
  // L4-putaran-perbaikan (P1-1): w1 (yang dipukul) KELUAR dari wash glow
  // api — sebelumnya di (830,510), badan + kepala larut dalam pool/halo
  // api sehingga tidak terlokalisasi. Kini di (900,470): pusat badan di
  // luar halo api (jarak >97 px dari pusat nyala) dan di luar pool cahaya,
  // kaki di tanah gelap. Mara digeser 680->750 supaya kepala kapak tetap
  // menempel di rahang serigala (geometri ayun: kepala kapak di
  // Mara.x+70, Mara.y-137). w2 digeser dari garis pagar (tiang pagar
  // mengisi celah antar-kaki) ke tanah terbuka; kedua serigala terpisah
  // vertikal (badan w1 y 311-365, badan w2 y 381-435).
  // Mara digambar SETELAH serigala yang dipukul (y Mara > y serigala)
  // supaya kepala kapak terlihat DI ATAS kepala serigala (P2-3).
  S.mara.x = 750; S.mara.y = 475; S.mara.facing = 1; S.mara.pose = 'swing';
  S.mara.health = 48; S.mara.hunger = 35;
  S.inv = { wood: 2, berries: 0, stone: 0, fence: 0, axe: 2, pelt: 2 };
  S.fireFuel = 30;
  S.fence[1].broken = true; S.fence[1].hp = 0;
  // Serigala 1 kena pukul (kepala di bawah kapak Mara), serigala 2 menunggu.
  const w1 = spawnGreyWatcher(0, 0, 'attack');
  w1.x = 900; w1.y = 470; w1.state = 'lunge'; w1.hp = 18;
  const w2 = spawnGreyWatcher(0, 0, 'wait');
  w2.x = 920; w2.y = 540; w2.state = 'wait';
  S.wolves = [w1, w2];
  // Dampak pukulan: angka damage DI ATAS titik pukul (tidak menutupi kepala
  // serigala) + partikel di titik pukul.
  S.floaters = [{ x: 820, y: 270, text: '-12', color: '#FFFFFF', life: 1.1, maxLife: 1.1 }];
  S.particles = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    S.particles.push({ x: 820, y: 320, vx: Math.cos(a) * 70, vy: Math.sin(a) * 70 - 20, life: 0.8, maxLife: 0.8, color: i % 3 ? '#F5D67A' : '#FFFFFF', size: 3 + (i % 3) });
  }
  // Garis gerak terpental di kanan-belakang serigala yang dipukul (di atas
  // punggung w1, tidak menimpa w2 di bawahnya).
  S.impactLines = [
    [1005, 300, 1050, 292], [1010, 325, 1055, 318], [1005, 348, 1045, 353],
  ];
  return S;
}
