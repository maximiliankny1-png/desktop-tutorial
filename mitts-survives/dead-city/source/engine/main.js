// ---------- Dead City compositor: shots from the timeline, whip transitions, captions, HUD, grade ----------
const canvas = document.getElementById('c'); canvas.width = W; canvas.height = H;
const out = canvas.getContext('2d');
const buf = document.createElement('canvas'); buf.width = W; buf.height = H; const bctx = buf.getContext('2d');
// WIDE (?wide=1): a 16:9 frame for the long YouTube cut. The portrait composition stays in the middle and the
// scenery simply continues to the left and right (no blur): every setTransform is mapped into the wide frame.
const WIDE = /wide=1/.test(location.search);
// The story is shown zoomed in (KW .74: the 1080x1460 middle band of the portrait world, y 230..1690) so the people
// read big in the 16:9 frame; HUD, captions, maps and cards keep the whole-frame mapping (KH) so nothing gets cut.
const KH = WIDE ? 1080 / 1920 : 1, OXH = WIDE ? (1920 / KH - W) / 2 : 0;
const KW = WIDE ? .74 : 1, OXW = WIDE ? (1920 / KW - W) / 2 : 0, OYW = WIDE ? 230 : 0;
window.SX0 = -Math.max(OXW, OXH); window.SWD = W + 2 * Math.max(OXW, OXH);
const MAP_BG = '#b7b09a'; // the map render's ground colour, used to extend it sideways in WIDE
if (WIDE) { canvas.width = buf.width = 1920; canvas.height = buf.height = 1080; }
function widen(c) {
  const raw = c.setTransform.bind(c); c._raw = raw;
  if (!WIDE) return;
  c.setTransform = function (a, b, cc, d, e, f) {
    if (typeof a !== 'number') { a = 1; b = 0; cc = 0; d = 1; e = 0; f = 0; }
    if (c._full) raw(a * KH, b * KH, cc * KH, d * KH, (e + OXH) * KH, f * KH);
    else raw(a * KW, b * KW, cc * KW, d * KW, (e + OXW) * KW, (f - OYW) * KW);
  };
  c.resetTransform = () => c.setTransform(1, 0, 0, 1, 0, 0);
  c.setTransform(1, 0, 0, 1, 0, 0);
}
widen(out); widen(bctx);
const DUR = TL.total;
const TOTAL_FRAMES = Math.round(DUR * FPS);
SHOTS.sort((a, b) => a.start - b.start);
SHOTS.forEach((s, i) => { s.end = i < SHOTS.length - 1 ? SHOTS[i + 1].start : DUR; });
window.SHOT_SPANS = SHOTS.map(s => [s.start, s.end]);

const grains = [];
for (let k = 0; k < 4; k++) { const g = document.createElement('canvas'); g.width = g.height = 256; const gc = g.getContext('2d'); const id = gc.createImageData(256, 256); const R = rng(k + 11); for (let i = 0; i < id.data.length; i += 4) { const v = 128 + (R() - .5) * 120; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; } gc.putImageData(id, 0, 0); grains.push(g); }

