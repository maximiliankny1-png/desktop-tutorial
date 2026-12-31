// node tools/trailer_render.js plan.json out.mp4 [workers]  -> silent 1080x1920 trailer video (frames from tools/trailer.html)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path'), { spawn, execFileSync } = require('child_process');
const plan = JSON.parse(fs.readFileSync(process.argv[2])), OUT = path.resolve(process.argv[3]), NW = +(process.argv[4] || 4);
(async () => { const b = await chromium.launch({ args: ['--allow-file-access-from-files'] });
  const probe = await b.newPage(); await probe.goto('file://' + path.resolve(__dirname, 'promo.html')); await probe.evaluate(async () => { await window.READY; await document.fonts.load('100px Anton'); });
  const N = await probe.evaluate(p => window.setPlan(p), plan); await probe.close();
  const per = 180, NC = Math.ceil(N / per), parts = []; let next = +(process.env.FROM || 0); /* FROM = first 3 s chunk to draw, for redoing only an ending */ // small chunks in a queue, so slow shots don't leave workers idle
  await Promise.all([...Array(NW).keys()].map(async w => { const p = await b.newPage(); p.on('pageerror', e => console.log('[err]', e.message)); await p.goto('file://' + path.resolve(__dirname, 'promo.html'));
    await p.evaluate(async pl => { await window.READY; await document.fonts.load('100px Anton'); await document.fonts.load('italic 700 40px Poppins'); window.setPlan(pl); }, plan);
    while (next < NC) { const k = next++, f0 = k * per, f1 = Math.min(N, f0 + per), part = OUT + `.part${k}.mp4`; parts[k] = part;
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(plan.fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', part]);
    for (let n = f0; n < f1; n++) { const d = await p.evaluate(n => window.drawOut(n), n); const buf = Buffer.from(d.split(',')[1], 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log(`chunk ${k + 1}/${NC}`); }
    await p.close(); }));
  await b.close();
  fs.writeFileSync(OUT + '.list', parts.filter(Boolean).map(f => `file '${f}'`).join('\n'));
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', OUT + '.list', '-c', 'copy', OUT]); parts.forEach(f => f && fs.unlinkSync(f)); fs.unlinkSync(OUT + '.list');
  console.log('done', N, 'frames'); })();
