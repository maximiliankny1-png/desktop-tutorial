// Cartoon restyle (Nov 2026, user's style reference): bigger rounded heads, big expressive eyes and mouths,
// thick bold outlines, flat vivid colours. Injected by render_cartoon.js after a part's scene.html has loaded;
// it only redraws the characters and post-processes each frame, so scenes, timing and content are unchanged.

function cEye(x, y, kind, s = 1) {
  // big cartoon eye: white, black outline, pupil with a highlight
  if (kind === 'shut') return `<path d="M${x - 22 * s} ${y} Q${x} ${y + 16 * s} ${x + 22 * s} ${y}" stroke="${K}" stroke-width="${7 * s}" fill="none" stroke-linecap="round"/>`;
  const rx = (kind === 'wide' ? 27 : 24) * s, ry = (kind === 'wide' ? 33 : 28) * s, pr = (kind === 'wide' ? 9 : 13) * s;
  let e = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#fff" stroke="${K}" stroke-width="${6 * s}"/>`;
  e += `<circle cx="${x + 6 * s}" cy="${y + 3 * s}" r="${pr}" fill="${K}"/><circle cx="${x + 9 * s}" cy="${y - 2 * s}" r="${4.5 * s}" fill="#fff"/>`;
  return e;
}

// ---------- Mitts: same outfit and pose, cartoon head ----------
mitts = function (o) {
  const s = o.s || 1, face = o.face || 1, walk = o.walk || 0, ph = o.phase || 0, t = o.t || 0;
  const sw = Math.sin(ph) * walk, bob = -Math.abs(Math.cos(ph)) * 10 * walk;
  const la = sw * 24, aa = sw * 22;
  let g = '';
  g += `<g transform="rotate(${-la} 440 662)">${thick('M440 662 L422 876', 26, JNd)}<path d="M398 878 Q398 860 426 862 L446 864 Q456 882 444 890 L404 890 Q396 890 398 878Z" fill="#2A2A30" stroke="${K}" stroke-width="6"/></g>`;
  g += `<g transform="rotate(${aa} 430 496)">${thick('M430 496 Q412 560 412 624', 22, JK2)}${mitten(412, 630, 96, .8)}</g>`;
  g += `<g transform="rotate(${la} 470 662)">${thick('M470 662 L488 876', 28, JN)}<path d="M468 882 Q466 858 498 860 L518 864 Q540 870 536 884 Q534 892 522 892 L476 892 Q466 892 468 882Z" fill="#2A2A30" stroke="${K}" stroke-width="6"/><path d="M476 888 h54" stroke="#6A6A72" stroke-width="3"/></g>`;
  g += `<path d="M402 478 Q452 462 500 478 Q518 490 516 560 L512 668 Q456 680 400 668 L392 560 Q390 492 402 478Z" fill="${JK}" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`;
  g += `<path d="M474 496 Q486 560 482 668" stroke="${JK2}" stroke-width="4" fill="none"/>`;
  g += `<path d="M480 588 Q510 584 514 598 L512 634 Q494 638 480 632Z" fill="${JK2}" stroke="${K}" stroke-width="4"/>`;
  g += `<rect x="398" y="654" width="116" height="18" rx="7" fill="${JK2}" stroke="${K}" stroke-width="5"/>`;
  g += `<path d="M394 500 Q376 462 416 452 Q442 450 448 470 Q428 480 408 506Z" fill="${JK2}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  g += `<path d="M498 484 q6 28 2 48" stroke="#E6E2D4" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  if (o.flash) {
    g += thick('M472 494 Q520 520 562 540', 24, JK);
    g += `<g transform="translate(566 540) rotate(18)"><rect x="-8" y="-13" width="58" height="26" rx="6" fill="#3A3A40" stroke="${K}" stroke-width="5"/><rect x="46" y="-18" width="16" height="36" rx="4" fill="#5A5A62" stroke="${K}" stroke-width="5"/></g>`;
    g += mitten(548, 534, 18, .85);
  } else {
    g += `<g transform="rotate(${-aa} 472 494)">${thick('M472 494 Q498 558 502 622', 24, JK)}${mitten(503, 628, 82, .85)}</g>`;
  }
  // head: drawn around (445,300) r=100 as before, then scaled up to a big round cartoon head
  const flut = Math.sin(t * 14) * (o.wind || 0) * 10;
  let h = `<circle cx="445" cy="300" r="100" fill="#FFFFFF" stroke="${K}" stroke-width="7"/>`;
  h += `<clipPath id="hc"><circle cx="445" cy="300" r="97"/></clipPath><g clip-path="url(#hc)">`;
  h += `<path d="M330 252 Q445 226 560 240 L560 276 Q445 262 330 288Z" fill="#E8333A"/><path d="M330 252 Q445 226 560 240 M330 288 Q445 262 560 276" stroke="${K}" stroke-width="5" fill="none"/>`;
  h += `<path d="M360 340 Q400 380 470 372" stroke="#E9E4DA" stroke-width="10" fill="none" opacity=".8"/></g>`;
  h += `<g transform="rotate(${flut} 352 268)"><path d="M352 264 Q318 272 296 304 Q316 304 330 294 Q320 324 302 342 Q340 326 358 286Z" fill="#E8333A" stroke="${K}" stroke-width="5" stroke-linejoin="round"/></g>`;
  h += `<circle cx="352" cy="268" r="13" fill="#C22E33" stroke="${K}" stroke-width="5"/>`;
  const e = o.eyes || 'dot';
  h += cEye(500, 306, e === 'worried' ? 'dot' : e);
  if (e === 'wide') h += `<path d="M474 258 Q500 246 528 254" stroke="${K}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (e === 'worried') h += `<path d="M476 262 L526 250" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`;
  const m = o.mouth || 'smile';
  if (m === 'smile') h += `<path d="M486 344 Q512 384 546 340 Z" fill="#8B2E3A" stroke="${K}" stroke-width="6" stroke-linejoin="round"/><path d="M500 362 Q514 374 532 360" fill="#F08A9A"/>`;
  if (m === 'flat') h += `<path d="M498 352 L540 348" stroke="${K}" stroke-width="7" stroke-linecap="round"/>`;
  if (m === 'o') h += `<ellipse cx="522" cy="354" rx="14" ry="19" fill="#8B2E3A" stroke="${K}" stroke-width="6"/>`;
  if (m === 'frown') h += `<path d="M496 362 Q520 340 544 358" stroke="${K}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  g += `<g transform="translate(458 318) scale(1.32) rotate(${o.tilt || 0}) translate(-445 -300)">${h}</g>`;
  const filt = o.sil ? ` filter="url(#sil)"` : '';
  return `<g${filt} transform="translate(${o.x} ${o.y + bob * s}) scale(${s * face} ${s}) translate(-465 -892)">${g}</g>`;
};

