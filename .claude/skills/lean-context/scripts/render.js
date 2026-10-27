#!/usr/bin/env node
// Deterministic HTML -> video/stills. Frame-by-frame: calls window.render(t) if the page defines it,
// otherwise seeks all CSS/WAAPI animations to t. No dropped frames; renders with parallel pages.
//   node render.js page.html out.mp4|out.webm|out.gif [--fps 30] [--w 1920 --h 1080] [--dur S] [--audio a.mp3] [--workers N]
//   node render.js page.html out.png --at 2.5          (single still)
//   --sheet S.jpg: contact sheet of every scene's settled state (motion.py pages).
//   Pages exposing window.lint() (motion.py) are layout-checked first: prints WARN lines for overflow.
const { chromium } = require('playwright');
const { spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');

const [inp, out, ...rest] = process.argv.slice(2);
const opt = (k, d) => (rest.includes(k) ? rest[rest.indexOf(k) + 1] : d);
const fps = +opt('--fps', 30), W = +opt('--w', 1920), H = +opt('--h', 1080);
const url = /^https?:/.test(inp) ? inp : 'file://' + path.resolve(inp);

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: W, height: H } });
  await page.goto(url);
  await page.evaluate(() => document.fonts.ready);
  page.seek = (t) => page.evaluate((t) => {
    if (window.render) return window.render(t);
    document.getAnimations().forEach((a) => { a.pause(); a.currentTime = t * 1000; });
  }, t);
  return page;
}

(async () => {
  const browser = await chromium.launch();
  const page = await open(browser);
  const warns = await page.evaluate(() => (window.lint ? window.lint() : []));
  warns.forEach((w) => console.log('WARN ' + w));
  if (opt('--sheet')) {   // settled state of every scene -> one contact sheet
    const n = await page.evaluate(() => document.querySelectorAll('section').length);
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sheet-')), shots = [];
    for (let i = 0; i < n; i++) {
      await page.evaluate((i) => window.render(0, i), i);
      shots.push(path.join(dir, i + '.jpg'));
      await page.screenshot({ path: shots[i], type: 'jpeg', quality: 80 });
    }
    await page.evaluate(() => window.render(0));
    spawnSync('montage', [...shots, '-tile', `${Math.min(3, n)}x`, '-geometry', '400x225+4+4', '-background', '#222', opt('--sheet')]);
    fs.rmSync(dir, { recursive: true, force: true });
  }
  if (rest.includes('--lint-only')) { console.log(warns.length ? '' : 'layout ok'); return browser.close(); }
  if (/\.(png|jpe?g)$/.test(out)) {
    await page.seek(+opt('--at', 0));
    await page.screenshot({ path: out });
    return browser.close();
  }
  const dur = +opt('--dur', 0) || (await page.evaluate(() => window.DURATION || 5));
  const n = Math.round(dur * fps), k = +opt('--workers', Math.max(1, os.cpus().length));
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'frames-'));
  const pages = [page, ...(await Promise.all(Array.from({ length: k - 1 }, () => open(browser))))];
  let next = 0;
  await Promise.all(pages.map(async (p) => {
    for (let i; (i = next++) < n;) {
      await p.seek(i / fps);
      await p.screenshot({ type: 'jpeg', quality: 94, path: path.join(dir, String(i).padStart(6, '0') + '.jpg') });
    }
  }));
  await browser.close();
  const enc = out.endsWith('.gif')
    ? ['-vf', `fps=${Math.min(fps, 15)},scale=${Math.min(W, 800)}:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse`]
    : out.endsWith('.webm') ? ['-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '30', '-pix_fmt', 'yuv420p']
    : ['-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
  const audio = opt('--audio') ? ['-i', opt('--audio'), '-c:a', 'aac', '-b:a', '192k', '-shortest'] : [];
  const r = spawnSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', path.join(dir, '%06d.jpg'), ...audio, ...enc, out], { stdio: 'inherit' });
  fs.rmSync(dir, { recursive: true, force: true });
  if (r.status) throw new Error('ffmpeg exit ' + r.status);
  console.log(`rendered ${n} frames @${fps}fps ${W}x${H} with ${k} workers -> ${out}`);
})().catch((e) => { console.error(e.message); process.exit(1); });
