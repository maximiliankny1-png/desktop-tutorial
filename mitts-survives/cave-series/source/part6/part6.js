// Part 6: "Lights Out". Loaded after part2.js .. part5.js.
const dimA = a => `<rect width="1080" height="1920" fill="#030202" opacity="${a}"/>`;
const vig = (id, a = .9) => `<radialGradient id="${id}" cx="50%" cy="55%" r="62%"><stop offset=".4" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a}"/></radialGradient><rect width="1080" height="1920" fill="url(#${id})"/>`;

// captions: lines spoken by the voice in the dark are pale, italic and in quotes
const _caption = caption;
caption = function (sc, lt, y = 880) {
  let cur = null;
  for (let i = 0; i < sc.caps.length; i++) { const c = sc.caps[i], nx = sc.caps[i + 1]; if (lt >= c.start && lt < (nx ? nx.start : c.end + .45)) cur = c; }
  if (!cur || !cur.who) return _caption(sc, lt, y);
  const pop = 1 + .12 * Math.exp(-(lt - cur.start) * 18), lines = wrapLines(`“${cur.text}”`);
  let s = `<g transform="translate(540 ${y}) scale(${pop.toFixed(3)})">`;
  lines.forEach((ln, i) => {
    const yy = (i - (lines.length - 1) / 2) * 82;
    s += `<text x="0" y="${yy}" text-anchor="middle" dominant-baseline="middle" font-family="DejaVu Serif, serif" font-style="italic" font-weight="bold" font-size="74" fill="#CFE0EA" stroke="#000" stroke-width="14" stroke-linejoin="round" paint-order="stroke">${esc(ln)}</text>`;
  });
  return s + '</g>';
};

