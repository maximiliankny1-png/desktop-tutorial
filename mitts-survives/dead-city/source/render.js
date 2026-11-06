// Dead City renderer. Run from a part folder:
//   node ../render.js stills 1.5,9,20          -> stills/s_<t>.jpg
//   node ../render.js range <f0> <f1> out.mp4  -> frames [f0, f1) to a silent mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const WIDE = !!process.env.WIDE;
  const page = await browser.newPage({ viewport: WIDE ? { width: 1920, height: 1080 } : { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('[err]', e.message));
  page.on('console', m => { if (m.type() === 'error') console.log('[page]', m.text()); });
  await page.goto('file://' + process.cwd() + '/index.html' + (WIDE ? '?wide=1' : ''));
  await page.evaluate(async () => { await document.fonts.load('700 40px Poppins'); await document.fonts.load('italic 700 40px Poppins'); await (window.READY || Promise.resolve()); });
  const total = await page.evaluate(() => window.TOTAL_FRAMES);
  if (mode === 'stills') {
    fs.mkdirSync('stills', { recursive: true });
    for (const t of process.argv[3].split(',').map(Number)) {
      const d = await page.evaluate(f => { renderFrame(f); return grab(.9); }, Math.round(t * 30));
      fs.writeFileSync(`stills/s_${t.toFixed(2).padStart(6, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  } else if (mode === 'range') {
    const f0 = +process.argv[3], f1 = Math.min(+process.argv[4], total), outF = process.argv[5];
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', '30', outF], { stdio: ['pipe', 'inherit', 'inherit'] });
    const T0 = Date.now();
    for (let f = f0; f < f1; f++) {
      const d = await page.evaluate(f => { renderFrame(f); return grab(.94); }, f);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
      if ((f - f0) % 150 === 0) console.log(`${outF}: ${f - f0}/${f1 - f0} ${((Date.now() - T0) / 1000).toFixed(0)}s`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  } else if (mode === 'storyend') { console.log('story end frame', await page.evaluate(() => Math.round((TL.scenes.find(s => s.id === 'end') || { start: DUR }).start * 30))); }
  else if (mode === 'keep') { // story time ranges for the long cut: no recap ("last time"), no title cards, no end card
    console.log(JSON.stringify(await page.evaluate(() => { const r = []; for (const s of TL.scenes) { if (['recap', 'title', 'end'].includes(s.id)) continue; const a = s.start, b = s.start + s.dur; if (r.length && Math.abs(r[r.length - 1][1] - a) < .01) r[r.length - 1][1] = b; else r.push([a, b]); } return r; })));
  }
  else console.log('total frames', total);
  await browser.close();
})();
