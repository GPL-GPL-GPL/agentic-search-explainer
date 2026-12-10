// CDP screenshot driver: real time, real scrolls, optional JS before capture.
// usage: node shoot.mjs <url> <outPng> [scrollToSelector] [preScript] [w] [h]
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [url, out, sel = '', pre = '', w = '1600', h = '900'] = process.argv.slice(2);
const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const port = 9333 + Math.floor(Math.random() * 200);
const profile = mkdtempSync(join(tmpdir(), 'cdp-'));

const chrome = spawn(CHROME, [
  '--headless=new', '--disable-gpu-sandbox', '--use-angle=swiftshader',
  `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`,
  `--window-size=${w},${h}`, '--force-device-scale-factor=1', '--hide-scrollbars',
  'about:blank'
], { stdio: 'ignore' });

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function getWsUrl() {
  for (let i = 0; i < 50; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${port}/json`);
      const tabs = await res.json();
      const page = tabs.find(t => t.type === 'page');
      if (page) return page.webSocketDebuggerUrl;
    } catch {}
    await sleep(200);
  }
  throw new Error('chrome did not expose CDP');
}

const ws = new WebSocket(await getWsUrl());
await new Promise(r => ws.onopen = r);
let id = 0;
const pend = new Map();
ws.onmessage = ev => {
  const m = JSON.parse(ev.data);
  if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
};
const send = (method, params = {}) => new Promise(res => {
  const mid = ++id;
  pend.set(mid, res);
  ws.send(JSON.stringify({ id: mid, method, params }));
});

await send('Page.enable');
await send('Emulation.setDeviceMetricsOverride', { width: +w, height: +h, deviceScaleFactor: 1, mobile: false });
await send('Page.navigate', { url });
await sleep(7000); // real time: CDN modules, fonts, first frames

if (sel) {
  await send('Runtime.evaluate', { expression:
    `document.documentElement.style.scrollBehavior='auto';
     const el = document.querySelector(${JSON.stringify(sel)});
     if (el) scrollTo(0, el.offsetTop - 40);` });
  await sleep(3500); // scene flight + chip spawns
}
if (pre) {
  await send('Runtime.evaluate', { expression: pre, awaitPromise: true });
  await sleep(500);
}

const shot = await send('Page.captureScreenshot', { format: 'png' });
writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
ws.close();
chrome.kill();
console.log('wrote', out);
