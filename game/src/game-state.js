// Three Logs Left — state + loop inti.
// Loop: siang kumpul kayu + makanan -> malam nyalakan api dan perbaiki
// pertahanan -> hadapi Grey Watchers -> ulangi, malam makin berbahaya.
// Menang: bertahan sampai fajar hari ke-8. Kalah: Health 0.
'use strict';

const DAY_LENGTH = 120; // detik per hari game (siang 60 + malam 60)
const WIN_DAY = 7;

/** State awal permainan (live, bukan shot). */
function newGameState() {
  const clearing = buildClearing();
  const fence = [];
  // Busur pagar: 7 tiang di sisi jauh + sisi api (sudut -170°..-10°).
  for (let i = 0; i < 7; i++) {
    const ang = -Math.PI + (i / 6) * Math.PI;
    fence.push({
      angle: ang, hp: 3, broken: false, fresh: false,
      x: WORLD.fireX + Math.cos(ang) * 175,
      y: WORLD.fireY + Math.sin(ang) * 175 * 0.62,
    });
  }
  return {
    screen: 'title', // title | play | win | lose
    time: 0, day: 1, clockMin: 8 * 60, // mulai DAY 1 — 08:00
    night: false, wolvesSpawnedTonight: 0,
    mara: { x: 560, y: 470, facing: 1, pose: 'idle', health: 100, hunger: 100, hurtUntil: 0, swingUntil: 0 },
    inv: { wood: 0, berries: 0, stone: 0, fence: 0, axe: 1, pelt: 0 },
    fireFuel: 70,
    clearing, fence,
    wolves: [], floaters: [], particles: [],
    prompt: '', buttons: null, craftOpen: false, craftFlash: null, deathCause: null,
    stats: { wood: 0, wolvesDown: 0, nights: 0 },
    dayLabel: 'DAY 1 — 08:00',
  };
}

/** Apakah sekarang malam (18:00–06:00). */
function isNight(clockMin) {
  return clockMin >= 18 * 60 || clockMin < 6 * 60;
}

/** Label chip hari: "DAY 2 — 14:00" / "NIGHT 2 — 23:40". */
function dayLabelFor(S) {
  const hh = String(Math.floor(S.clockMin / 60)).padStart(2, '0');
  const mm = String(Math.floor(S.clockMin % 60)).padStart(2, '0');
  return `${S.night ? 'NIGHT' : 'DAY'} ${S.day} — ${hh}:${mm}`;
}

/** Partikel benturan / serpihan kayu di titik (x,y). */
function spawnParticles(S, x, y, n, color) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, sp = 40 + Math.random() * 90;
    S.particles.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 30, life: 0.5 + Math.random() * 0.3, maxLife: 0.8, color, size: 3 + Math.random() * 4 });
  }
}

