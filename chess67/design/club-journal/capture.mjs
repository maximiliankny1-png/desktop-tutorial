import { spawn } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { fileURLToPath } from 'node:url';

const root = path.dirname(fileURLToPath(import.meta.url));
const output = path.join(root, 'previews');
const edge = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const port = 9333;
await mkdir(output, { recursive: true });
const browser = spawn(edge, [
  '--headless=new','--disable-gpu','--no-first-run',`--remote-debugging-port=${port}`,
  '--remote-allow-origins=*',`--user-data-dir=${path.join(process.env.TEMP, 'chess67-capture-profile')}`,'about:blank',
], { stdio: 'ignore', windowsHide: true });

let version;
for (let tries = 0; tries < 60; tries++) {
  try { version = await fetch(`http://127.0.0.1:${port}/json/version`).then(r => r.json()); break; }
  catch { await delay(250); }
}
if (!version) throw new Error('Edge remote debugging did not start.');
const target = await fetch(`http://127.0.0.1:${port}/json/new?about:blank`, { method: 'PUT' }).then(r => r.json());
const socket = new WebSocket(target.webSocketDebuggerUrl);
await new Promise((resolve, reject) => { socket.addEventListener('open', resolve, { once: true }); socket.addEventListener('error', reject, { once: true }); });
let nextId = 0;
const pending = new Map();
const events = new Map();
socket.addEventListener('message', e => {
  const message = JSON.parse(e.data);
  if (message.id && pending.has(message.id)) {
    const item = pending.get(message.id); pending.delete(message.id);
    message.error ? item.reject(new Error(message.error.message)) : item.resolve(message.result);
  }
  if (message.method && events.has(message.method)) events.get(message.method).forEach(item => item.resolve(message.params));
});
function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => { pending.set(id, { resolve, reject }); socket.send(JSON.stringify({ id, method, params })); });
}
function event(method) {
  return new Promise(resolve => { if (!events.has(method)) events.set(method, []); events.get(method).push({ resolve }); });
}
await send('Page.enable');
await send('Runtime.enable');
const screens = ['home','play','review','courses','lesson','puzzles','settings'];
const themes = ['light','dark'];
const sizes = [
  { name: 'desktop', width: 1366, height: 820, mobile: false },
  { name: 'phone', width: 390, height: 844, mobile: true },
];
for (const screen of screens) for (const theme of themes) for (const size of sizes) {
  await send('Emulation.setDeviceMetricsOverride', {
    width: size.width, height: size.height, deviceScaleFactor: 1, mobile: size.mobile,
    screenWidth: size.width, screenHeight: size.height,
  });
  const loaded = event('Page.loadEventFired');
  const url = `${pathToFileURL(path.join(root, `${screen}.html`)).href}?theme=${theme}&preview=1`;
  await send('Page.navigate', { url });
  await loaded;
  await send('Runtime.evaluate', { expression: 'document.fonts.ready', awaitPromise: true });
  await delay(80);
  const { data } = await send('Page.captureScreenshot', { format: 'png', fromSurface: true, captureBeyondViewport: false });
  await writeFile(path.join(output, `${screen}-${size.name}-${theme}.png`), Buffer.from(data, 'base64'));
}
socket.close();
browser.kill();
console.log(`Captured 28 previews in ${output}`);

function pathToFileURL(file) {
  const normalized = file.replaceAll('\\', '/');
  return new URL(`file:///${encodeURI(normalized)}`);
}
