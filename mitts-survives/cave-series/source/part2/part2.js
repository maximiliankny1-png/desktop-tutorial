// Part 2: "The Camp". Loaded after the shared scene code in scene.html.
const capIndex = (sc, lt) => { let k = -1; sc.caps.forEach((c, i) => { if (lt >= c.start) k = i; }); return k; };
const capWith = (sc, word) => sc.caps.find(c => c.text.includes(word));
const NOCAP = { caps: [], dur: 6 };

function tunnelBg(pan) {
  let s = `<rect width="1080" height="1920" fill="#4A4038"/>`;
  s += `<g transform="translate(${-(pan % 1080)} 0)">${CAVE_TEX}<g transform="translate(1080 0)">${CAVE_TEX}</g></g>`;
  // low, jagged ceiling scrolling past
  let d = 'M-80 -10 ';
  for (let k = Math.floor((pan - 120) / 60); k * 60 - pan < 1160; k++) d += `L${k * 60 - pan} ${790 + 110 * hash(k)} `;
  s += `<path d="${d} L1160 -10 Z" fill="#2E2621" stroke="${K}" stroke-width="6" stroke-linejoin="round"/>`;
  s += `<path d="M0 1600 L1080 1600 V1920 H0Z" fill="#3B2F25"/><path d="M0 1600 H1080" stroke="#2A2019" stroke-width="6"/>`;
  for (let k = Math.floor(pan / 500) - 1; k * 500 - pan < 1200; k++) s += rockPoly(k * 500 - pan + 140, 1700 + 30 * hash(k + 5), 34 + 18 * hash(k + 9), 300 + k);
  // arrows Mitts has scratched into the wall, pointing back the way they came
  for (let k = 0; k < 12; k++) {
    const x = 700 * k + 520 - pan;
    if (x < 420 && x > -120) s += `<path d="M${x + 70} 1330 L${x} 1330 M${x} 1330 l26 -20 M${x} 1330 l26 20" stroke="#DCD3C4" stroke-width="7" stroke-linecap="round" fill="none" opacity=".9"/>`;
  }
  return s;
}

