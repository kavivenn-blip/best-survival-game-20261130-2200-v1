// Three Logs Left — renderer: urutan gambar lapis demi lapis.
// Langit -> tanah -> treeline jauh -> pohon latar -> bangunan/pagar ->
// entitas urut-y -> pohon bingkai depan -> api -> kegelapan malam ->
// nyala+asap -> partikel/teks -> HUD. Nyala digambar SETELAH gelap
// supaya tetap terang (R6: api satu-satunya cahaya malam).
'use strict';

/** Gambar satu frame penuh dari state S (t = waktu animasi). */
function drawFrame(ctx, S, t) {
  const night = S.night;
  drawSky(ctx, night, t);
  drawGround(ctx, night);
  drawDistantTreeline(ctx, night);

  // Pohon latar (kecil, pudar).
  S.clearing.trees.filter((tr) => tr.back).forEach((tr) => drawTree(ctx, tr, night));

  // Bangunan + pagar + alas api (di belakang entitas).
  drawShelter(ctx, night);
  drawWorkbench(ctx, night);
  drawFence(ctx, S.fence, WORLD.fireX, WORLD.fireY, night);
  drawFirePitBase(ctx, WORLD.fireX, WORLD.fireY, night);
  drawWoodPile(ctx, 745, 505, S.inv.wood, night);

  // Entitas urut-y (oblique: yang lebih bawah digambar belakangan).
  const ents = [];
  S.clearing.chopTrees.forEach((tr) => ents.push({ y: tr.y, draw: () => {
    if (tr.hp > 0) drawTree(ctx, tr, night);
    else drawStump(ctx, tr.x, tr.y, 0.9);
  } }));
  if (S.stump) ents.push({ y: S.stump.y, draw: () => drawStump(ctx, S.stump.x, S.stump.y, 1) });
  S.clearing.bushes.forEach((b) => ents.push({ y: b.y, draw: () => drawBerryBush(ctx, b, night) }));
  S.clearing.stones.forEach((st) => {
    if (!st.taken) ents.push({ y: st.y, draw: () => drawStone(ctx, st, night) });
  });
  S.wolves.forEach((w) => {
    if (w.dead && w.fade <= 0) return;
    ents.push({ y: w.y, draw: () => {
      const facing = w.x < WORLD.fireX ? 1 : -1; // menghadap api / Mara
      const pose = w.state === 'attack' ? 'attack' : w.state === 'lunge' ? 'lunge' : (w.state === 'approach' ? 'walk' : 'stand');
      ctx.save();
      if (w.dead) ctx.globalAlpha = Math.max(0, w.fade);
      drawGreyWatcher(ctx, w.x, w.y, 1, facing, pose, w.state, w.t, night);
      ctx.restore();
    } });
  });
  ents.push({ y: S.mara.y, draw: () => {
    const rim = night ? { x: WORLD.fireX } : null;
    const hurt = S.time < S.mara.hurtUntil;
    ctx.save();
    if (hurt && Math.floor(S.time * 12) % 2 === 0) ctx.globalAlpha = 0.45;
    drawMara(ctx, S.mara.x, S.mara.y, 1, S.mara.facing, S.mara.pose, t, rim);
    ctx.restore();
  } });
  ents.sort((a, b) => a.y - b.y);
  ents.forEach((e) => e.draw());

  // Pohon bingkai depan (kiri-kanan, membingkai aksi).
  S.clearing.trees.filter((tr) => !tr.back).forEach((tr) => drawTree(ctx, tr, night));

  // Kegelapan malam dengan lubang cahaya di api, lalu api itu sendiri.
  if (night) drawNightDarkness(ctx, S.fireFuel);
  drawFireGlow(ctx, WORLD.fireX, WORLD.fireY, S.fireFuel, night);
  drawFireFlames(ctx, WORLD.fireX, WORLD.fireY - 4, S.fireFuel, t);
  drawSmokeColumn(ctx, WORLD.fireX + 6, WORLD.fireY - 30, t, night);

  // Partikel + teks melayang + garis gerak pukulan.
  ctx.save();
  S.particles.forEach((p) => {
    ctx.globalAlpha = clamp(p.life / p.maxLife, 0, 1);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  });
  ctx.restore();
  if (S.impactLines) {
    ctx.save();
    ctx.strokeStyle = hexA('#E8DCC3', 0.9);
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    S.impactLines.forEach(([x1, y1, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    });
    ctx.restore();
  }
  drawFloatingTexts(ctx, S);

  // --- HUD ---
  if (S.screen === 'title') {
    drawTitleScreen(ctx, S, t);
    return;
  }
  drawStatusPanel(ctx, S);
  drawDayChip(ctx, S);
  drawThreatIndicator(ctx, S);
  drawInventoryStrip(ctx, S);
  if (S.showDecision) drawDecisionButtons(ctx, S);
  if (S.craftOpen) drawCraftPanel(ctx, S, S.craftPanelPos);
  drawContextPrompt(ctx, S);
  if (S.screen === 'win') drawEndScreen(ctx, S, true);
  if (S.screen === 'lose') drawEndScreen(ctx, S, false);
}
