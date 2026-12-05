// Shared mock helpers: board, moves, mode.
const PIECES = '../../chess67/public/pieces/';
const FEN = '1Q2kb1r/p2n1ppp/4q3/4p1B1/4P3/8/PPP2PPP/2KR4';
const MODE = new URLSearchParams(location.search).get('m') || 'desk';
document.documentElement.dataset.mode = MODE;

const MOVES = ['e4','e5','Nf3','d6','d4','Bg4','dxe5','Bxf3','Qxf3','dxe5','Bc4','Nf6','Qb3','Qe7','Nc3','c6','Bg5','b5','Nxb5','cxb5','Bxb5+','Nbd7','O-O-O','Rd8','Rxd7','Rxd7','Rd1','Qe6','Bxd7+','Nxd7','Qb8+','Nxb8','Rd8#'];
const CUR = 30; // index of 16.Qb8+

function sq(name) { return { f: name.charCodeAt(0) - 97, r: +name[1] - 1 }; }

// opts: {set, light, dark, hl, arrow:{from,to,color,width}, badge:{sq,html,cls}, coords:true, sqStyle:(f,r,isLight)=>css}
function board(el, o) {
  el.classList.add('mboard');
  el.style.position = 'relative';
  const g = document.createElement('div');
  g.style.cssText = 'display:grid;grid-template-columns:repeat(8,1fr);grid-template-rows:repeat(8,1fr);width:100%;height:100%;';
  const rows = (o.fen || FEN).split('/');
  const hl = (o.hl || []).map(sq);
  for (let ri = 0; ri < 8; ri++) {
    let f = 0;
    const cells = [];
    for (const ch of rows[ri]) {
      if (/\d/.test(ch)) { for (let k = 0; k < +ch; k++) cells.push(null); }
      else cells.push(ch);
    }
    cells.forEach((p, fi) => {
      const r = 7 - ri;
      const isLight = (fi + r) % 2 === 1;
      const d = document.createElement('div');
      d.className = 'sq ' + (isLight ? 'l' : 'd');
      d.style.position = 'relative';
      d.style.background = isLight ? o.light : o.dark;
      if (o.sqStyle) d.style.cssText += o.sqStyle(fi, r, isLight);
      if (hl.some(h => h.f === fi && h.r === r)) {
        const h = document.createElement('div');
        h.className = 'hl';
        h.style.cssText = 'position:absolute;inset:0;background:' + (o.hlColor || 'rgba(255,214,0,.42)');
        d.appendChild(h);
      }
      if (o.coords) {
        if (fi === 0) { const c = document.createElement('span'); c.className = 'co'; c.textContent = r + 1; c.style.cssText = 'position:absolute;left:3px;top:2px;font:600 11px/1 sans-serif;opacity:.75;color:' + (isLight ? o.coordOnLight : o.coordOnDark); d.appendChild(c); }
        if (r === 0) { const c = document.createElement('span'); c.className = 'co'; c.textContent = 'abcdefgh'[fi]; c.style.cssText = 'position:absolute;right:3px;bottom:2px;font:600 11px/1 sans-serif;opacity:.75;color:' + (isLight ? o.coordOnLight : o.coordOnDark); d.appendChild(c); }
      }
      if (p) {
        const img = document.createElement('img');
        const color = p === p.toUpperCase() ? 'w' : 'b';
        img.src = PIECES + o.set + '/' + color + p.toUpperCase() + '.svg';
        img.style.cssText = 'position:absolute;inset:4%;width:92%;height:92%;' + (o.pieceFilter ? 'filter:' + o.pieceFilter : '');
        d.appendChild(img);
      }
      g.appendChild(d);
    });
  }
  el.appendChild(g);
  if (o.arrow) {
    const a = sq(o.arrow.from), b = sq(o.arrow.to);
    const x1 = a.f + .5, y1 = 7.5 - a.r, x2 = b.f + .5, y2 = 7.5 - b.r;
    const w = o.arrow.width || .2;
    const ang = Math.atan2(y2 - y1, x2 - x1), hl2 = .42;
    const ex = x2 - Math.cos(ang) * hl2, ey = y2 - Math.sin(ang) * hl2;
    const px = Math.cos(ang + Math.PI / 2), py = Math.sin(ang + Math.PI / 2);
    const svg = `<svg viewBox="0 0 8 8" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none;opacity:${o.arrow.opacity || .85}">
      <line x1="${x1}" y1="${y1}" x2="${ex}" y2="${ey}" stroke="${o.arrow.color}" stroke-width="${w}" stroke-linecap="${o.arrow.cap || 'round'}"/>
      <polygon points="${x2},${y2} ${ex + px * .3},${ey + py * .3} ${ex - px * .3},${ey - py * .3}" fill="${o.arrow.color}"/></svg>`;
    el.insertAdjacentHTML('beforeend', svg);
  }
  if (o.badge) {
    const s = sq(o.badge.sq);
    el.insertAdjacentHTML('beforeend', `<div class="badge ${o.badge.cls || ''}" style="position:absolute;left:calc(${(s.f + 1) * 12.5}% - 14px);top:calc(${(7 - s.r) * 12.5}% - 10px)">${o.badge.html}</div>`);
  }
}

// Renders numbered move pairs into el. fmt(n, w, b, curSide) -> html
function moves(el, fmt) {
  let h = '';
  for (let i = 0; i < MOVES.length; i += 2) {
    const n = i / 2 + 1;
    h += fmt(n, MOVES[i], MOVES[i + 1] || '', i === CUR ? 'w' : i + 1 === CUR ? 'b' : '');
  }
  el.innerHTML = h;
}
