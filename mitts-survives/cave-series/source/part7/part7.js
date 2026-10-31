// Part 7: "Theo" (OBEY path). Loaded after part2.js .. part6.js. Adds Mitts's backpack and Theo's lantern light, used by later parts too.
function backpack(o) {
  const s = o.s || 1, face = o.face || 1, walk = o.walk || 0, ph = o.phase || 0, bob = -Math.abs(Math.cos(ph)) * 10 * walk;
  let g = `<path d="M352 492 Q340 490 338 520 L340 640 Q342 662 368 662 L404 662 L404 486Z" fill="#7A5A36" stroke="${K}" stroke-width="7" stroke-linejoin="round"/>`;
  g += `<path d="M338 540 Q360 548 404 540" stroke="${K}" stroke-width="5" fill="none"/><rect x="346" y="580" width="40" height="34" rx="6" fill="#6A4C2C" stroke="${K}" stroke-width="5"/>`;
  return `<g transform="translate(${o.x} ${o.y + bob * s}) scale(${s * face} ${s}) translate(-465 -892)">${g}</g>`;
}
const mittsB = o => backpack(o) + mitts(o);
// Theo with his lantern, and the warm light it throws (returns [svg, lightX, lightY])
function theoL(x, y, s, o = {}) {
  const f = o.face || 1, lx = x + 46 * s * f, ly = y - 60 * s - 35 * s;
  return [strangerW(x, y, s, { ...o, carry: true }), lx, ly];
}
const lit = (x, y, r, lt, a = 1) => darkness(0, [0, 0], [0, 0], 0, glowHole(x, y, r * flick(lt))) + warm(x, y, r, flick(lt) * a);
function stamp(sc, lt) {
  const c = capWith(sc, 'You voted'), p = ease(clamp((lt - c.start) * 3)), st = 1 + .4 * (1 - p);
  let s = `<rect width="1080" height="1920" fill="#000"/>`;
  s += `<text x="540" y="700" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="90" fill="#fff" opacity="${p}">YOU VOTED</text>`;
  s += `<g transform="translate(540 860) scale(${st}) rotate(${-6 * p}) translate(-540 -860)" opacity="${p}"><rect x="290" y="770" width="500" height="180" rx="30" fill="#5C6650" stroke="#fff" stroke-width="10"/><text x="540" y="890" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="92" fill="#fff">${TL.voted}</text></g>`;
  return s + caption(sc, lt, 1240);
}
const prevTag = s => s + `<rect width="1080" height="1920" fill="#3A2A18" opacity=".22"/><text x="540" y="470" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#F2C62E" letter-spacing="6" stroke="#000" stroke-width="8" paint-order="stroke">PREVIOUSLY</text>`;
function titleCard(n, name, bg) {
  return (lt) => {
    const pop = ease(clamp(lt * 3));
    let s = bg(lt);
    s += `<g transform="translate(540 820) scale(${.6 + .4 * pop}) translate(-540 -820)" opacity="${pop}">`;
    s += `<text x="540" y="640" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="44" fill="#fff" letter-spacing="4">TRAPPED IN A CAVE</text>`;
    s += `<text x="540" y="800" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="150" fill="#F2C62E" stroke="#000" stroke-width="14" paint-order="stroke">PART ${n}</text>`;
    s += `<text x="540" y="930" text-anchor="middle" font-family="${FONT}" font-weight="bold" font-size="96" fill="#fff" stroke="#000" stroke-width="14" paint-order="stroke">${name}</text></g>`;
    return s;
  };
}
// the ledge lit by Theo's lantern: Theo at tx, Mitts at mx
function ledgeLit(lt, o = {}) {
  const [th, lx, ly] = theoL(o.tx ?? 260, 1650, 1.05, { face: 1, mouth: o.talk, t: lt, eye: o.theoEye });
  const M = { x: o.mx ?? 600, y: 1640, s: .8, t: lt, dusty: true, face: o.mface || 1, eyes: o.eyes || 'wide', mouth: o.mmouth || 'flat' };
  let s = ledge() + th + dog({ x: o.dx ?? 500, y: 1640, s: .78, t: lt, dusty: true, face: o.dface || 1, growl: o.growl, wagSpeed: .001, headTilt: -10 }) + mittsB(M);
  if (o.extra) s += o.extra;
  return s + lit(lx, ly, o.r ?? 760, lt);
}