// ---------- Biscuit: same dog, bigger head and cartoon eye ----------
dog = function (o) {
  const s = o.s || 1, face = o.face || 1, walk = o.walk || 0, ph = o.phase || 0, t = o.t || 0;
  const a = Math.sin(ph) * 22 * walk, bob = -Math.abs(Math.cos(ph)) * 5 * walk;
  const tail = o.growl ? -20 : Math.sin(t * (o.wagSpeed || 14)) * 16;
  const BFc = '#D9944F', BDc = '#A8693A';
  let g = '';
  g += `<g transform="rotate(${tail} -58 -80)"><path d="M-58 -80 Q-92 -100 -84 -142" stroke="${K}" stroke-width="20" fill="none" stroke-linecap="round"/><path d="M-58 -80 Q-92 -100 -84 -142" stroke="${BFc}" stroke-width="10" fill="none" stroke-linecap="round"/></g>`;
  const leg = (lx, ang, col) => `<g transform="rotate(${ang} ${lx + 11} -62)"><rect x="${lx}" y="-66" width="22" height="66" rx="10" fill="${col}" stroke="${K}" stroke-width="6"/></g>`;
  g += leg(-50, -a, BDc) + leg(28, a, BDc);
  g += `<ellipse cx="0" cy="-82" rx="72" ry="40" fill="${BFc}" stroke="${K}" stroke-width="6"/>`;
  g += leg(-30, a, BFc) + leg(46, -a, BFc);
  g += `<path d="M44 -104 Q62 -84 84 -86" stroke="${K}" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M44 -104 Q62 -84 84 -86" stroke="#E8333A" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  g += `<circle cx="66" cy="-80" r="9" fill="#F7CC2E" stroke="${K}" stroke-width="4"/>`;
  const ht = o.headTilt || 0;
  let h = `<circle cx="84" cy="-124" r="44" fill="${BFc}" stroke="${K}" stroke-width="6"/>`;
  h += `<ellipse cx="120" cy="-110" rx="25" ry="19" fill="#F2D5A8" stroke="${K}" stroke-width="5"/>`;
  h += `<ellipse cx="140" cy="-118" rx="10" ry="8" fill="${K}"/>`;
  if (o.growl) {
    h += cEye(98, -138, 'wide', .55) + `<path d="M82 -160 L114 -148" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`;
    h += `<path d="M104 -98 Q122 -90 138 -100" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M112 -96 l4 9 l4 -8 M124 -95 l4 9 l4 -9" fill="#fff" stroke="${K}" stroke-width="2"/>`;
    h += `<g transform="rotate(-28 70 -158)"><path d="M70 -160 Q34 -166 32 -128 Q34 -104 52 -102 Q56 -132 70 -160Z" fill="${BDc}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/></g>`;
  } else {
    h += cEye(98, -138, 'dot', .55);
    h += `<path d="M104 -98 Q120 -84 136 -98" stroke="${K}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    if (o.tongue) h += `<path d="M114 -94 Q120 -72 130 -94" fill="#F08A9A" stroke="${K}" stroke-width="3"/>`;
    h += `<path d="M70 -160 Q34 -166 32 -128 Q34 -104 52 -102 Q56 -132 70 -160Z" fill="${BDc}" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  }
  g += `<g transform="rotate(${ht} 70 -110) translate(70 -104) scale(1.22) translate(-70 104)">${h}</g>`;
  const filt = o.sil ? ` filter="url(#sil)"` : '';
  return `<g${filt} transform="translate(${o.x} ${o.y + bob * s}) scale(${s * face} ${s})">${g}</g>`;
};

