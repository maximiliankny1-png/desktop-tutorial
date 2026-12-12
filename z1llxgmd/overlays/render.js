// node render.js <outdir> : previews (png) + transparent alert webms. Serves this folder over http so fonts load.
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), { execSync } = require('child_process');
const dir = __dirname, out = path.resolve(process.argv[2] || 'out'); fs.mkdirSync(out, { recursive: true });
const srv = http.createServer((q, r) => { const f = path.join(dir, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': f.endsWith('.html') ? 'text/html' : f.endsWith('.js') ? 'text/javascript' : 'font/ttf' }); r.end(d); }); }).listen(8765);
const U = p => 'http://localhost:8765/' + p;
(async () => {
  const b = await chromium.launch(); const errs = [];
  const shot = async (url, w, h, file, t) => { const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(url + ': ' + e.message));
    await p.goto(U(url)); await p.waitForTimeout(1800); if (t != null) await p.evaluate(t => { window.__t = t; window.__draw && window.__draw(t); }, t);
    await p.screenshot({ path: path.join(out, file), omitBackground: true }); await p.close(); };
  if (!process.argv.includes('--alerts-only')) {
    await shot('preview.html', 1920, 1080, 'preview_ingame.png');
    for (const m of ['start', 'brb', 'end']) await shot(`screen.html?mode=${m}&min=${m == 'start' ? 5 : 0}`, 1920, 1080, `preview_${m}.png`, 2.1);
  }
  for (const ty of ['follow', 'sub', 'raid', 'cheer', 'tip']) {
    const p = await b.newPage({ viewport: { width: 900, height: 420 } }); p.on('pageerror', e => errs.push(ty + ': ' + e.message));
    await p.goto(U('alert.html?type=' + ty)); await p.evaluate(() => window.__ready); await p.evaluate(() => { window.__t = 0; });
    const fd = path.join(out, 'f_' + ty); fs.mkdirSync(fd, { recursive: true });
    for (let i = 0; i < 120; i++) { await p.evaluate(t => window.__draw(t), i / 30); await p.screenshot({ path: `${fd}/${String(i).padStart(4, '0')}.png`, omitBackground: true }); }
    if (ty === 'follow') fs.copyFileSync(`${fd}/0030.png`, path.join(out, 'preview_alert_follow.png'));
    execSync(`ffmpeg -y -loglevel error -framerate 30 -i ${fd}/%04d.png -c:v libvpx-vp9 -pix_fmt yuva420p -b:v 1.5M -auto-alt-ref 0 ${out}/alert_${ty}.webm`);
    fs.rmSync(fd, { recursive: true }); await p.close();
  }
  console.log('errors:', errs.length ? errs : 'none'); await b.close(); srv.close();
})();