Object.assign(SCENE, {
  recap(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)]?.text || '';
    if (cur.startsWith('You voted')) return stamp(sc, lt);
    const free = { caps: [{ text: 'grabs', start: 0, end: 1 }, { text: 'Three', start: 1, end: 2 }, { text: 'Two.', start: 2, end: 3 }, { text: 'One.', start: 3, end: 4 }] };
    const s = /voice|move/.test(cur) ? hush(() => SCENE.watching(1.5 + lt * .3, { caps: [{ text: 'x', start: 0, end: 9 }] })) : hush(() => SCENE.free(3.2 + lt * .5, free));
    return prevTag(s) + caption(sc, lt, 900);
  },
  title7: titleCard(7, 'THEO', lt => ledgeLit(lt, { r: 500 }) + dimA(.3)),
  freeze(lt, sc) {
    const z = 1.35, M = { x: 648, y: 1640, s: .8, t: lt, dusty: true, eyes: Math.floor(lt * 1.5) % 3 ? 'wide' : 'worried', mouth: 'flat' };
    let s = `<g transform="translate(640 1500) scale(${z}) translate(-640 -1500)">` + ledge() + dog({ x: 585, y: 1640, s: .78, t: lt + Math.sin(lt * 40) * .02, dusty: true, headTilt: 10, wagSpeed: .001 }) + mittsB(M) + `</g>`;
    return s + dimA(.72) + vig('v71', .92) + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  match(lt, sc) {
    const cL = capWith(sc, 'lantern'), cF = capWith(sc, 'floor');
    const litOn = lt > cL.start + .4, mt = lt - .2;
    const z = cF && lt > cF.start ? 1 + .6 * ease(clamp((lt - cF.start) / 1.4)) : 1;
    let s;
    if (mt < 0) s = `<rect width="1080" height="1920" fill="#000"/>`;
    else {
      s = `<g transform="translate(700 1640) scale(${z}) translate(-700 -1640)">`;
      const [th, lx, ly] = theoL(260, 1650, 1.05, {});
      s += ledge() + th + dog({ x: 585, y: 1640, s: .78, t: lt, dusty: true, headTilt: 10, wagSpeed: .001 }) + mittsB({ x: 648, y: 1640, s: .8, t: lt, dusty: true, eyes: 'wide', mouth: cF && lt > cF.start ? 'o' : 'flat' });
      if (!litOn) {
        const mx = 330, my = 1420, r = 260 * (1 - Math.exp(-mt * 6)) * flick(lt);
        s += darkness(0, [0, 0], [0, 0], 0, glowHole(mx, my, r)) + `<circle cx="${mx}" cy="${my}" r="10" fill="#FFE3A0"/>` + warm(mx, my, 300, 1);
      } else s += lit(lx, ly, 760 * ease(clamp((lt - cL.start - .4) * 2)), lt);
      s += `</g>`;
    }
    return s + partTag() + battery(0, 1) + caption(sc, lt, 760);
  },
  theo(lt, sc) {
    const cS = capWith(sc, 'Slowly'), back = cS ? ease(clamp((lt - cS.end - .1) / 1.6)) : 0;
    const close = !cS || lt < cS.start, z = close ? 2.1 : 1.15;
    const cx = close ? 280 : 500, cy = close ? 1300 : 1500;
    let s = `<g transform="translate(${cx} ${cy}) scale(${z}) translate(-${cx} -${cy})">`;
    s += ledgeLit(lt, { mx: 648 - 110 * back, dx: 585 - 110 * back, mface: -1, talk: cS && lt > cS.start && lt < cS.end, eyes: 'wide' }) + `</g>`;
    return s + partTag() + battery(0, 1) + caption(sc, lt, close ? 520 : 860);
  },
  talk(lt, sc) {
    const k = capIndex(sc, lt), cur = sc.caps[Math.max(0, k)];
    let s = `<g transform="translate(420 1450) scale(1.4) translate(-420 -1450)">`;
    s += ledgeLit(lt, { tx: 300, mx: 560, dx: 470, mface: -1, talk: cur && cur.who && lt < cur.end, eyes: 'dot', dface: -1 }) + `</g>`;
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
  way(lt, sc) {
    const cS = capWith(sc, 'shares'), give = cS ? ease(clamp((lt - cS.start - 1) / 1)) : 0;
    const bx = lerp(520, 400, give);
    const bottle = `<g transform="translate(${bx} 1470) rotate(-15)"><rect x="-14" y="-40" width="28" height="64" rx="8" fill="#7FB8E0" stroke="${K}" stroke-width="5"/><rect x="-8" y="-52" width="16" height="14" rx="3" fill="#3A6EA5" stroke="${K}" stroke-width="4"/></g>`;
    let s = `<g transform="translate(420 1450) scale(1.4) translate(-420 -1450)">`;
    s += ledgeLit(lt, { tx: 300, mx: 560, dx: 470, mface: -1, talk: capIndex(sc, lt) === 0, eyes: 'dot', mmouth: 'smile', extra: bottle }) + `</g>`;
    return s + partTag() + battery(0, 1) + tipBox(sc.tip, lt) + caption(sc, lt, 860);
  },
  stare(lt, sc) {
    const cB = capWith(sc, 'backpack'), cT = capWith(sc, 'too long');
    if (cT && lt > cT.start) {
      // close on the backpack, Theo's pale face out of focus behind it
      const z = 2.6 + (lt - cT.start) * .08;
      let s = `<g transform="translate(330 1230) scale(${z}) translate(-330 -1230)">` + ledgeLit(lt, { tx: 230, mx: 560, dx: 470, mface: -1 }) + `</g>`;
      return s + vig('v72', .9) + partTag() + battery(0, 1) + caption(sc, lt, 760);
    }
    if (cB && lt > cB.start) {
      // Theo's face, eye sliding down toward the pack
      const u = ease(clamp((lt - cB.start) / 1.2));
      let s = `<g transform="translate(266 1240) scale(3.2) translate(-266 -1240)">` + ledgeLit(lt, { tx: 260, mx: 560, dx: 470, mface: -1, theoEye: [10 * u, 18 * u] }) + `</g>`;
      return s + vig('v73', .9) + partTag() + battery(0, 1) + caption(sc, lt, 600);
    }
    let s = `<g transform="translate(420 1450) scale(1.4) translate(-420 -1450)">` + ledgeLit(lt, { tx: 300, mx: 560, dx: 470, mface: -1, eyes: 'dot' }) + `</g>`;
    return s + partTag() + battery(0, 1) + caption(sc, lt, 860);
  },
});
