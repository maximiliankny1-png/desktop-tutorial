// node tools/at.js outdir "line text regex:offset;..."  -> 640x360 frame at <line start + offset s> (offset may be a list a,b,c)
const { chromium } = require('playwright'); const fs = require('fs');
(async () => { const [out, spec] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
  const br = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await br.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('[err]', e.message)); await p.goto('file://' + __dirname + '/../index.html'); await p.evaluate(async () => { await window.READY; }); let n = 0;
  for (const it of spec.split(';')) { const i = it.lastIndexOf(':'), re = it.slice(0, i), offs = it.slice(i + 1).split(',').map(Number);
    for (const o of offs) { const r = await p.evaluate(([re, o]) => { let L = null; for (const S of SC) { L = S.lines.find(l => new RegExp(re).test(l.t)); if (L) break; } if (!L) return null; const t = L.start + o; renderFrame(Math.round(t * FPS)); const k = document.createElement('canvas'); k.width = 640; k.height = 360; k.getContext('2d').drawImage(document.querySelector('canvas'), 0, 0, 640, 360); return k.toDataURL('image/jpeg', .87); }, [re, o]);
      if (!r) { console.log('no line', re); continue; } fs.writeFileSync(`${out}/${String(n++).padStart(3, '0')}.jpg`, Buffer.from(r.split(',')[1], 'base64')); } }
  await br.close(); })();
