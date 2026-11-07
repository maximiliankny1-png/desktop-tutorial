// ---------- Mitts Explains compositor: scenes from the timeline, clean zoom/pop transitions, captions, HUD ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const mk = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return c; };
const bufA = mk(), bufB = mk(); const actx = bufA.getContext('2d'), bctx2 = bufB.getContext('2d');
c_fix(actx); c_fix(bctx2); c_fix(out);
function c_fix(c) { c._raw = c.setTransform.bind(c); }
window.SX0 = 0; window.SWD = W;
const DUR = TL.total, TOTAL_FRAMES = Math.round(DUR * FPS);
const SCN = id => TL.scenes.find(s => s.id === id);
const sceneIdx = t => { let i = TL.scenes.findIndex(s => t >= s.start && t < s.start + s.dur); return i < 0 ? TL.scenes.length - 1 : i; };

// captions (ART BIBLE, like both references): sentence case, white, on a dark translucent rounded box,
// phrase by phrase (up to ~7 words, broken at punctuation), 1-2 lines, timed by the word timings
const CHUNKS = (() => {
  const ch = []; let cur = null; const Wd = TL.words;
  Wd.forEach((w, i) => {
    const prev = Wd[i - 1];
    const brk = !cur || cur.words.length >= 7 || (prev && /[.?!]$/.test(prev.w)) || (cur.words.length >= 4 && /[,;:]$/.test(prev ? prev.w : '')) || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .8 ? n.s : Math.min(c.e + .4, n ? n.s : 1e9); });
  return ch;
})();
function drawCaption(ctx, t) {
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const str = c.text.replace(/\s+/g, ' ').trim();
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.font = '500 50px "Helvetica Neue", Arial, "Liberation Sans", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const words = str.split(' '), lines = []; let ln = '';
  for (const w of words) { const tt = ln ? ln + ' ' + w : w; if (ctx.measureText(tt).width > 860 && ln) { lines.push(ln); ln = w; } else ln = tt; } lines.push(ln);
  const lh = 64, y0 = 1335 - (lines.length - 1) * lh / 2;
  lines.forEach((l, i) => { const w = ctx.measureText(l).width + 36; rrect(ctx, 540 - w / 2, y0 + i * lh - lh / 2, w, lh, 10); ctx.fillStyle = 'rgba(30,30,36,.62)'; ctx.fill(); });
  ctx.fillStyle = '#fff'; lines.forEach((l, i) => ctx.fillText(l, 540, y0 + i * lh + 2));
  ctx.restore();
}
// HUD: series tag + BODY WATER meter (retention widget) + tip box
function tag(ctx) { rrect(ctx, 50, 112, 330, 74, 37); fillStroke(ctx, YEL, 6, '#111'); text(ctx, 'MITTS EXPLAINS', 215, 150, 34, '#111', '#111', 0); }
function meter(ctx, t, m) {
  const pulse = m.pulse || 0, pct = m.pct, lowc = pct < 92.5 ? RED : pct < 96.5 ? '#ff9f1c' : BLUE;
  ctx.save(); ctx.translate(745, 150); ctx.scale(1 + pulse * .1, 1 + pulse * .1);
  rrect(ctx, -170, -44, 340, 88, 44); fillStroke(ctx, 'rgba(22,28,40,.9)', 6, '#111');
  drop(ctx, -122, 6, 22, lowc);
  text(ctx, 'BODY WATER', -88, -16, 24, '#9fdcf0', '#111', 0, 'Poppins', 700, 'left');
  rrect(ctx, -88, 6, 170, 20, 10); ctx.fillStyle = '#3a4456'; ctx.fill();
  rrect(ctx, -88, 6, 170 * clamp((pct - 85) / 15), 20, 10); ctx.fillStyle = lowc; ctx.fill();
  text(ctx, `${pct.toFixed(0)}%`, 128, 17, 32, '#fff', '#111', 0);
  ctx.restore();
}
function tipBox(ctx, msg, k) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(540, 250 + (1 - easeOut(clamp(k))) * -50);
  ctx.font = '700 36px Poppins'; const lines = []; let cl = ''; for (const w of msg.split(' ')) { const tt = cl ? cl + ' ' + w : w; if (ctx.measureText(tt).width > 800) { lines.push(cl); cl = w; } else cl = tt; } lines.push(cl);
  rrect(ctx, -440, 0, 880, 100 + lines.length * 46, 30); fillStroke(ctx, YEL, 8, '#111');
  drop(ctx, -385, 48, 18, '#5cc0f2');
  text(ctx, 'MITTS TIP', -350, 48, 38, '#111', '#111', 0, 'Poppins', 700, 'left');
  ctx.font = '700 36px Poppins'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#1a1a1a';
  lines.forEach((l, i) => ctx.fillText(l, -405, 104 + i * 46));
  ctx.restore();
}
function drawHUD(ctx, t) {
  const sc = TL.scenes[sceneIdx(t)];
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!['title', 'end'].includes(sc.id)) tag(ctx);
  const m = METER(t); if (m) meter(ctx, t, m);
  if (sc.tip) { const te = window.TIP_END && TIP_END[sc.id] ? TIP_END[sc.id]() : sc.start + sc.dur; const k = clamp((t - sc.start - .5) / .5) * clamp((te - t) / .4); tipBox(ctx, sc.tip, k); }
  ctx.restore();
}
function renderScene(ctx, i, t) {
  const s = TL.scenes[i]; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#fff1c9'; ctx.fillRect(0, 0, W, H);
  const fn = DRAW[s.id]; ctx.save(); if (fn) fn(ctx, t - s.start, t, s); ctx.restore();
}
// transition between scenes: the old scene zooms in and fades while the new one settles from a slight zoom-out (0.3 s, no blur)
const TR = .3;
function renderFrame(f) {
  const t = Math.min(f / FPS, DUR - 1e-3), i = sceneIdx(t), s = TL.scenes[i];
  out.setTransform(1, 0, 0, 1, 0, 0);
  renderScene(actx, i, t);
  const p = (t - s.start) / TR;
  if (i > 0 && p < 1) {
    renderScene(bctx2, i - 1, t);
    const e = easeOut(clamp(p));
    out.drawImage(bufB, 0, 0);
    out.save(); out.globalAlpha = 1; out.translate(540, 960); const z1 = 1 + .15 * e; out.scale(z1, z1); out.translate(-540, -960); out.drawImage(bufB, 0, 0); out.restore();
    out.save(); out.globalAlpha = e; out.translate(540, 960); const z = .9 + .1 * backOut(clamp(p)); out.scale(z, z); out.translate(-540, -960); out.drawImage(bufA, 0, 0); out.restore();
  } else out.drawImage(bufA, 0, 0);
  drawHUD(out, t);
  drawCaption(out, t);
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
