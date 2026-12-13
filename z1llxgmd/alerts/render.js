// node render.js <outdir> [type ...] : renders each alert to a transparent .webm (30 fps) + a preview sheet.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const dir = __dirname, out = path.resolve(process.argv[2] || 'out'); fs.mkdirSync(out, { recursive: true });
const ALL = { follow: 4, sub: 4.5, resub: 4.5, giftsub: 4.5, giftbomb: 5, cheer: 4, tip: 4.5, raid: 5.5 };
const types = process.argv.slice(3).length ? process.argv.slice(3) : Object.keys(ALL);
const MIME = { '.html': 'text/html', '.png': 'image/png', '.ttf': 'font/ttf' };
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8766);
(async () => {
  const b = await chromium.launch(), errs = [];
  for (const ty of types) {
    const p = await b.newPage({ viewport: { width: 1000, height: 560 } }); p.on('pageerror', e => errs.push(ty + ': ' + e.message));
    await p.addInitScript(() => { window.__t = 0; });
    await p.goto(`http://localhost:8766/alert.html?type=${ty}`); await p.evaluate(() => window.__ready);
    const fd = path.join(out, 'f_' + ty); fs.rmSync(fd, { recursive: true, force: true }); fs.mkdirSync(fd);
    const n = Math.round(ALL[ty] * 30);
    for (let i = 0; i < n; i++) { await p.evaluate(t => window.__draw(t), i / 30); await p.screenshot({ path: `${fd}/${String(i).padStart(4, '0')}.png`, omitBackground: true }); }
    for (const [k, fr] of [['a', 12], ['b', 45], ['c', 80]]) fs.copyFileSync(`${fd}/${String(Math.min(fr, n - 1)).padStart(4, '0')}.png`, path.join(out, `still_${ty}_${k}.png`));
    execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${fd}/%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 2M -auto-alt-ref 0 ${out}/alert_${ty}.webm`);
    fs.rmSync(fd, { recursive: true }); await p.close(); console.log('done', ty);
  }
  console.log('errors:', errs.length ? errs : 'none'); await b.close(); srv.close();
})();