function lantern(x, y, s, glow = 0) {
  let g = `<path d="M-34 -6 h68 v-16 h-68z" fill="#3A3A40" stroke="${K}" stroke-width="5"/>`;
  g += `<rect x="-27" y="-96" width="54" height="76" rx="6" fill="${glow ? '#F6C76A' : '#6E5426'}" stroke="${K}" stroke-width="5"/>`;
  g += `<path d="M-9 -96 v76 M9 -96 v76" stroke="#2A2A30" stroke-width="4"/>`;
  g += `<path d="M-32 -96 L-18 -116 L18 -116 L32 -96Z" fill="#4A4A52" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`;
  g += `<path d="M-22 -116 Q0 -158 22 -116" stroke="${K}" stroke-width="6" fill="none"/>`;
  g += `<path d="M-14 -84 v40" stroke="#fff" stroke-width="4" opacity=".35" stroke-linecap="round"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${g}</g>`;
}
function tallies() {
  let s = '';
  const group = (x, y) => { let g = ''; for (let i = 0; i < 4; i++) g += `<path d="M${x + i * 13} ${y} l${hash(x + i) * 4} 62"/>`; return g + `<path d="M${x - 8} ${y + 50} L${x + 50} ${y + 8}"/>`; };
  for (let i = 0; i < 8; i++) s += group(600 + (i % 4) * 92, 1040 + Math.floor(i / 4) * 96);
  s += `<path d="M${600 + 4 * 92} 1136 l2 62"/>`;
  return `<g stroke="#DCD3C4" stroke-width="6" stroke-linecap="round" opacity=".88">${s}</g>`;
}
function campBg() {
  let s = `<rect width="1080" height="1920" fill="#4A4038"/>${CAVE_TEX}`;
  s += `<ellipse cx="40" cy="1360" rx="120" ry="270" fill="url(#tunnel)"/>`;
  for (const [x, l] of [[260, 120], [520, 170], [800, 110], [1000, 150]]) s += `<path d="M${x - 30} -10 L${x} ${l} L${x + 30} -10Z" fill="#3A3029" stroke="${K}" stroke-width="5"/>`;
  s += tallies();
  s += `<path d="M0 1595 Q540 1560 1080 1595 V1920 H0Z" fill="#3B2F25"/>` + rockBlobs(61, 22, 0, 1080, 1630, 1920, ['#2E241C', '#4A3C30'], 20, 55);
  // backpack against the wall
  s += `<path d="M960 1600 Q955 1500 1010 1495 Q1065 1500 1060 1600Z" fill="#6A5236" stroke="${K}" stroke-width="6"/><path d="M972 1550 h76 v30 h-76z" fill="#5A4430" stroke="${K}" stroke-width="4"/>`;
  // sleeping bag with the journal on it
  s += `<path d="M620 1622 Q615 1600 650 1598 L910 1604 Q935 1608 930 1640 Q925 1680 900 1682 L640 1680 Q615 1676 620 1622Z" fill="#4E6B3A" stroke="${K}" stroke-width="6"/>`;
  s += `<path d="M845 1604 Q850 1640 845 1680" stroke="${K}" stroke-width="4" fill="none"/><path d="M660 1630 q60 10 120 -4 M670 1655 q70 8 140 -2" stroke="#3E5A2C" stroke-width="5" fill="none"/>`;
  s += `<g transform="translate(710 1606) rotate(-8)"><rect x="-34" y="-12" width="68" height="22" rx="3" fill="#7A2E2A" stroke="${K}" stroke-width="4"/><path d="M-30 -2 h60" stroke="#EDE3CC" stroke-width="3"/></g>`;
  // empty cans
  for (const [x, y, r] of [[560, 1700, 0], [600, 1712, 0], [650, 1722, 90]]) s += `<g transform="translate(${x} ${y}) rotate(${r})"><rect x="-15" y="-38" width="30" height="40" rx="4" fill="#9AA0A6" stroke="${K}" stroke-width="4"/><rect x="-15" y="-28" width="30" height="16" fill="#C0392B"/></g>`;
  // lantern on a flat rock
  s += `<ellipse cx="470" cy="1612" rx="80" ry="30" fill="#6E625A" stroke="${K}" stroke-width="5"/>` + lantern(470, 1592, 1);
  return s;
}
function stranger(x, y, s, face = 1) {
  let g = `<path d="M0 -320 L2 -150 M2 -150 L-30 0 M2 -150 L30 0 M0 -300 L-36 -168 M0 -300 L34 -172" stroke="${K}" stroke-width="13" stroke-linecap="round" fill="none"/>`;
  g += `<circle cx="6" cy="-392" r="72" fill="#D9D5CC" stroke="${K}" stroke-width="7"/><circle cx="44" cy="-398" r="8" fill="${K}"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s * face} ${s})">${g}</g>`;
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    let s;
    if (cur.startsWith('You voted')) {
      const c = capWith(sc, 'You voted'), p = ease(clamp((lt - c.start) * 3)), st = 1 + .4 * (1 - p);
      s = `<rect width="1080" height="1920" fill="#000"/>`;
      s += `<text x="540" y="700" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="90" fill="#fff" opacity="${p}">YOU VOTED</text>`;
      s += `<g transform="translate(540 860) scale(${st}) rotate(${-6 * p}) translate(-540 -860)" opacity="${p}"><rect x="290" y="770" width="500" height="180" rx="30" fill="#5C6650" stroke="#fff" stroke-width="10"/><text x="540" y="890" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff">${TL.voted}</text></g>`;
      return s + caption(sc, lt, 1240);
    }
    s = k <= 0 ? SCENE.collapse(2.42, NOCAP) : SCENE.prints(3.6, NOCAP);
    s += `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/>`;
    s += `<text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
    return s + caption(sc, lt, 900);
  },
  title2(lt) {
    const pop = ease(clamp(lt * 3)), z = 1 + lt * .02;
    let s = `<g transform="translate(540 960) scale(${z}) translate(-540 -960)">` + tunnelBg(200) + `</g>`;
    s += darkness(1, [540, 1900], [540, 1300], 260);
    s += `<g transform="translate(540 820) scale(${.6 + .4 * pop}) translate(-540 -820)" opacity="${pop}">`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART 2</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="96" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">THE CAMP</text></g>`;
    return s;
  },
  tunnel(lt, sc) {
    const pan = lt * 240, ph = lt * 7.5;
    const M = { x: 430, y: 1640, s: .8, flash: true, walk: 1, phase: ph, t: lt, dusty: true, eyes: 'dot', mouth: 'flat' };
    let s = tunnelBg(pan) + dog({ x: 290, y: 1640, s: .78, walk: 1, phase: ph * 1.3, t: lt, dusty: true }) + mitts(M);
    s += darkness(1, lensPos(M), [1000, 1440 + Math.sin(lt * 1.7) * 70], 360);
    return s + partTag() + battery(.11, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 940);
  },
  stop(lt, sc) {
    const run = ease(clamp(lt / .8)), sniff = lt > .8 && lt < 1.6;
    const M = { x: 330, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: lt > 1.4 ? 'wide' : 'dot', mouth: 'flat' };
    let s = tunnelBg(240 * 6) + mitts(M);
    s += dog({ x: lerp(290, 640, run), y: 1640, s: .78, walk: 1 - run, phase: lt * 10, t: lt, dusty: true, headTilt: sniff ? 14 : -12, wagSpeed: 0.001 });
    s += darkness(1, lensPos(M), [lerp(800, 1040, ease(clamp((lt - 1.2) / 1.5))), 1450], 300);
    return s + partTag() + battery(.11, 1) + caption(sc, lt, 900);
  },
  camp(lt, sc) {
    const spot = c => !c ? [760, 1450] : /sleeping/.test(c.text) ? [770, 1640] : /cans/.test(c.text) ? [600, 1700] : /backpack/.test(c.text) ? [1005, 1560] : /wall|tally|Forty/.test(c.text) ? [790, 1120] : /living/.test(c.text) ? [560, 1560] : [760, 1450];
    const k = capIndex(sc, lt), c = sc.caps[k], prev = sc.caps[k - 1];
    const u = c ? ease(clamp((lt - c.start) / .45)) : 1, A = spot(prev), B = spot(c);
    const T = [lerp(A[0], B[0], u), lerp(A[1], B[1], u)];
    const last = sc.caps[sc.caps.length - 1], z = 1 + (last ? .18 * ease(clamp((lt - last.start) / 1.2)) : 0);
    const M = { x: 250, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
    let s = `<g transform="translate(790 1120) scale(${z}) translate(-790 -1120)">` + campBg() + dog({ x: 150, y: 1640, s: .78, t: lt, dusty: true, wagSpeed: .001, headTilt: -6 }) + mitts(M);
    s += darkness(1, lensPos(M), T, 280) + `</g>`;
    return s + partTag() + battery(.11, 1) + caption(sc, lt, 860);
  },
  journal(lt, sc) {
    const prog = (c, a = 0, b = 1) => !c ? 0 : clamp((lt - lerp(c.start, c.end, a)) / Math.max(.01, (c.end - c.start) * (b - a)));
    const cDay = capWith(sc, 'Day forty'), cDrink = capWith(sc, 'drink'), cFollow = capWith(sc, 'follow');
    const lines = [
      ['Day 41', prog(cDay), 880],
      ["Don't drink from the", prog(cDrink, 0, .6), 980],
      ['black pool.', prog(cDrink, .6, 1), 1060],
      ["Don't follow the", prog(cFollow), 1160],
    ];
    const lift = 1 - ease(clamp(lt * 2));
    let s = `<rect width="1080" height="1920" fill="#0B0907"/>`;
    s += `<g transform="translate(0 ${lift * 300}) rotate(-3 540 1030)">`;
    s += `<rect x="150" y="540" width="780" height="1000" rx="10" fill="#EDE3CC" stroke="${K}" stroke-width="7"/>`;
    for (let y = 640; y < 1520; y += 80) s += `<path d="M160 ${y} H920" stroke="#A9BCD3" stroke-width="2"/>`;
    s += `<path d="M250 550 V1530" stroke="#D88A8A" stroke-width="3"/><circle cx="820" cy="1380" r="60" fill="none" stroke="#B89A6A" stroke-width="6" opacity=".35"/>`;
    s += `<text x="270" y="625" font-family="DejaVu Serif, serif" font-style="italic" font-size="40" fill="#3A4A6A" opacity=".55">Day 39: water getting low.</text>`;
    s += `<text x="270" y="705" font-family="DejaVu Serif, serif" font-style="italic" font-size="40" fill="#3A4A6A" opacity=".55">Day 40: heard it again.</text>`;
    for (const [txt, p, y] of lines) {
      const n = Math.round(txt.length * p);
      if (n) s += `<text x="270" y="${y}" font-family="DejaVu Serif, serif" font-style="italic" font-weight="bold" font-size="${txt === 'Day 41' ? 60 : 54}" fill="#1E2A4A">${esc(txt.slice(0, n))}</text>`;
    }
    if (cFollow && lt > cFollow.end) s += `<path d="M700 1150 q30 40 10 90 q-20 50 30 110 q30 40 10 120" stroke="#1E2A4A" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="600" stroke-dashoffset="${600 * (1 - clamp((lt - cFollow.end) * 3))}"/>`;
    s += `</g>`;
    s += `<g transform="translate(150 1560)">${mitten(0, 0, -70, 1.7)}</g><g transform="translate(930 1560) scale(-1 1)">${mitten(0, 0, -70, 1.7)}</g>`;
    s += `<rect width="1080" height="1920" fill="url(#vig)"/>`;
    const sc2 = { caps: sc.caps.filter(c => !/Day forty|drink|follow the/.test(c.text)) };
    return s.replace('<rect width="1080" height="1920" fill="url(#vig)"/>', `<radialGradient id="vig" cx="50%" cy="52%" r="62%"><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".85"/></radialGradient><rect width="1080" height="1920" fill="url(#vig)"/>`) + partTag() + caption(sc2, lt, 450);
  },
  lantern(lt, sc) {
    const reach = ease(clamp(lt / 1.1));
    let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(41, 120, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621'], 30, 110)}`;
    s += `<ellipse cx="540" cy="1520" rx="300" ry="90" fill="#6E625A" stroke="${K}" stroke-width="7"/>` + lantern(540, 1470, 3);
    for (let i = 0; i < 4; i++) {
      const x = 470 + i * 45, ph = lt * 3 + i;
      s += `<path d="M${x} 1110 q${14 * Math.sin(ph)} -40 0 -80 q${-14 * Math.sin(ph)} -40 0 -80" stroke="#FFB45A" stroke-width="5" fill="none" opacity="${(.28 * clamp(lt - .9)).toFixed(2)}" filter="url(#blur20)"/>`;
      s += `<path d="M${x} 1110 q${14 * Math.sin(ph)} -40 0 -80 q${-14 * Math.sin(ph)} -40 0 -80" stroke="#FFD9A0" stroke-width="3" fill="none" opacity="${(.35 * clamp(lt - .9)).toFixed(2)}"/>`;
    }
    const hx = lerp(-260, 330, reach);
    s += thick(`M${hx - 420} 1480 Q${hx - 200} 1430 ${hx} 1330`, 60, JK, 14) + mitten(hx, 1330, -18, 2.4);
    s += `<radialGradient id="vg2" cx="50%" cy="62%" r="60%"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".88"/></radialGradient><rect width="1080" height="1920" fill="url(#vg2)"/>`;
    return s + partTag() + caption(sc, lt, 700);
  },
  behind(lt, sc) {
    const last = sc.caps[sc.caps.length - 1], R = last.end + .35;
    const turnCap = capWith(sc, 'isn\'t looking'), dogTurn = turnCap && lt > turnCap.start + .3;
    const turned = lt > R, u = ease(clamp((lt - R) / .35));
    const M = { x: 580, y: 1640, s: .8, flash: true, t: lt, dusty: true, face: turned ? -1 : 1, eyes: 'wide', mouth: turned ? 'o' : 'flat' };
    const T = turned ? [lerp(820, 110, u), lerp(1630, 1300, u)] : [820, 1630];
    const f = lt - R - 1.2, on = f < 0 ? 1 : f < .12 ? 0 : f < .26 ? 1 : f < .36 ? 0 : f < .44 ? 1 : 0;
    let s = campBg() + stranger(110, 1650, 1.05) + dog({ x: 400, y: 1640, s: .78, t: lt, dusty: true, face: dogTurn ? -1 : 1, growl: dogTurn });
    s += mitts(M) + darkness(on, lensPos(M), T, on ? 360 : 0);
    const pct = f > .44 ? .09 : .11, blink = f > .44 && Math.floor(lt * 4) % 2;
    return s + partTag() + (blink ? '' : battery(pct, 1)) + caption(sc, lt, 860);
  },
});

// clock for Part 2: the trapped timer picks up after a time skip
const _clockP1 = clockState;
clockState = function (t) {
  if ((TL.part || 1) === 1) return _clockP1(t);
  const S = {}; for (const x of TL.scenes) S[x.id] = x;
  const id = TL.scenes.find(x => t >= x.start && t < x.start + x.dur)?.id || 'end';
  if (['recap', 'title2', 'end'].includes(id)) return null;
  const e = 31 * 60 + (t - S.tunnel.start) * 20;
  return { label: 'TRAPPED', value: `${pad(e / 3600)}:${pad(e / 60 % 60)}:${pad(e % 60)}`, sec: e, red: true };
};
