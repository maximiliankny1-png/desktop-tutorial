// Part 3: "The Stranger" (HIDE path). Loaded after scene.html's shared code and part2.js.
const cap3 = (sc, word) => sc.caps.find(c => c.text.includes(word));
const after = (sc, word, lt, d = 0) => { const c = cap3(sc, word); return c ? lt >= c.start + d : false; };
const sinceCap = (sc, word, lt, d = 0) => { const c = cap3(sc, word); return c ? lt - c.start - d : -1; };
const LANT = [470, 1500];

// camp without the journal (once the stranger has taken it)
const campNoJournal = () => campBg().replace(/<g transform="translate\(710 1606\) rotate\(-8\)">.*?<\/g>/, '');
function journalProp(x, y, r = 0, s = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})"><rect x="-34" y="-12" width="68" height="22" rx="3" fill="#7A2E2A" stroke="${K}" stroke-width="4"/><path d="M-30 -2 h60" stroke="#EDE3CC" stroke-width="3"/></g>`;
}
function canteen(x, y, s = 1, rot = 0) {
  let g = `<path d="M-40 -60 Q-60 -150 0 -150 Q60 -150 40 -60" stroke="#3A3026" stroke-width="10" fill="none"/>`;
  g += `<circle cx="0" cy="0" r="62" fill="#4E5A48" stroke="${K}" stroke-width="7"/>`;
  g += `<circle cx="0" cy="0" r="44" fill="none" stroke="#3E4838" stroke-width="5"/>`;
  g += `<rect x="-16" y="-84" width="32" height="26" rx="5" fill="#2E2A26" stroke="${K}" stroke-width="5"/>`;
  // black stains and drips
  g += `<path d="M-50 -30 Q-20 -46 10 -30 Q30 -20 52 -26 L58 10 Q30 30 0 24 Q-30 18 -58 26Z" fill="#0B0B0C" opacity=".88"/>`;
  g += `<path d="M-14 -58 q4 20 0 40 M8 -58 q-3 14 2 30" stroke="#0B0B0C" stroke-width="9" stroke-linecap="round" fill="none"/>`;
  g += `<path d="M-30 50 q2 26 -2 40 M20 56 q2 18 0 28" stroke="#0B0B0C" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  g += `<path d="M-30 -20 q10 -12 24 -14" stroke="#fff" stroke-width="5" opacity=".25" fill="none" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${g}</g>`;
}
// the stranger with poses: k = kneel 0..1, r = reach toward the ground 0..1, sniff = head tilt up 0..1
function stranger3(x, y, s, o = {}) {
  const k = o.k || 0, r = o.r || 0, face = o.face || 1, walk = o.walk || 0, ph = o.phase || 0;
  const dy = 80 * k, sw = Math.sin(ph) * walk * 26;
  const hip = [2, -150 + dy], neck = [0, -320 + dy], sh = [0, -300 + dy];
  const L = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
  const bk = L([-30 + sw, 0], [-14, 0], k), bf = L([-30 + sw, 0], [-84, 0], k);
  const fk = L([30 - sw, 0], [52, -66], k), ff = L([30 - sw, 0], [58, 0], k);
  const hand = L([34, -172 + dy], [118, -30], r);
  let g = `<path d="M${neck[0]} ${neck[1]} L${hip[0]} ${hip[1]}` +
    ` M${hip[0]} ${hip[1]} L${bk[0]} ${bk[1]} L${bf[0]} ${bf[1]}` +
    ` M${hip[0]} ${hip[1]} L${fk[0]} ${fk[1]} L${ff[0]} ${ff[1]}` +
    ` M${sh[0]} ${sh[1]} L${-36} ${-168 + dy}` +
    ` M${sh[0]} ${sh[1]} L${hand[0]} ${hand[1]}" stroke="${K}" stroke-width="13" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  if (o.journal) g += journalProp(hand[0] + 6, hand[1] - 4, -20, 1);
  if (o.match) g += `<path d="M${hand[0]} ${hand[1]} l18 -22" stroke="#C9A06A" stroke-width="5" stroke-linecap="round"/><circle cx="${hand[0] + 20}" cy="${hand[1] - 26}" r="9" fill="#FFE08A"/><circle cx="${hand[0] + 20}" cy="${hand[1] - 30}" r="5" fill="#fff"/>`;
  const tilt = -22 * (o.sniff || 0);
  g += `<g transform="rotate(${tilt} 0 ${-330 + dy})"><circle cx="6" cy="${-392 + dy}" r="72" fill="#D9D5CC" stroke="${K}" stroke-width="7"/><circle cx="44" cy="${-398 + dy}" r="8" fill="${K}"/>`;
  if (o.sniff) g += `<path d="M78 ${-386 + dy} q12 -4 18 4" stroke="${K}" stroke-width="4" fill="none"/>`;
  g += `</g>`;
  const bob = -Math.abs(Math.cos(ph)) * 6 * walk;
  return `<g transform="translate(${x} ${y + bob * s}) scale(${s * face} ${s})"${o.op != null ? ` opacity="${o.op}"` : ''}>${g}</g>`;
}
// foreground rock Mitts and Biscuit hide behind (bottom left)
const HIDE_ROCK = `<path d="M-40 1940 L-40 1560 Q10 1500 110 1528 Q190 1512 270 1536 Q360 1522 420 1572 Q470 1640 462 1940Z" fill="#2A221C" stroke="${K}" stroke-width="7" stroke-linejoin="round"/><path d="M60 1600 q60 -14 120 0 M240 1620 q50 -10 110 8" stroke="#3A3029" stroke-width="6" fill="none"/>`;
function hidden(lt, o = {}) {
  return dog({ x: 345, y: 1655, s: .74, t: lt, dusty: true, headTilt: o.dogTilt ?? -4, growl: o.growl, wagSpeed: .001 }) +
    mitts({ x: 205, y: 1900, s: .8, t: lt, dusty: true, eyes: o.eyes || 'wide', mouth: o.mouth || 'flat', tilt: o.tilt || 0 }) + HIDE_ROCK;
}
// ambient darkness: amb = how much of the scene stays visible (0..1); holes = svg mask shapes (black = lit)
function dim(amb, holes = '') {
  const v = Math.round(255 * (1 - amb)).toString(16).padStart(2, '0');
  return darkness(0, [0, 0], [0, 0], 0, `<rect width="1080" height="1920" fill="#${v}${v}${v}"/>` + holes);
}
const lanternHole = (r, op = 1) => `<circle cx="${LANT[0]}" cy="${LANT[1]}" r="${r}" fill="url(#glowm)" opacity="${op}"/>`;
const warm = op => `<radialGradient id="wg" gradientUnits="userSpaceOnUse" cx="${LANT[0]}" cy="${LANT[1]}" r="700"><stop offset="0" stop-color="#FFB050" stop-opacity="${(.28 * op).toFixed(3)}"/><stop offset="1" stop-color="#FFB050" stop-opacity="0"/></radialGradient><rect width="1080" height="1920" fill="url(#wg)"/>`;
const flick = lt => .94 + .06 * Math.sin(lt * 23) * Math.sin(lt * 7.3);

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    let s;
    if (cur.startsWith('You voted')) {
      const c = cap3(sc, 'You voted'), p = ease(clamp((lt - c.start) * 3)), st = 1 + .4 * (1 - p);
      s = `<rect width="1080" height="1920" fill="#000"/>`;
      s += `<text x="540" y="700" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="90" fill="#fff" opacity="${p}">YOU VOTED</text>`;
      s += `<g transform="translate(540 860) scale(${st}) rotate(${-6 * p}) translate(-540 -860)" opacity="${p}"><rect x="290" y="770" width="500" height="180" rx="30" fill="#5C6650" stroke="#fff" stroke-width="10"/><text x="540" y="890" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff">${TL.voted}</text></g>`;
      return s + caption(sc, lt, 1240);
    }
    const pale = after(sc, 'pale figure', lt);
    if (!pale) s = SCENE.camp(9, { caps: [{ text: 'Forty', start: 0, end: 1 }], dur: 9 }).replace(/<g opacity="1" transform="translate\(800 620\)">.*$/, '');
    else s = SCENE.behind(1.7 + sinceCap(sc, 'pale figure', lt) * .15, { caps: [{ text: "isn't looking", start: 0, end: .5 }], dur: 6 });
    s = s.replace(/<g><rect x="433" y="160".*?<\/g>/, '');
    s += `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/>`;
    s += `<text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
    return s + caption(sc, lt, 900);
  },
  title3(lt) {
    const pop = ease(clamp(lt * 3)), z = 1 + lt * .02;
    let s = `<g transform="translate(540 960) scale(${z}) translate(-540 -960)">` + campBg() + stranger3(110, 1650, 1.05) + `</g>`;
    s += dim(.12, `<circle cx="110" cy="1300" r="260" fill="url(#glowm)" opacity=".5"/>`);
    s += `<g transform="translate(540 820) scale(${.6 + .4 * pop}) translate(-540 -820)" opacity="${pop}">`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART 3</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">THE STRANGER</text></g>`;
    return s;
  },
  hide(lt, sc) {
    const off = .7, crouch = cap3(sc, 'scoops')?.start ?? 1.5;
    let s;
    if (lt < crouch) {
      const M = { x: 580, y: 1640, s: .8, flash: true, t: lt, dusty: true, face: -1, eyes: 'wide', mouth: 'o' };
      s = campBg() + stranger3(110, 1650, 1.05) + dog({ x: 400, y: 1640, s: .78, t: lt, dusty: true, face: -1, growl: true }) + mitts(M);
      s += lt < off ? darkness(1, lensPos(M), [110, 1300], 360) : dim(.06);
    } else {
      const z = 1 + .05 * clamp((lt - crouch) / 4);
      s = `<g transform="translate(300 1500) scale(${z}) translate(-300 -1500)">` + campBg() + hidden(lt, { eyes: after(sc, 'Okay', lt) ? 'worried' : 'wide' }) + `</g>`;
      s += dim(.2);
    }
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 900);
  },
  enter(lt, sc) {
    const mc = cap3(sc, 'match'), lc = cap3(sc, 'lantern');
    const walkEnd = mc ? mc.start : 3, u = clamp(lt / walkEnd);
    const sx = lerp(40, 400, u), walking = lt < walkEnd;
    const lit = lc ? ease(clamp((lt - lc.start - .3) / 1.2)) : 0;
    const matchOn = mc && lt > mc.start + .15;
    let s = campBg();
    if (lit > 0) s += lantern(LANT[0], 1592, 1, 1);
    s += stranger3(sx, 1650, .95, { walk: walking ? 1 : 0, phase: lt * 5, match: matchOn && lit < .9, r: matchOn ? .25 : 0, op: lerp(.85, 1, lit) });
    s += hidden(lt);
    const hand = [sx + .95 * lerp(34, 118, .25) + 20 * .95, 1650 + .95 * lerp(-172, -30, .25) - 28];
    let holes = '';
    if (matchOn) holes += `<circle cx="${hand[0]}" cy="${hand[1]}" r="${(150 + 30 * Math.sin(lt * 31)) * (1 - lit * .5)}" fill="url(#glowm)"/>`;
    if (lit > 0) holes += lanternHole(80 + 560 * lit * flick(lt));
    s += dim(walking ? .14 : .1, holes) + (lit > 0 ? warm(lit) : '');
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 860);
  },
  grab(lt, sc) {
    const kc = cap3(sc, 'kneels'), jc = cap3(sc, 'journal'), fc = cap3(sc, 'freezes');
    const walkU = kc ? clamp((lt - (kc.start - .9)) / 1.1) : 0;
    const sx = lerp(400, 640, ease(walkU)), walking = walkU > 0 && walkU < 1;
    const kneel = kc ? ease(clamp((lt - kc.start - .2) / .6)) : 0;
    const reach = jc ? ease(clamp((lt - jc.start) / .5)) : 0;
    const took = jc && lt > jc.start + .55;
    const rise = took ? ease(clamp((lt - jc.start - .7) / .6)) : 0;
    const sniff = fc && lt > fc.start + .3 ? 1 : 0;
    const z = 1 + .14 * ease(clamp((lt - (fc ? fc.start : 9)) / 1.5));
    let s = `<g transform="translate(${sx} 1350) scale(${z}) translate(${-sx} -1350)">`;
    s += (took ? campNoJournal() : campBg()) + lantern(LANT[0], 1592, 1, 1);
    s += stranger3(sx, 1650, .95, { walk: walking ? 1 : 0, phase: lt * 5, k: kneel * (1 - rise), r: reach * (1 - rise * .6), journal: took, sniff });
    s += hidden(lt) + dim(.1, lanternHole(640 * flick(lt))) + warm(1) + `</g>`;
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 860);
  },
  growl(lt, sc) {
    const cc = cap3(sc, 'clamps'), clamp_ = cc ? ease(clamp((lt - cc.start - .1) / .35)) : 0;
    const shake = clamp_ > 0 ? 0 : 3 * Math.sin(lt * 40);
    let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(41, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
    s += mitts({ x: 330, y: 2380, s: 1.55, t: lt, dusty: true, eyes: clamp_ > 0 ? 'worried' : 'wide', mouth: 'flat' });
    s += `<g transform="translate(${shake} 0)">` + dog({ x: 640, y: 1800, s: 1.4, t: lt, dusty: true, growl: true, headTilt: -6 }) + `</g>`;
    if (clamp_ > 0) {
      const tx = 640 + 1.4 * 140, ty = 1800 - 1.4 * 92;
      const fx = lerp(860, tx - 20, clamp_), fy = lerp(1960, ty + 8, clamp_);
      s += thick(`M${fx - 140} 2000 Q${fx - 60} ${fy + 120} ${fx} ${fy}`, 48, JK, 12) + mitten(fx, fy, -35, 1.9);
    }
    s += `<path d="M-40 1940 L-40 1820 Q200 1770 420 1800 Q700 1790 900 1815 Q1060 1830 1120 1800 L1120 1940Z" fill="#221C18" stroke="${K}" stroke-width="7"/>`;
    s += warm(1) + `<radialGradient id="vg3" cx="65%" cy="40%" r="75%"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient><rect width="1080" height="1920" fill="url(#vg3)"/>`;
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 1000);
  },
  leave(lt, sc) {
    const lc = cap3(sc, 'the lantern,'), bo = lc ? lc.start + .5 : 3;
    const out = clamp((lt - bo) / .25), walkU = clamp((lt - bo - .4) / 2.6);
    const lean = lc ? ease(clamp((lt - lc.start + .4) / .5)) * (1 - out) : 0;
    const sx = lerp(560, 40, ease(walkU));
    let s = campNoJournal() + lantern(LANT[0], 1592, 1, out < 1 ? 1 : 0);
    s += stranger3(sx, 1650, .95, { face: lt > bo ? -1 : 1, walk: walkU > 0 && walkU < 1 ? 1 : 0, phase: lt * 5, k: .25 * lean, journal: false, op: lerp(1, .25, walkU) });
    s += hidden(lt, { eyes: 'wide' });
    const holes = out < 1 ? lanternHole(640 * flick(lt) * (1 - out)) : '';
    s += dim(.1 + (1 - out) * 0, holes) + (out < 1 ? warm(1 - out) : '');
    if (out > 0 && out < 1) s += `<circle cx="${LANT[0]}" cy="1440" r="40" fill="#999" opacity="${(.25 * (1 - out)).toFixed(2)}" filter="url(#blur20)"/>`;
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 860);
  },
  canteen(lt, sc) {
    const on = cap3(sc, 'clicks'), lightOn = on && lt > on.end - .3;
    const dc = cap3(sc, 'dropped'), cc = cap3(sc, 'A canteen');
    const close = cc && lt > cc.start - .1;
    if (close) {
      const u = lt - cc.start, z = 1 + .03 * u;
      let s = `<g transform="translate(540 1200) scale(${z}) translate(-540 -1200)"><rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(41, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
      s += `<ellipse cx="540" cy="1560" rx="340" ry="90" fill="#3B2F25" stroke="${K}" stroke-width="6"/>`;
      s += `<ellipse cx="560" cy="1585" rx="150" ry="30" fill="#060606" opacity=".85"/>`;
      s += canteen(540, 1450, 2.4, -8);
      const d = (u * 1.3) % 1;
      s += `<path d="M470 ${1650 + d * 40} q-6 14 0 24 q6 -10 0 -24" fill="#0B0B0C" opacity="${(1 - d).toFixed(2)}"/>`;
      s += `<radialGradient id="vg4" cx="50%" cy="68%" r="58%"><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".9"/></radialGradient><rect width="1080" height="1920" fill="url(#vg4)"/></g>`;
      return s + partTag() + battery(.09, 1) + tipBox(sc.tip, lt - cc.start) + caption(sc, lt, 1000);
    }
    if (!lightOn) return campNoJournal() + canteen(570, 1712, .55, 80) + hidden(lt, { eyes: 'shut' }) + dim(.08) + partTag() + battery(.09, 1) + caption(sc, lt, 860);
    const M = { x: 300, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
    const T = dc && lt > dc.start + .4 ? [lerp(780, 575, ease(clamp((lt - dc.start - .4) / .6))), lerp(1640, 1710, ease(clamp((lt - dc.start - .4) / .6)))] : [770, 1640];
    let s = campNoJournal() + canteen(570, 1712, .55, 80) + dog({ x: 160, y: 1640, s: .78, t: lt, dusty: true, wagSpeed: 2 }) + mitts(M);
    s += darkness(1, lensPos(M), T, 300);
    return s + partTag() + battery(.09, 1) + caption(sc, lt, 860);
  },
  scrape(lt, sc) {
    const last = sc.caps[sc.caps.length - 1], R = last.end + .35;
    const sc1 = sc.caps[0] ? sc.caps[0].start + .3 : .5;
    const turned = lt > sc1 + .4, u = ease(clamp((lt - sc1 - .4) / .5));
    const M = { x: 560, y: 1640, s: .8, flash: true, t: lt, dusty: true, face: turned ? -1 : 1, eyes: 'wide', mouth: turned ? 'o' : 'flat' };
    const hc = cap3(sc, 'Heavy'), nf = cap3(sc, 'not footsteps');
    let T = turned ? [lerp(820, 140, u), lerp(1640, 1380, u)] : [820, 1640];
    if (nf && lt > nf.start) T = [lerp(140, 230, ease(clamp((lt - nf.start) / .8))), lerp(1380, 1700, ease(clamp((lt - nf.start) / .8)))];
    const f = lt - R, flickOn = f < 0 ? (hc && lt > hc.start && lt < hc.start + .25 ? (Math.floor(lt * 30) % 2) : 1) : f < .1 ? 0 : f < .22 ? 1 : f < .3 ? 0 : f < .38 ? .6 : 0;
    // fresh gouges on the wall by the tunnel and drag marks on the floor, appearing as the beam finds them
    const g1 = clamp(sinceCap(sc, 'scrapes', lt, .8) / .8), g2 = clamp(sinceCap(sc, 'not footsteps', lt) / .8);
    let marks = '';
    for (let i = 0; i < 4; i++) marks += `<path d="M${130 + i * 26} ${1250 + i * 8} l${70} ${150}" stroke="#E8E0D0" stroke-width="7" stroke-linecap="round" stroke-dasharray="170" stroke-dashoffset="${170 * (1 - g1)}" opacity=".85"/>`;
    for (let i = 0; i < 3; i++) marks += `<path d="M${60} ${1660 + i * 28} Q${200} ${1650 + i * 30} ${330} ${1690 + i * 26}" stroke="#14100C" stroke-width="10" stroke-linecap="round" fill="none" stroke-dasharray="300" stroke-dashoffset="${300 * (1 - g2)}" opacity=".8"/>`;
    const growl = lt > sc1 + .2;
    let s = `<g transform="translate(300 1450) scale(${1 + .1 * ease(clamp(lt / sc.dur))}) translate(-300 -1450)">`;
    s += campNoJournal() + marks + dog({ x: 400, y: 1640, s: .78, t: lt, dusty: true, face: growl ? -1 : 1, growl }) + mitts(M);
    s += darkness(flickOn, lensPos(M), T, flickOn ? 360 : 0) + `</g>`;
    const pct = f > .38 ? .08 : .09, blink = f > .38 && Math.floor(lt * 4) % 2;
    return s + partTag() + (blink ? '' : battery(pct, 1)) + caption(sc, lt, 860);
  },
});

// clock for Part 3: the TRAPPED timer continues from where Part 2 ended (00:46:49), at 10x
const _clockP2 = clockState;
clockState = function (t) {
  if ((TL.part || 1) !== 3) return _clockP2(t);
  const S = {}; for (const x of TL.scenes) S[x.id] = x;
  const id = TL.scenes.find(x => t >= x.start && t < x.start + x.dur)?.id || 'end';
  if (['recap', 'title3', 'end'].includes(id)) return null;
  const e = (TL.clock0 || 2809) + (t - S.hide.start) * 10;
  return { label: 'TRAPPED', value: `${pad(e / 3600)}:${pad(e / 60 % 60)}:${pad(e % 60)}`, sec: e, red: true };
};