// captions: 1-3 word chunks timed to every word
const CHUNKS = (() => {
  const ch = []; let cur = null; const Wd = TL.words;
  Wd.forEach((w, i) => {
    const prev = Wd[i - 1];
    const brk = !cur || cur.words.length >= 3 || (cur.text + ' ' + w.w).length > 15 || /[.,?!:]$/.test(prev ? prev.w : '') || (prev && prev.line !== w.line);
    if (brk) { cur = { words: [w], text: w.w, s: w.s, e: w.e, who: w.who }; ch.push(cur); } else { cur.words.push(w); cur.text += ' ' + w.w; cur.e = w.e; }
  });
  ch.forEach((c, i) => { const n = ch[i + 1]; c.e = n && n.s - c.e < .6 ? n.s : Math.min(c.e + .3, n ? n.s : 1e9); });
  return ch;
})();
const capText = s => s.toLowerCase().replace(/[-–—]/g, ' ').replace(/[^\p{L}\p{N}%' ]/gu, '').replace(/\s+/g, ' ').trim();
function drawCaption(ctx, t) {
  if (window.NO_CAPS && window.NO_CAPS(t)) return;
  const c = CHUNKS.find(c => t >= c.s && t < c.e); if (!c) return;
  const k = clamp((t - c.s) / .1); const sc = .82 + .18 * backOut(k);
  const theo = !!c.who; const str = theo ? `“${capText(c.text)}”` : capText(c.text);
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.translate(540, 1345); ctx.scale(sc, sc);
  const font = theo ? 'Poppins' : 'Poppins';
  ctx.font = `${theo ? 'italic ' : ''}700 74px ${font}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 5;
  ctx.lineWidth = 14; ctx.strokeStyle = '#111'; ctx.lineJoin = 'round'; ctx.strokeText(str, 0, 0);
  ctx.shadowColor = 'transparent'; ctx.fillStyle = theo ? '#cfe3f5' : '#fff'; ctx.fillText(str, 0, 0);
  ctx.restore();
}

// ---------- HUD ----------
const FULLFRAME = ['title', 'map', 'end', 'okafor'];
const SCENE = id => TL.scenes.find(s => s.id === id);
const sceneAt = t => TL.scenes.find(s => t >= s.start && t < s.start + s.dur) || TL.scenes[TL.scenes.length - 1];
function pill(ctx, x, y, w, h, fill, r = h / 2) { rrect(ctx, x, y, w, h, r); fillStroke(ctx, fill, 6, '#111'); }
function partTag(ctx) {
  ctx.save(); pill(ctx, 60, 120, 230, 70, '#E8333A');
  text(ctx, `PART ${TL.part}/${SERIES_LEN}`, 175, 157, 38, '#fff', '#111', 0); ctx.restore();
}
function hms(s) { s = Math.max(0, Math.floor(s)); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60; return [h, m, x].map(v => String(v).padStart(2, '0')).join(':'); }
function clockWidget(ctx, t, pulse = 0) {
  const c = CLOCK(t); if (!c) return;
  ctx.save(); const sc = 1 + pulse * .12; ctx.translate(735, 155); ctx.scale(sc, sc);
  pill(ctx, -165, -42, 330, 84, 'rgba(22,22,28,.88)');
  circle(ctx, -128, 0, 13); ctx.fillStyle = (Math.floor(t * 2) % 2) ? '#ff4a3a' : '#7a2a24'; ctx.fill();
  text(ctx, c.label, -48, -17, 26, '#ff8a6a', '#111', 0);
  text(ctx, hms(c.secs), 38, 14, 40, '#fff', '#111', 0);
  ctx.restore();
}
function tipBox(ctx, msg, k) {
  if (k <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(k * 1.5); ctx.translate(540, 300 + (1 - easeOut(clamp(k))) * -60);
  ctx.font = '700 36px Poppins'; const tw = msg.split(' '); let nl = 1, cl = ''; for (const w of tw) { const tt = cl ? cl + ' ' + w : w; if (ctx.measureText(tt).width > 800) { nl++; cl = w; } else cl = tt; }
  rrect(ctx, -440, 0, 880, 164 + nl * 46, 26); fillStroke(ctx, '#F7D23A', 8, '#111');
  // little mitten icon
  ctx.save(); ctx.translate(-385, 52); ctx.scale(1.3, 1.3);
  ctx.beginPath(); ctx.moveTo(-14, -18); ctx.quadraticCurveTo(18, -24, 20, 0); ctx.quadraticCurveTo(20, 18, -14, 16); ctx.closePath(); fillStroke(ctx, '#E8333A', 4, '#111');
  ctx.beginPath(); ctx.moveTo(-4, -18); ctx.quadraticCurveTo(0, -32, 10, -26); ctx.lineTo(8, -16); fillStroke(ctx, '#E8333A', 4, '#111'); ctx.restore();
  text(ctx, 'MITTS TIP', -345, 50, 40, '#111', '#111', 0, 'Poppins', 700, 'left');
  ctx.font = '700 36px Poppins'; ctx.textAlign = 'left'; ctx.fillStyle = '#1a1a1a';
  const words = msg.split(' '); let ln = '', y = 112;
  for (const w of words) { const test = ln ? ln + ' ' + w : w; if (ctx.measureText(test).width > 800) { ctx.fillText(ln, -405, y); ln = w; y += 46; } else ln = test; }
  ctx.fillText(ln, -405, y);
  ctx.restore();
}
function drawHUD(ctx, t) {
  const sc = sceneAt(t);
  if (HUD_OFF.includes(sc.id)) return;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (!WIDE) partTag(ctx);
  clockWidget(ctx, t, window.CLOCK_PULSE ? window.CLOCK_PULSE(t) : 0);
  if (sc.tip) { const k = clamp((t - sc.start - .4) / .5) * clamp((sc.start + sc.dur - t) / .4); tipBox(ctx, sc.tip, k); }
  ctx.restore();
}

function renderShot(ctx, i, t) {
  const s = SHOTS[i];
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none';
  ctx.fillStyle = '#000'; ctx.fillRect(SX0, 0, SWD, H);
  ctx._full = WIDE && FULLFRAME.includes(sceneAt(t).id); ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.save(); s.draw(ctx, t - s.start, t); ctx.restore(); ctx._full = false;
}
function blit(src, dx, blur) {
  const n = blur > 2 ? 9 : 1;
  out.save(); out._raw(1, 0, 0, 1, 0, 0); const CW = canvas.width;
  for (let k = 0; k < n; k++) { const off = n > 1 ? (k / (n - 1) - .5) * blur : 0; out.globalAlpha = 1 / (k + 1); const x = (dx + off) * KW; out.drawImage(src, x, 0); if (x > 0) out.drawImage(src, x - CW, 0); if (x < 0) out.drawImage(src, x + CW, 0); }
  out.restore();
}
function renderFrame(f) {
  const t = Math.min(f / FPS, DUR - 1e-3);
  let i = SHOTS.findIndex(s => t >= s.start && t < s.end); if (i < 0) i = SHOTS.length - 1;
  const s = SHOTS[i];
  const WT = .2;
  out.setTransform(1, 0, 0, 1, 0, 0); out.fillStyle = '#000'; out.fillRect(SX0, 0, SWD, H);
  let dx = 0, blur = 0, fade = 0;
  if (s.tr === 'whip' && i < SHOTS.length - 1 && t > s.end - WT) { const p = easeIn((t - (s.end - WT)) / WT); dx = -p * 420; blur = p * 260; }
  const prev = SHOTS[i - 1];
  if (prev && prev.tr === 'whip' && t < s.start + WT) { const p = 1 - easeOut((t - s.start) / WT); dx = p * 420; blur = p * 260; }
  if (s.tr === 'fade' && t > s.end - .35) fade = (t - (s.end - .35)) / .35;
  if (prev && prev.tr === 'fade' && t < s.start + .35) fade = 1 - (t - s.start) / .35;
  renderShot(bctx, i, t);
  blit(buf, dx, blur);
  out.save(); out.setTransform(1, 0, 0, 1, 0, 0);
  // grade: cool desat + vignette + grain
  out.globalCompositeOperation = 'saturation'; out.globalAlpha = .12; out.fillStyle = '#808080'; out.fillRect(SX0, 0, SWD, H);
  out.globalCompositeOperation = 'source-over'; out.globalAlpha = 1;
  const g = out.createRadialGradient(540, 900, 450, 540, 960, 1250 + OXW); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(10,8,20,.4)'); out.fillStyle = g; out.fillRect(SX0, 0, SWD, H);
  out.globalCompositeOperation = 'overlay'; out.globalAlpha = .07; const pat = out.createPattern(grains[f % 4], 'repeat'); out.fillStyle = pat; out.translate((f * 37) % 256, (f * 91) % 256); out.fillRect(SX0 - 256, -256, SWD + 512, H + 512);
  out.restore();
  if (fade > 0) overlay(out, '#000', fade);
  out._full = true; drawHUD(out, t); drawCaption(out, t); out._full = false;
}
window.renderFrame = renderFrame; window.TOTAL_FRAMES = TOTAL_FRAMES; window.DUR = DUR;
window.grab = (q = .93) => canvas.toDataURL('image/jpeg', q);
