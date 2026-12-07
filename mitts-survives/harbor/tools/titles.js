// node tools/titles.js <outdir> [n,n]  -> _ovN.png title overlays (1080x1920) from shorts_spec.json, one design per part (titles.html)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const SPEC = require('./shorts_spec.json'), out = process.argv[2], only = process.argv[3] ? process.argv[3].split(',').map(Number) : null;
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); fs.mkdirSync(out, { recursive: true });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } }); p.on('pageerror', e => console.log('[err]', e.message));
  await p.goto('file://' + path.resolve(__dirname, 'titles.html'));
  for (let i = 0; i < SPEC.length; i++) { const n = i + 1; if (only && !only.includes(n)) continue;
    const d = await p.evaluate(([n, np, sp]) => overlay(n, np, sp), [n, SPEC.length, SPEC[i]]);
    fs.writeFileSync(path.join(out, `_ov${n}.png`), Buffer.from(d.split(',')[1], 'base64')); console.log('overlay', n); }
  await b.close(); })();
