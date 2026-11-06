#!/usr/bin/env node
// Renders web/index.html frame by frame with Playwright and pipes the frames into ffmpeg.
//   node render.js video <spec.json> <out.mp4> [hold_seconds]   -> silent mp4 + <out>.events.json (sound cues)
//   node render.js stills <spec.json> <out_dir> 1.0,3.5         -> PNG frames
const path = require('path'), fs = require('fs'), { spawn } = require('child_process');
let pw;
try { pw = require('playwright'); } catch (e) {
  pw = require(path.join(__dirname, '..', '..', 'kit', 'node_modules', 'playwright'));
}
const [mode, specPath, out, extra] = process.argv.slice(2);
if (!mode || !specPath || !out) { console.error('usage: render.js video|stills <spec.json> <out> [hold|times]'); process.exit(1); }
const FPS = 30;

(async () => {
  const browser = await pw.chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 } });
  page.on('pageerror', e => { console.error('page error:', e.message); process.exitCode = 1; });
  await page.goto('file://' + path.join(__dirname, 'web', 'index.html'));
  const spec = JSON.parse(fs.readFileSync(specPath, 'utf8'));
  const info = await page.evaluate(s => window.setup(s), spec);
  const grab = async t => {
    const d = await page.evaluate(t => { window.renderAt(t); return document.getElementById('c').toDataURL('image/png'); }, t);
    return Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');
  };
  if (mode === 'stills') {
    fs.mkdirSync(out, { recursive: true });
    for (const t of (extra || '1,3.5').split(',').map(Number)) {
      const f = path.join(out, `still_${t.toFixed(2)}.png`); fs.writeFileSync(f, await grab(t)); console.log(f);
    }
  } else {
    const dur = info.duration + (+extra || 0), n = Math.round(dur * FPS);
    const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-i', '-',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', out], { stdio: ['pipe', 'inherit', 'inherit'] });
    for (let i = 0; i < n; i++) {
      const buf = await grab(i / FPS);
      if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
      if (i % 30 === 0) process.stdout.write(`\rframe ${i}/${n}`);
    }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    fs.writeFileSync(out + '.events.json', JSON.stringify({ duration: dur, events: info.events }));
    console.log(`\rframes ${n}/${n}`);
  }
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
