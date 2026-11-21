#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [page, out, find = '', width = '900', height = '1100'] = process.argv.slice(2);
if (!page || !out) { console.error('usage: shot.mjs <page.html> <out.png> [text to scroll to] [width] [height]'); process.exit(2); }
const url = page.startsWith('http') ? page : pathToFileURL(resolve(page)).href;
const chromePath = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));
const port = 20000 + Math.floor(Math.random() * 20000);
const profile = mkdtempSync(join(tmpdir(), 'ladder-shot-'));
const chrome = spawn(chromePath, ['--headless=new', '--hide-scrollbars', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
try {
  let ws;
  for (let i = 0; i < 60 && !ws; i++) {
    try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page').webSocketDebuggerUrl; } catch { await sleep(200); }
  }
  const sock = new WebSocket(ws); await new Promise(r => (sock.onopen = r));
  let id = 0; const pending = {};
  sock.onmessage = e => { const m = JSON.parse(e.data); if (pending[m.id]) { pending[m.id](m.result); delete pending[m.id]; } };
  const send = (method, params = {}) => new Promise(r => { pending[++id] = r; sock.send(JSON.stringify({ id, method, params })); });
  await send('Emulation.setDeviceMetricsOverride', { width: +width, height: +height, deviceScaleFactor: 1, mobile: +width < 600 });
  await send('Page.enable'); await send('Page.navigate', { url }); await sleep(2500);
  const expression = `(async () => {
    await document.fonts.ready;
    document.documentElement.style.scrollBehavior = 'auto';
    const needle = ${JSON.stringify(find)};
    if (needle) {
      const el = [...document.querySelectorAll('p, h2, h3, li, td')].find(e => e.textContent.includes(needle));
      if (el) el.scrollIntoView({ block: 'start' });
    }
    return true;
  })()`;
  await send('Runtime.evaluate', { expression, awaitPromise: true });
  await sleep(500);
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  writeFileSync(out, Buffer.from(shot.data, 'base64'));
  sock.close();
  console.log(out);
} finally {
  const exited = new Promise(r => chrome.once('exit', r));
  chrome.kill();
  await exited;
  try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch {}
}
