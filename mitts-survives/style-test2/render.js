// node render.js stills 1,5,7 [plain]   |   node render.js video out.mp4 [plain]
const { chromium } = require('playwright'); const { spawn } = require('child_process'); const fs = require('fs');
(async () => { const [mode, arg, plain] = process.argv.slice(2); const b = await chromium.launch({ args: ['--allow-file-access-from-files'] }); const p = await b.newPage({ viewport: { width: 1920, height: 1080 } });
  p.on('pageerror', e => console.log('[err]', e.message)); await p.goto('file://' + __dirname + '/index.html' + (plain ? '?plain=1' : '')); await p.evaluate(async () => { await window.READY; });
  if (mode === 'stills') { fs.mkdirSync(__dirname + '/stills', { recursive: true }); for (const t of arg.split(',').map(Number)) { const d = await p.evaluate(f => renderFrame(f), Math.round(t * 30)); fs.writeFileSync(`${__dirname}/stills/${plain ? 'p' : 'e'}_${t.toFixed(1)}.jpg`, Buffer.from(d.split(',')[1], 'base64')); } }
  else { const N = await p.evaluate(() => TOTAL); const ff = spawn('ffmpeg', ['-y', '-v', 'error', '-f', 'image2pipe', '-framerate', '30', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-pix_fmt', 'yuv420p', arg], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = 0; f < N; f++) { const d = await p.evaluate(f => renderFrame(f), f); if (!ff.stdin.write(Buffer.from(d.split(',')[1], 'base64'))) await new Promise(r => ff.stdin.once('drain', r)); if (f % 60 === 0) console.log(f); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  await b.close(); })();