// the slit, mirrored: Mitts comes out of it heading right
const mirrorWall = () => `<g transform="translate(1080 0) scale(-1 1)">${wallBack(300)}</g>`;
const mirrorFront = () => `<g transform="translate(1080 0) scale(-1 1)">${wallFront()}</g>`;
function ledge() {
  let s = `<rect width="1080" height="1920" fill="#4A4038"/>${rockBlobs(91, 150, -50, 1130, -50, 1970, ['#3E352E', '#574C42', '#463C34', '#2F2722'], 30, 110)}`;
  s += `<path d="M-20 1640 L690 1640 Q710 1660 700 1720 L680 1980 L-20 1980Z" fill="#3B2F25" stroke="${K}" stroke-width="8" stroke-linejoin="round"/>`;
  s += `<path d="M700 1640 L1100 1640 L1100 1980 L680 1980Z" fill="url(#pit)"/>`;
  s += `<path d="M560 1642 L692 1642" stroke="#8A7A6A" stroke-width="5" stroke-linecap="round"/>`;
  s += `<linearGradient id="pit" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0807"/><stop offset="1" stop-color="#000"/></linearGradient>`;
  return s;
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const cF = capWith(sc, 'flashlight');
    let s = cF && lt > cF.start
      ? hush(() => SCENE.roll(1.2 + (lt - cF.start) * .9, { caps: [{ text: 'slips', start: 0, end: .5 }, { text: 'rolls', start: .5, end: 1 }] }))
      : hush(() => SCENE.stuck(lt, { caps: [] }));
    s += `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/>`;
    s += `<text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
    return s + caption(sc, lt, 900);
  },
  title6(lt) {
    const on = [1, 0, 1, 1, 0, 0, 1, 0, 0, 0, 0, 0][Math.floor(lt * 6) % 12];
    let s = `<rect width="1080" height="1920" fill="#000"/>`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART 6</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="96" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke" opacity="${on ? 1 : .15}">LIGHTS OUT</text>`;
    return s;
  },
  free(lt, sc) {
    const cG = capWith(sc, 'grabs'), cT = capWith(sc, 'Three'), c2 = capWith(sc, 'Two.'), c1 = capWith(sc, 'One.');
    const standing = lt > cG.start;
    const pct = lt > c1.start ? .01 : lt > c2.start ? .02 : lt > cT.start ? .03 : .06;
    const dimmer = lt > c1.start ? .35 * (Math.floor(lt * 9) % 2) : lt > c2.start ? .6 : 1;
    let s = mirrorWall(), O, T;
    if (!standing) {
      const px = lerp(-420, 140, ease(clamp(lt / 2.8)));
      s += prone(px, { t: lt, eyes: 'wide', mouth: 'flat' }) + mirrorFront() + torch(820, SLIT.floor - 20, 150);
      s += dog({ x: 980, y: 1640, s: .78, t: lt, dusty: true, face: -1, wagSpeed: 12 });
      O = [800, SLIT.floor - 30]; T = [500, SLIT.floor - 80];
      s += darkA(.85, 1, O, T, 200);
    } else {
      const M = { x: 600, y: 1640, s: .8, flash: true, t: lt, dusty: true, eyes: lt > cT.start ? 'worried' : 'dot', mouth: 'flat' };
      s += mirrorFront() + dog({ x: 860, y: 1640, s: .78, t: lt, dusty: true, face: -1 }) + mitts(M);
      s += darkA(.9, dimmer, lensPos(M), [1000, 1500], dimmer ? 300 * dimmer : 0);
    }
    const blink = pct <= .03 && Math.floor(lt * 4) % 2;
    return s + partTag() + (blink ? '' : battery(pct, 1)) + caption(sc, lt, 860);
  },
  out(lt, sc) {
    let s = `<rect width="1080" height="1920" fill="#000"/>`;
    if (lt < .5) s += hush(() => SCENE.free(7, { caps: [{ text: 'grabs', start: 0, end: 1 }, { text: 'Three', start: 1, end: 2 }, { text: 'Two.', start: 2, end: 3 }, { text: 'One.', start: 3, end: 4 }] }));
    const blink = Math.floor(lt * 2.5) % 2;
    return s + partTag() + (blink ? '' : battery(0, 1)) + caption(sc, lt, 960);
  },
  touch(lt, sc) {
    // barely visible: a mitten sliding along the rock
    let s = `<rect width="1080" height="1920" fill="#2A2420"/>${rockBlobs(51, 140, -50, 1130, -50, 1970, ['#221C18', '#3A312A', '#2E2621', '#4A4038'], 30, 120)}`;
    const mx = 300 + lt * 40;
    s += thick(`M-60 1700 Q${mx - 200} 1500 ${mx} 1300`, 80, JK, 14) + mitten(mx, 1300, -50, 2.6);
    s += dimA(.6) + vig('vg6', .95);
    for (let i = 0; i < 3; i++) { const p = (lt * .6 + i / 3) % 1; s += `<ellipse cx="${820 + 30 * p}" cy="${1600 - 40 * p}" rx="${30 + 40 * p}" ry="${12 + 16 * p}" fill="#CFE0EA" opacity="${.12 * (1 - p)}"/>`; }
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 1000);
  },
  move(lt, sc) {
    const cJ = capWith(sc, 'jingles'), jing = cJ && lt > cJ.start;
    const pan = lt * 120, ph = lt * 3.3;
    const M = { x: 360, y: 1640, s: .8, walk: 1, phase: ph, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
    let s = tunnelBg(pan) + dog({ x: 820, y: 1640, s: .78, walk: 1, phase: ph * 1.3, t: lt, dusty: true }) + mitts(M) + dimA(.8) + vig('vg7', .9);
    if (jing) for (let i = 0; i < 3; i++) { const p = ((lt - cJ.start) * 1.8 + i / 3) % 1; s += `<circle cx="${820 + 66 * .78}" cy="${1640 - 80 * .78}" r="${10 + 90 * p}" fill="none" stroke="#F2C62E" stroke-width="5" opacity="${(1 - p) * .9}"/>`; }
    if (jing) s += `<circle cx="${820 + 66 * .78}" cy="${1640 - 80 * .78}" r="7" fill="#F2C62E"/>`;
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  stop(lt, sc) {
    const M = { x: 400, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'flat' };
    let s = tunnelBg(700) + dog({ x: 760, y: 1640, s: .78, t: lt, dusty: true, headTilt: -12, wagSpeed: .001 }) + mitts(M) + dimA(.82) + vig('vg8', .9);
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  voice(lt, sc) {
    const cF = capWith(sc, 'Mitts freezes'), reveal = cF && lt > cF.start;
    let s;
    if (!reveal) {
      s = `<rect width="1080" height="1920" fill="#000"/>`;
    } else {
      const u = ease(clamp((lt - cF.start) / 1.2)), z = 1 + .5 * u;
      const M = { x: 648, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o' };
      s = `<g transform="translate(700 1640) scale(${z}) translate(-700 -1640)">` + ledge() + dog({ x: 380, y: 1640, s: .78, t: lt, dusty: true, face: 1, headTilt: -14, wagSpeed: .001 }) + mitts(M);
      for (let i = 0; i < 4; i++) { const p = clamp((lt - cF.start - .3 - i * .4) / 1.4); if (p > 0 && p < 1) s += `<circle cx="${712 + 12 * i}" cy="${1650 + 600 * p * p}" r="${6 + 2 * (i % 2)}" fill="#6E625A" stroke="${K}" stroke-width="2"/>`; }
      s += `</g>` + dimA(.62) + vig('vg9', .92);
    }
    return s + partTag() + battery(0, 1) + caption(sc, lt, reveal ? 700 : 960);
  },
  watching(lt, sc) {
    const u = ease(clamp(lt / 3.2)), R = sc.caps[sc.caps.length - 1].end + .2;
    const M = { x: 648, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: 'o' };
    let s = `<g transform="translate(700 1640) scale(1.5) translate(-700 -1640)">` + ledge() + dog({ x: 380, y: 1640, s: .78, t: lt, dusty: true, headTilt: -14, wagSpeed: .001 }) + mitts(M) + `</g>` + dimA(.62) + vig('vg10', .92);
    // a pale face, very faint, in the dark behind them
    const blink = lt > R && lt < R + .15;
    s += `<g opacity="${.12 + .3 * u}"><circle cx="150" cy="1180" r="72" fill="#D9D5CC" stroke="${K}" stroke-width="7"/>${blink ? `<path d="M102 1176 h18" stroke="${K}" stroke-width="6"/>` : `<circle cx="112" cy="1174" r="8" fill="${K}"/>`}</g>`;
    return s + partTag() + battery(0, 1) + caption(sc, lt, 820);
  },
});