// ---------- Theo: same pale stick figure, bigger head, one big pale eye ----------
if (typeof strangerW === 'function') strangerW = function (x, y, s, o = {}) {
  const face = o.face || 1, ph = o.phase || 0, w = o.walk || 0, sw = Math.sin(ph) * 26 * w, bob = -Math.abs(Math.cos(ph)) * 8 * w;
  let g = `<g transform="rotate(${sw} 2 -150)"><path d="M2 -150 L-4 0" stroke="${K}" stroke-width="13" stroke-linecap="round"/></g><g transform="rotate(${-sw} 2 -150)"><path d="M2 -150 L4 0" stroke="${K}" stroke-width="13" stroke-linecap="round"/></g>`;
  g += `<path d="M0 -320 L2 -150 M0 -300 L-30 -170" stroke="${K}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
  if (o.carry) g += `<path d="M0 -300 L44 -200" stroke="${K}" stroke-width="13" stroke-linecap="round"/>` + `<g transform="translate(46 -60) scale(.75)">${lantern(0, 0, 1, 1).replace(/^<g[^>]*>/, '<g>')}</g>`;
  else if (o.reach) g += `<path d="M0 -300 L${60 * o.reach + 30} ${-200 + 120 * o.reach}" stroke="${K}" stroke-width="13" stroke-linecap="round"/>`;
  else g += `<path d="M0 -300 L34 -172" stroke="${K}" stroke-width="13" stroke-linecap="round"/>`;
  if (o.book) g += `<g transform="translate(-32 -176) rotate(-10)"><rect x="-26" y="-10" width="52" height="18" rx="3" fill="#7A2E2A" stroke="${K}" stroke-width="4"/></g>`;
  g += `<circle cx="6" cy="-412" r="94" fill="#E2DED4" stroke="${K}" stroke-width="7"/>`;
  const ex = 48 + (o.eye ? o.eye[0] : 0), ey = -424 + (o.eye ? o.eye[1] : 0);
  g += `<ellipse cx="48" cy="-424" rx="22" ry="26" fill="#fff" stroke="${K}" stroke-width="6"/><circle cx="${ex + 4}" cy="${ey + 2}" r="8" fill="${K}"/>`;
  if (o.smile) g += `<path d="M22 -370 Q44 -350 70 -374" stroke="${K}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
  if (o.mouth) g += `<ellipse cx="50" cy="-366" rx="12" ry="${6 + 6 * Math.abs(Math.sin(o.t * 22))}" fill="#8B2E3A" stroke="${K}" stroke-width="5"/>`;
  else if (!o.smile) g += `<path d="M34 -364 L64 -366" stroke="${K}" stroke-width="6" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y + bob * s}) scale(${s * face} ${s})">${g}</g>`;
};

// ---------- every frame: bold outlines, flatter textures, vivid flat colour ----------
const _frameOrig = frame;
frame = function (t) {
  _frameOrig(t);
  const svg = document.getElementById('s');
  svg.querySelectorAll('[stroke="#141414"]').forEach(e => {
    const w = parseFloat(e.getAttribute('stroke-width') || '1');
    e.setAttribute('stroke-width', (w * 1.45 + 1.5).toFixed(1));
    e.setAttribute('stroke-linejoin', 'round');
    if (!e.getAttribute('stroke-linecap')) e.setAttribute('stroke-linecap', 'round');
  });
  // rock texture blobs (no outline, semi-transparent) get much flatter
  svg.querySelectorAll('ellipse[opacity]:not([stroke])').forEach(e => {
    const o = parseFloat(e.getAttribute('opacity'));
    if (o > .3 && o <= .8) e.setAttribute('opacity', (o * .4).toFixed(2));
  });
  svg.style.filter = 'saturate(1.45) brightness(1.07) contrast(1.04)';
};
