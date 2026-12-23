// node tools/covers.js outdir [n,n]  -> promo covers promoN_cover.jpg (1080x1920) from tools/shorts_spec.json (clean frame at spec.t seconds (60 fps), crop centre spec.cx)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const SPEC = require(process.env.SPEC || './promo_spec.json'), out = process.argv[2], only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); fs.mkdirSync(out, { recursive: true });
  const fr = await b.newPage({ viewport: { width: 1920, height: 1080 } }); fr.on('pageerror', e => console.log('[err]', e.message));
  await fr.goto('file://' + path.resolve(__dirname, 'clean.html') + '?ss=2'); await fr.evaluate(async () => { await window.READY; });
  const cp = await b.newPage({ viewport: { width: 1080, height: 1920 } }); await cp.goto('file://' + path.resolve(__dirname, 'cover.html'));
  for (let i = 0; i < SPEC.length; i++) { const n = i + 1; if (only && !only.includes(n)) continue; const sp = SPEC[i];
    const src = await fr.evaluate(f => { renderFrame(f); return document.getElementById('c').toDataURL('image/png'); }, Math.round(sp.t * 60));
    const d = await cp.evaluate(([s, sp, p]) => cover(s, sp, p), [src, sp, `SILENT NIGHT · ${n}/${SPEC.length}`]);
    fs.writeFileSync(path.join(out, `promo${n}_cover.jpg`), Buffer.from(d.split(',')[1], 'base64')); console.log(n); }
  await b.close(); })();
