// node render.js stills 5,20,...          -> stills/s_<t>.jpg
// node render.js range <f0> <f1> out.mp4  -> frames [f0,f1) to a silent mp4 (2560x1440, 30 fps)
// node render.js events                   -> prints director events (transitions, cards, steps) as JSON
// node render.js lint 2                   -> gravity/visual lint: samples every N seconds, reports characters not on the ground etc.
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  page.on('pageerror', e => console.log('[err]', e.message)); page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await page.goto('file://' + __dirname + '/index.html'); await page.evaluate(async () => { await window.READY; });
  const total = await page.evaluate(() => TOTAL_FRAMES), FR = await page.evaluate(() => FPS);
  if (mode === 'stills') { fs.mkdirSync(__dirname + '/stills', { recursive: true });
    for (const t of process.argv[3].split(',').map(Number)) { const d = await page.evaluate(f => { renderFrame(f); return grab(.88); }, Math.round(t * FR)); fs.writeFileSync(`${__dirname}/stills/s_${String(t.toFixed(1)).padStart(6, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } }
  else if (mode === 'events') console.log(JSON.stringify(await page.evaluate(() => window.EVENTS)));
  else if (mode === 'lint') { const step = +process.argv[3] || 2; console.log(JSON.stringify(await page.evaluate(([step, T0, T1]) => { const out = []; for (let t = T0; t < Math.min(DUR, T1); t += step) { window.LINT = []; renderFrame(Math.round(t * FPS)); out.push({ t, figs: window.LINT.map(q => ({ id: q.id, kind: q.kind, x: Math.round(q.x), y: Math.round(q.y), s: Math.round(q.s), pose: q.pose, a: q.alpha == null ? 1 : +q.alpha.toFixed(2), cam: q.cam })) }); } window.LINT = null; return out; }, [step, +(process.env.LT0 || 0), +(process.env.LT1 || 1e9)]))); }
  else { const f0 = +process.argv[3], f1 = Math.min(+process.argv[4], total), out = process.argv[5];
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', String(FR), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FR), out], { stdio: ['pipe', 'inherit', 'inherit'] });
    const T0 = Date.now(); for (let f = f0; f < f1; f++) { const d = await page.evaluate(f => { renderFrame(f); return grab(.93); }, f); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if ((f - f0) % 600 === 0) console.log(`${out}: ${f - f0}/${f1 - f0} ${((Date.now() - T0) / 1000).toFixed(0)}s`); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await browser.close();
})();
