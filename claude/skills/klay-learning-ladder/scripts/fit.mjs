#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const [page, ...widths] = process.argv.slice(2);
if (!page) { console.error('usage: fit.mjs <3-page.html> [width ...]   (default 1280 390 360)'); process.exit(2); }
const url = page.startsWith('http') ? page : pathToFileURL(resolve(page)).href;
const chromePath = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function measure(width) {
  const port = 20000 + Math.floor(Math.random() * 20000);
  const profile = mkdtempSync(join(tmpdir(), 'ladder-fit-'));
  const chrome = spawn(chromePath, ['--headless=new', `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, 'about:blank'], { stdio: 'ignore' });
  try {
    let ws;
    for (let i = 0; i < 60 && !ws; i++) {
      try { ws = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page').webSocketDebuggerUrl; } catch { await sleep(200); }
    }
    const sock = new WebSocket(ws); await new Promise(r => (sock.onopen = r));
    let id = 0; const pending = {};
    sock.onmessage = e => { const m = JSON.parse(e.data); if (pending[m.id]) { pending[m.id](m.result); delete pending[m.id]; } };
    const send = (method, params = {}) => new Promise(r => { pending[++id] = r; sock.send(JSON.stringify({ id, method, params })); });
    await send('Emulation.setDeviceMetricsOverride', { width, height: 900, deviceScaleFactor: 1, mobile: width < 600 });
    await send('Page.enable'); await send('Page.navigate', { url }); await sleep(2500);
    const expression = `(() => {
      const col = document.querySelector('section > p').getBoundingClientRect();
      const blocks = [...document.querySelectorAll('.table, figure, .lab, pre, .display-math, .toc, ul, ol, footer, header')].map(e => {
        const r = e.getBoundingClientRect();
        return { name: (e.className || e.tagName).toString().split(' ')[0], left: Math.round(r.left - col.left), right: Math.round(r.right - col.right), inner: e.scrollWidth > e.clientWidth + 1 };
      });
      return JSON.stringify({ page: document.documentElement.scrollWidth, viewport: innerWidth, column: Math.round(col.width), blocks });
    })()`;
    const r = await send('Runtime.evaluate', { expression, returnByValue: true });
    sock.close();
    return JSON.parse(r.result.value);
  } finally {
    const exited = new Promise(r => chrome.once('exit', r));
    chrome.kill();
    await exited;
    try { rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 300 }); } catch {}
  }
}

let failed = false;
for (const w of (widths.length ? widths : [1280, 390, 360]).map(Number)) {
  const m = await measure(w);
  const sideways = m.page > m.viewport;
  failed ||= sideways;
  const wide = new Map();
  for (const b of m.blocks) if (b.right > 0 || b.left < 0 || b.inner) wide.set(`${b.name} ${b.left}/${b.right}${b.inner ? ' scrolls inside' : ''}`, (wide.get(`${b.name} ${b.left}/${b.right}${b.inner ? ' scrolls inside' : ''}`) || 0) + 1);
  console.log(`${w}px  page ${m.page} / viewport ${m.viewport}${sideways ? '  SIDEWAYS SCROLL' : ''}  column ${m.column}px`);
  for (const [k, n] of wide) console.log(`  ${k}${n > 1 ? ` x${n}` : ''}`);
}
process.exit(failed ? 1 : 0);
