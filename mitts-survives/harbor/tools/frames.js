// node tools/frames.js t1,t2,... outdir [ss]  -> clean PNG frames (no HUD/captions)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto('file://' + path.resolve(__dirname, 'clean.html') + '?ss=' + (process.argv[4] || 8 / 3)); await p.evaluate(async () => { await window.READY; });
  fs.mkdirSync(process.argv[3], { recursive: true });
  for (const t of process.argv[2].split(',').map(Number)) { const d = await p.evaluate(f => { renderFrame(f); return document.getElementById('c').toDataURL('image/png'); }, Math.round(t * FPS));
    fs.writeFileSync(path.join(process.argv[3], `f_${t.toFixed(1)}.png`), Buffer.from(d.split(',')[1], 'base64')); }
  await b.close(); })();
