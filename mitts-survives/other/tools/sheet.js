// node tools/sheet.js outdir [t0] [t1] [frac]  -> one 640x360 jpg per shot (at frac of the shot), names carry time + scene
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [out, a, b, fr] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('[err]', (e.stack||e.message).slice(0,300))); p.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(async () => { await window.READY; });
  const sh = await p.evaluate(() => SHOTS.map(s => ({ t0: s.t0, t1: s.t1, id: SC[s.si].id, ins: s.insert || s.special || '' })));
  console.log('shots', sh.length, 'avg', (sh.reduce((q, s) => q + s.t1 - s.t0, 0) / sh.length).toFixed(2)); let n = 0;
  for (const s of sh) { const t = s.t0 + (s.t1 - s.t0) * (+fr || .7); if (t < (+a || 0) || t > (+b || 1e9)) continue;
    try { const d = await p.evaluate(t => { window.__e = null; renderFrame(Math.round(t * FPS)); const k = document.createElement('canvas'); k.width = 640; k.height = 360; const x = k.getContext('2d'); const cv = document.querySelector('canvas'); x.drawImage(cv, 0, 0, 640, 360); x.fillStyle = '#000'; x.fillRect(0, 0, 70, 20); x.fillStyle = '#fff'; x.font = '14px sans-serif'; x.fillText(t.toFixed(1), 6, 15); return k.toDataURL('image/jpeg', .85); }, t); fs.writeFileSync(`${out}/${t.toFixed(1).padStart(6, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); n++; } catch (e) { console.log('FAIL', t.toFixed(1), s.id, s.ins, String(e.message).split('\n')[0]); } }
  console.log(n); await br.close(); })();
