// Renders the YouTube banner (2560x1440) using the same drawing code as the videos.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const dir = __dirname;
const svg = fs.readFileSync(path.join(dir, 'bg_city.svg'), 'utf8');
const BG = svg.slice(svg.indexOf('>', svg.indexOf('<svg')) + 1, svg.lastIndexOf('</svg>'))
  .replace(/id="sky"/g, 'id="bgsky"').replace(/url\(#sky\)/g, 'url(#bgsky)')
  .replace(/id="sun"/g, 'id="bgsun"').replace(/url\(#sun\)/g, 'url(#bgsun)')
  .replace(/id="fog"/g, 'id="bgfog"').replace(/url\(#fog\)/g, 'url(#bgfog)');
const out = process.argv[2];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 2560, height: 1440 } });
  await p.goto('file://' + path.join(dir, 'scene.html'));
  await p.evaluate(({ bg, guides }) => {
    window.TL = { part: 1, scenes: [] }; window.BG = bg;
    const el = document.getElementById('s');
    el.setAttribute('width', 2560); el.setAttribute('height', 1440); el.setAttribute('viewBox', '0 0 2560 1440');
    const H = 1440, Y = -170;  // city scaled to the banner height, lifted so the street sits in the safe strip
    const city = (x, flip) => `<g transform="translate(${x + (flip ? H : 0)} ${Y}) scale(${flip ? -1 : 1} 1)"><svg width="${H}" height="${H}" viewBox="0 0 1024 1024">${BG}</svg></g>`;
    let s = DEFS + `<rect width="2560" height="1440" fill="#79B55E"/>`;
    s += city(560 - H, true) + city(560, false) + city(560 + H, true);
    s += `<rect y="${Y + H - 4}" width="2560" height="400" fill="#A9D697"/>`;
    // title block on the left of the mobile-safe strip, Mitts and Biscuit on the right
    s += `<path d="M540 568 H1600 L1650 724 L1600 880 H540 Z" fill="#000" opacity=".55"/>`;
    s += `<text x="580" y="700" font-family="${FONT}" font-weight="bold" font-size="112" fill="#fff" stroke="#000" stroke-width="12" paint-order="stroke">MITTS <tspan fill="#F2C62E">SURVIVES</tspan></text>`;
    s += `<rect x="584" y="724" width="980" height="14" rx="7" fill="#E03A3E"/>`;
    s += `<text x="584" y="800" font-family="${FONT}" font-weight="bold" font-size="46" fill="#fff">Survival stories from the end of the world</text>`;
    s += `<text x="584" y="856" font-family="${FONT}" font-weight="bold" font-size="36" fill="#F2C62E" letter-spacing="3">YOU VOTE. HE SURVIVES. NEW PARTS DAILY.</text>`;
    s += mitts({ x: 1790, y: 915, s: .63, t: 0 }) + dog({ x: 1945, y: 915, s: .62, t: .3, tongue: true });
    if (guides) s += `<rect x="507" y="508" width="1546" height="423" fill="none" stroke="#f0f" stroke-width="6" stroke-dasharray="20 12"/>`;
    el.innerHTML = s;
  }, { bg: BG, guides: process.argv[3] === 'guides' });
  await p.screenshot({ path: out });
  await b.close();
})();