/** Teks melayang (damage / pickup) di ruang dunia. */
function spawnFloatingText(S, x, y, text, color) {
  S.floaters.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

/** Pohon tebang terdekat dari Mara (jarak < 110). */
function nearestChopTree(S) {
  let best = null, bd = 110;
  S.clearing.chopTrees.forEach((t) => {
    if (t.hp <= 0) return;
    const d = Math.hypot(t.x - S.mara.x, t.y - S.mara.y);
    if (d < bd) { bd = d; best = t; }
  });
  return best;
}

/** Semak beri / batu terdekat (jarak < 100). */
function nearestPickable(S) {
  let best = null, bd = 100;
  S.clearing.bushes.forEach((b) => {
    if (b.berries <= 0) return;
    const d = Math.hypot(b.x - S.mara.x, b.y - S.mara.y);
    if (d < bd) { bd = d; best = { kind: 'bush', obj: b }; }
  });
  S.clearing.stones.forEach((st) => {
    if (st.taken) return;
    const d = Math.hypot(st.x - S.mara.x, st.y - S.mara.y);
    if (d < bd) { bd = d; best = { kind: 'stone', obj: st }; }
  });
  return best;
}

/** Aksi klik / Space: tebang pohon terdekat, atau ayun kapak ke serigala. */
function maraSwing(S) {
  if (S.screen !== 'play' || S.time < S.mara.swingUntil) return;
  S.mara.swingUntil = S.time + 0.45;
  S.mara.pose = 'swing';
  const tree = nearestChopTree(S);
  const wolf = nearestWolf(S, 110);
  if (wolf) {
    const dmg = S.inv.axe >= 2 ? 20 : 12;
    wolf.hp -= dmg;
    wolf.x += (wolf.x - S.mara.x) * 0.35;
    wolf.y += (wolf.y - S.mara.y) * 0.35;
    wolf.state = 'approach';
    // L4-putaran-perbaikan (BUG-06): floater damage digeser +40 px ke kanan
    // DAN diturunkan ke wolf.y-160 — sebelumnya di (wolf.x, wolf.y-190)
    // naik 46 px selama hidupnya sampai wolf.y-236, menimpa kotak tag
    // "WAITING" (wolf.y-245..-221) serigala lain yang berdekatan (bukti
    // p09-combat.png). Kini titik akhirnya wolf.y-206: 15 px di bawah
    // dasar kotak tag, dan +40 px menggesernya keluar dari kolom tag.
    spawnFloatingText(S, wolf.x + 40, wolf.y - 160, `-${dmg}`, '#FFFFFF');
    spawnParticles(S, wolf.x, wolf.y - 120, 10, PALETTE.flameCore);
    playSound('hit');
    if (wolf.hp <= 0) {
      wolf.dead = true;
      S.inv.pelt += 1;
      S.stats.wolvesDown += 1;
      spawnFloatingText(S, wolf.x, wolf.y - 220, 'GREY WATCHER DOWN', PALETTE.sandCream);
    }
  } else if (tree) {
    tree.hp -= 1;
    spawnParticles(S, tree.x, tree.y - 120, 8, PALETTE.woodLight);
    playSound('chop');
    if (tree.hp <= 0) {
      S.inv.wood += 2;
      S.stats.wood += 2;
      spawnFloatingText(S, tree.x, tree.y - 180, '+2 WOOD', PALETTE.sandCream);
    }
  }
}

/** Serigala hidup terdekat dari Mara (jarak < r). */
function nearestWolf(S, r) {
  let best = null, bd = r;
  S.wolves.forEach((w) => {
    if (w.dead) return;
    const d = Math.hypot(w.x - S.mara.x, w.y - S.mara.y);
    if (d < bd) { bd = d; best = w; }
  });
  return best;
}

/** Aksi E: petik beri / ambil batu / buka workbench. */
function maraInteract(S) {
  if (S.screen !== 'play') return;
  const pick = nearestPickable(S);
  if (pick) {
    if (pick.kind === 'bush') {
      pick.obj.berries -= 1;
      S.inv.berries += 3;
      spawnFloatingText(S, pick.obj.x, pick.obj.y - 60, '+3 BERRIES', PALETTE.dangerRed);
    } else {
      pick.obj.taken = true;
      S.inv.stone += 1;
      spawnFloatingText(S, pick.obj.x, pick.obj.y - 40, '+1 STONE', PALETTE.sandCream);
    }
    playSound('pickup');
    return;
  }
  // Dekat workbench -> buka/tutup panel craft.
  if (Math.hypot(1010 - S.mara.x, 320 - S.mara.y) < 130) {
    S.craftOpen = !S.craftOpen;
    playSound('pickup');
  }
}

/** Makan beri (Q): Hunger +25. */
function maraEat(S) {
  if (S.screen !== 'play' || S.inv.berries < 1) return;
  S.inv.berries -= 1;
  S.mara.hunger = Math.min(100, S.mara.hunger + 25);
  spawnFloatingText(S, S.mara.x, S.mara.y - 320, '+25 HUNGER', PALETTE.fireOrange);
  playSound('eat');
}

/** Satu langkah update (dt detik) — hanya saat screen 'play'. */
function updateGame(S, dt, keys) {
  S.time += dt;
  const M = S.mara;
  // --- Jam: 24 jam game per 120 detik nyata. ---
  S.clockMin = (S.clockMin + (dt * 1440) / DAY_LENGTH) % 1440;
  const wasNight = S.night;
  S.night = isNight(S.clockMin);
  if (S.night && !wasNight) {
    // Malam tiba: Grey Watchers datang (1 penyerang + 1 menunggu, +1 tiap malam).
    const n = Math.min(2 + S.day - 1, 4);
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const w = spawnGreyWatcher(
        WORLD.fireX + side * (520 + Math.random() * 120),
        260 + Math.random() * 320,
        i === 0 ? 'attack' : 'wait',
      );
      S.wolves.push(w);
    }
    S.wolvesSpawnedTonight = n;
    playSound('wolf');
  }
  if (!S.night && wasNight) {
    // Fajar: serigala lari, malam terlewati.
    S.wolves = S.wolves.filter((w) => w.dead);
    S.stats.nights += 1;
    if (S.day >= WIN_DAY) {
      S.screen = 'win';
      playSound('win');
      return;
    }
    S.day += 1;
  }
  S.dayLabel = dayLabelFor(S);

  // --- Gerak Mara (WASD / panah), batas clearing. ---
  let mx = 0, my = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) mx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) mx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) my -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) my += 1;
  if (mx || my) {
    const len = Math.hypot(mx, my);
    const sp = 190;
    M.x = clamp(M.x + (mx / len) * sp * dt, 60, WORLD.w - 60);
    M.y = clamp(M.y + (my / len) * sp * dt, 260, WORLD.h - 30);
    M.facing = mx !== 0 ? (mx > 0 ? 1 : -1) : M.facing;
    M.pose = 'walk';
  } else if (S.time < M.swingUntil) {
    M.pose = 'swing';
  } else {
    M.pose = 'idle';
  }

  // --- Hunger turun; lapar menggerogoti Health. ---
  M.hunger = Math.max(0, M.hunger - dt * 0.55);
  if (M.hunger <= 0) M.health = Math.max(0, M.health - dt * 2);
  if (M.health <= 0) {
    // L4: judul layar kalah mengikuti penyebab — kelaparan bukan "api padam".
    S.deathCause = M.hunger <= 0 ? 'hunger' : 'wolves';
    S.screen = 'lose';
    playSound('lose');
    return;
  }

  // --- Api membakar bahan bakar (lebih cepat di malam). ---
  S.fireFuel = Math.max(0, S.fireFuel - dt * (S.night ? 1.1 : 0.35));
  if (S.fireFuel <= 0 && S.night) {
    // Api padam di malam: serigala yang menunggu ikut menerjang.
    S.wolves.forEach((w) => { if (w.state === 'wait') w.state = 'lunge'; });
  }

  // --- Serigala. ---
  S.wolves.forEach((w) => updateGreyWatcher(w, dt, S));
  S.wolves = S.wolves.filter((w) => !(w.dead && w.fade <= 0));

  // --- Partikel + teks melayang. ---
  S.particles.forEach((p) => { p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 160 * dt; });
  S.particles = S.particles.filter((p) => p.life > 0);
  S.floaters.forEach((f) => { f.life -= dt; });
  S.floaters = S.floaters.filter((f) => f.life > 0);

  // --- Petunjuk konteks (prompt). ---
  const tree = nearestChopTree(S);
  const pick = nearestPickable(S);
  const nearBench = Math.hypot(1010 - M.x, 320 - M.y) < 130;
  const nearFire = Math.hypot(WORLD.fireX - M.x, WORLD.fireY - M.y) < 200;
  const brokenFence = S.fence.some((s) => s.broken);
  if (tree) S.prompt = 'CLICK — CHOP TREE';
  else if (pick) S.prompt = pick.kind === 'bush' ? 'E — PICK BERRIES' : 'E — GATHER STONE';
  else if (nearBench) S.prompt = 'E — OPEN WORKBENCH';
  else if (nearFire && S.inv.wood > 0) S.prompt = 'F — FEED FIRE (1 WOOD)';
  else if (brokenFence && S.inv.wood > 0) S.prompt = 'R — FIX FENCE (1 WOOD)';
  else S.prompt = S.night ? 'Night — keep the fire alive' : 'Day — gather wood and berries';
  S.showDecision = S.night && nearFire;
}
