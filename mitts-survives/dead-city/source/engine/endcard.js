// ---------- end card for Parts 2+: no vote, the full story is on YouTube (@mitts_survives) ----------
// end card: no vote any more, the full story is on YouTube
function ytEndCard(ctx, t, lt, part, bg) {
  if (bg) bg(ctx, t); overlay(ctx, '#0d0c14', .66);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  const k0 = backOut(clamp(lt / .4)), k1 = backOut(clamp((lt - .3) / .4)), k2 = backOut(clamp((lt - .55) / .4)), k3 = clamp((lt - .9) / .4);
  ctx.save(); ctx.translate(540, 470); ctx.scale(k0, k0); text(ctx, part >= SERIES_LEN ? 'WATCH THE WHOLE STORY' : 'WATCH THE FULL STORY', 0, 0, part >= SERIES_LEN ? 70 : 76, '#fff', '#111', 14); ctx.restore();
  ctx.save(); ctx.translate(540, 680); ctx.scale(k1, k1); const p = 1 + Math.sin(t * 5) * .03; ctx.scale(p, p);
  rrect(ctx, -170, -115, 340, 230, 64); fillStroke(ctx, '#E8333A', 10, '#111');
  path(ctx, [[-50, -62], [-50, 62], [72, 0]]); fillStroke(ctx, '#fff', 8, '#111'); ctx.restore();
  ctx.save(); ctx.translate(540, 900); ctx.scale(k2, k2); text(ctx, 'ON YOUTUBE', 0, 0, 80, '#fff', '#111', 14); text(ctx, '@mitts_survives', 0, 110, 84, '#F7D23A', '#111', 14); ctx.restore();
  ctx.save(); ctx.globalAlpha = k3; text(ctx, part >= SERIES_LEN ? 'THE END' : `PART ${part + 1} OUT NOW`, 540, 1160, 54, '#fff', '#111', 10); ctx.restore();
}
