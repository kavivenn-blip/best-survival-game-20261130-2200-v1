// Three Logs Left — crafting di workbench.
// Resep (konsep §6): FENCE = 3 kayu (2 tiang + 1 rel — "tiga kayu"),
// AXE = 1 kayu + 1 batu (kapak naik tingkat, damage 12 -> 20).
// Perbaiki pagar rusak: 1 kayu (tombol FIX FENCE / tombol R di dekat pagar).
'use strict';

const RECIPES = [
  {
    id: 'fence', name: 'FENCE', desc: 'One new fence post',
    cost: { wood: 3 }, gives: { fence: 1 },
  },
  {
    id: 'axe', name: 'AXE II', desc: 'Sharper axe — damage 12 to 20',
    cost: { wood: 1, stone: 1 }, gives: { axe: 2 },
  },
];

/** Apakah resep bisa dibuat dengan inventory sekarang. */
function canCraftRecipe(recipe, inv) {
  return Object.entries(recipe.cost).every(([k, v]) => (inv[k] || 0) >= v);
}

/** Buat resep: kurangi biaya, tambah hasil. Kembalikan true bila berhasil. */
function craftRecipe(S, recipe) {
  if (!canCraftRecipe(recipe, S.inv)) return false;
  for (const [k, v] of Object.entries(recipe.cost)) S.inv[k] -= v;
  for (const [k, v] of Object.entries(recipe.gives)) {
    if (k === 'axe') S.inv.axe = Math.max(S.inv.axe, v);
    else S.inv[k] = (S.inv[k] || 0) + v;
  }
  S.craftFlash = { text: `CRAFTED: ${recipe.name} +1`, until: S.time + 2.2, woodBefore: S.inv.wood + (recipe.cost.wood || 0), woodAfter: S.inv.wood };
  spawnFloatingText(S, S.mara.x, S.mara.y - 330, `+1 ${recipe.name}`, PALETTE.sandCream);
  playSound('craft');
  return true;
}

/** Perbaiki satu segmen pagar rusak dengan 1 kayu (aksi cepat). */
function fixBrokenFence(S) {
  const broken = S.fence.find((seg) => seg.broken);
  if (!broken) return false;
  if (S.inv.wood < 1) return false;
  S.inv.wood -= 1;
  broken.broken = false;
  broken.hp = 3;
  spawnFloatingText(S, broken.x, broken.y - 90, 'FENCE FIXED', PALETTE.sandCream);
  spawnParticles(S, broken.x, broken.y - 40, 8, PALETTE.woodLight);
  playSound('fix');
  return true;
}

/** Tambah bahan bakar api dengan 1 kayu. */
function feedFire(S) {
  if (S.inv.wood < 1 || S.fireFuel >= 100) return false;
  S.inv.wood -= 1;
  S.fireFuel = Math.min(100, S.fireFuel + 35);
  spawnFloatingText(S, WORLD.fireX, WORLD.fireY - 110, '+FUEL', PALETTE.flameCore);
  spawnParticles(S, WORLD.fireX, WORLD.fireY - 30, 10, PALETTE.fireOrange);
  playSound('feed');
  return true;
}

/** Panel craft di workbench — resep + biaya + tombol, satu seni dengan HUD.
 *  Posisi default kanan atas (live); shot 3 memakai kanan bawah agar
 *  workbench tetap terlihat. */
function drawCraftPanel(ctx, S, pos) {
  const px = pos ? pos.x : 880, py = pos ? pos.y : 92, pw = 330, ph = 250;
  drawWoodPanel(ctx, px, py, pw, ph);
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.sandCream;
  ctx.font = '20px "Rubik Mono One", monospace';
  ctx.fillText('WORKBENCH', px + 18, py + 34);
  ctx.font = 'bold 14px "Atkinson Hyperlegible", sans-serif';
  ctx.fillStyle = hexA(PALETTE.sandCream, 0.75);
  ctx.fillText('Mara the Keeper — build before dark', px + 18, py + 56);
  let y = py + 86;
  RECIPES.forEach((r) => {
    const ok = canCraftRecipe(r, S.inv);
    // Baris resep.
    ctx.fillStyle = hexA('#101B33', 0.35);
    roundRectPath(ctx, px + 14, y, pw - 28, 62, 6);
    ctx.fill();
    ctx.fillStyle = PALETTE.sandCream;
    ctx.font = 'bold 17px "Atkinson Hyperlegible", sans-serif';
    ctx.fillText(r.name, px + 26, y + 24);
    ctx.font = '13px "Atkinson Hyperlegible", sans-serif';
    ctx.fillStyle = hexA(PALETTE.sandCream, 0.8);
    ctx.fillText(r.desc, px + 26, y + 44);
    // Biaya.
    const cost = Object.entries(r.cost).map(([k, v]) => `${v} ${k.toUpperCase()}`).join(' + ');
    ctx.font = 'bold 14px "Atkinson Hyperlegible", sans-serif';
    ctx.fillStyle = ok ? PALETTE.flameCore : PALETTE.dangerRed;
    ctx.textAlign = 'right';
    ctx.fillText(cost, px + pw - 26, y + 24);
    ctx.fillStyle = ok ? PALETTE.fireOrange : hexA(PALETTE.sandCream, 0.4);
    ctx.fillText(ok ? '[E] CRAFT' : 'NOT ENOUGH', px + pw - 26, y + 44);
    ctx.textAlign = 'left';
    y += 74;
  });
  // Jejak craft terakhir.
  if (S.craftFlash && S.time < S.craftFlash.until) {
    ctx.fillStyle = PALETTE.flameCore;
    ctx.font = 'bold 15px "Atkinson Hyperlegible", sans-serif';
    ctx.fillText(S.craftFlash.text + '  ·  WOOD ' + S.craftFlash.woodBefore + ' → ' + S.craftFlash.woodAfter, px + 18, py + ph - 16);
  } else {
    ctx.fillStyle = hexA(PALETTE.sandCream, 0.6);
    ctx.font = '13px "Atkinson Hyperlegible", sans-serif';
    ctx.fillText('Wood becomes fence. Stone sharpens the axe.', px + 18, py + ph - 16);
  }
  ctx.restore();
}
