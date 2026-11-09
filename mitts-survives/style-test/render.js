// node render.js stills 0.5,1.5,...   -> stills/s_<t>.jpg
// node render.js video silent.mp4     -> 1080x1920 30 fps silent mp4
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
(async () => {
  const mode = process.argv[2];
  const browser = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => console.log('[err]', e.message));
  await page.goto('file://' + __dirname + '/index.html');
  await page.evaluate(async () => { await window.READY; });
  if (mode === 'stills') {
    fs.mkdirSync(__dirname + '/stills', { recursive: true });
    for (const t of process.argv[3].split(',').map(Number)) {
      const d = await page.evaluate(f => { renderFrame(f); return grab(.9); }, Math.round(t * 30));
      fs.writeFileSync(`${__dirname}/stills/s_${t.toFixed(2).padStart(5, '0')}.jpg`, Buffer.from(d.split(',')[1], 'base64'));
    }
  } else {
    const total = await page.evaluate(() => TOTAL_FRAMES);
    const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'slow', '-crf', '15', '-pix_fmt', 'yuv420p', '-r', '30', process.argv[3]], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < total; f++) {
      const d = await page.evaluate(f => { renderFrame(f); return grab(.96); }, f);
      if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r));
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  await browser.close();
})();
