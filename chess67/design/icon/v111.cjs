// v1.11 icons from design/logo/logo_icon.svg ("67" across four squares of a board, the colours changing over from square
// to square). Sizes up to 32 px use logo_icon-small.svg: two squares, so the number stays clear.
// node design/icon/v111.cjs -> design/icon/icon-1024.png (for `npx tauri icon`), Android mipmaps, public/icons/*,
// public/logo/app-icon-128.png, public/favicon*. Icon files carry a suffix (-v3) so phones that cached the old ones
// fetch the new ones: bump it when the icon changes (index.html, manifest, InstallHint.tsx, test-v174.mjs).
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const need = (m) => { for (const p of [root, '/opt/node22/lib']) try { return require(p + '/node_modules/' + m); } catch {} throw new Error('no ' + m); };
let chromium; try { ({chromium} = need('playwright')); } catch { ({chromium} = need('playwright-core')); }
const V = 'v3';
const art = (f) => fs.readFileSync(path.join(root, 'design/logo', f), 'utf8').match(/<g id="art">([\s\S]*)<\/g><\/g><\/svg>/)[1];
const full = art('logo_icon.svg'), small = art('logo_icon-small.svg');
const wrap = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1024 1024">${body}</svg>`;
const at = (k, g) => `<g transform="translate(${512 * (1 - k)} ${512 * (1 - k)}) scale(${k})">${g}</g>`;
// the squares reach far past the tile, so a smaller number still stands on a full board
const cut = (shape, g) => wrap(`<defs><clipPath id="cut">${shape}</clipPath></defs><g clip-path="url(#cut)">${g}</g>`);
const rounded = (g) => cut('<rect width="1024" height="1024" rx="230"/>', g);
const square = wrap(at(0.94, full));
const circle = (g) => cut('<circle cx="512" cy="512" r="512"/>', at(0.8, g));
const maskable = wrap(at(0.74, full));
const fg = wrap(at(0.56, full)); // the number inside the 66dp safe zone of the 108dp adaptive layer, the board to its edges
const res = path.join(root, 'android/app/src/main/res'), pub = path.join(root, 'public');
const jobs = [[path.join(__dirname, 'icon-1024.png'), rounded(full), 1024], [`${pub}/logo/app-icon-128.png`, rounded(full), 128],
  [`${pub}/apple-touch-icon.png`, square, 180], [`${pub}/icons/apple-touch-icon-${V}.png`, square, 180],
  [`${pub}/icons/icon-192-${V}.png`, rounded(full), 192], [`${pub}/icons/icon-512-${V}.png`, rounded(full), 512],
  [`${pub}/icons/maskable-192-${V}.png`, maskable, 192], [`${pub}/icons/maskable-512-${V}.png`, maskable, 512],
  [`${pub}/favicon-32.png`, rounded(small), 32], [`${pub}/favicon-64.png`, rounded(full), 64]];
for (const [d, f] of Object.entries({mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4})) {
  const g = full;
  jobs.push([`${res}/mipmap-${d}/ic_launcher.png`, rounded(g), 48 * f], [`${res}/mipmap-${d}/ic_launcher_round.png`, circle(g), 48 * f],
    [`${res}/mipmap-${d}/ic_launcher_foreground.png`, fg, 108 * f]);
}
/** an .ico is a small table followed by PNG files */
function ico(pngs) {
  const head = Buffer.alloc(6 + 16 * pngs.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(pngs.length, 4);
  let at = head.length;
  pngs.forEach(([s, b], i) => { const o = 6 + 16 * i; head[o] = s; head[o + 1] = s; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(b.length, o + 8); head.writeUInt32LE(at, o + 12); at += b.length; });
  return Buffer.concat([head, ...pngs.map(([, b]) => b)]);
}
(async () => {
  const b = await chromium.launch(process.platform === 'win32' ? {channel: 'chrome'} : {}); const p = await b.newPage();
  const shot = async (svg, s) => {
    await p.setViewportSize({width: s, height: s});
    await p.setContent(`<body style="margin:0;background:transparent">${svg.replace('<svg ', `<svg style="display:block;width:${s}px;height:${s}px" `)}</body>`);
    return p.screenshot({omitBackground: true});
  };
  for (const [f, svg, s] of jobs) fs.writeFileSync(f, await shot(svg, s));
  const pngs = []; for (const s of [16, 32, 48, 64]) pngs.push([s, await shot(rounded(s > 32 ? full : small), s)]);
  fs.writeFileSync(`${pub}/favicon.ico`, ico(pngs));
  await b.close(); console.log('done', jobs.length + 1);
})();
