// a small driver for the Chrome on this computer: real clicks, real time, screenshots
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export async function open(port) {
  const dir = path.join(os.tmpdir(), 'site-test-' + port);
  const p = spawn(
    CHROME,
    [
      '--headless=new',
      '--disable-gpu',
      '--no-first-run',
      '--allow-file-access-from-files',
      '--remote-debugging-port=' + port,
      '--user-data-dir=' + dir,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );
  let page;
  for (let i = 0; i < 100 && !page; i++) {
    await sleep(100);
    page = await fetch(`http://127.0.0.1:${port}/json/list`)
      .then((r) => r.json())
      .then((l) => l.find((t) => t.type === 'page'))
      .catch(() => null);
  }
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const calls = new Map(),
    errors = [];
  ws.onmessage = (e) => {
    const m = JSON.parse(e.data),
      d = m.params;
    if (m.id) {
      const [ok, no] = calls.get(m.id);
      calls.delete(m.id);
      m.error ? no(Error(m.error.message)) : ok(m.result);
    } else if (m.method === 'Runtime.exceptionThrown')
      errors.push(d.exceptionDetails.exception?.description || d.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && d.type === 'error')
      errors.push(d.args.map((a) => a.value || a.description).join(' '));
    else if (m.method === 'Log.entryAdded' && d.entry.level === 'error') errors.push(d.entry.text + ' ' + (d.entry.url || ''));
  };
  const send = (method, params = {}) =>
    new Promise((ok, no) => {
      calls.set(++id, [ok, no]);
      ws.send(JSON.stringify({ id, method, params }));
    });
  for (const d of ['Page', 'Runtime', 'Log']) await send(d + '.enable');
  const ev = async (code) => {
    const r = await send('Runtime.evaluate', { expression: `(async()=>{${code}})()`, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw Error(r.exceptionDetails.exception?.description);
    return r.result.value;
  };
  return {
    send,
    ev,
    errors,
    async hour(h) {
      const d = ((h - new Date().getUTCHours() + 36) % 24) - 12;
      await send('Emulation.setTimezoneOverride', {
        timezoneId: d === 0 ? 'Etc/GMT' : 'Etc/GMT' + (d > 0 ? '-' : '+') + Math.abs(d),
      });
    },
    async go(url, W = 1440, H = 900, { mobile = false, reduce = false } = {}) {
      await send('Emulation.setDeviceMetricsOverride', { width: W, height: H, deviceScaleFactor: 1, mobile });
      await send('Emulation.setTouchEmulationEnabled', { enabled: mobile });
      await send('Emulation.setEmulatedMedia', {
        features: [
          { name: 'prefers-reduced-motion', value: reduce ? 'reduce' : 'no-preference' },
          ...(mobile ? [{ name: 'hover', value: 'none' }] : []),
        ],
      });
      await send('Page.navigate', { url: 'about:blank' });
      await send('Page.navigate', { url });
      for (let i = 0; i < 150; i++) {
        await sleep(60);
        if (
          await ev(
            `return document.readyState==='complete'&&!!document.querySelector('.hm_root')&&!document.querySelector('[data-b]')&&[...document.querySelectorAll('[data-sw] img')].every(i=>i.complete||i.loading==='lazy')`,
          ).catch(() => false)
        )
          break;
      }
      await ev('await document.fonts.ready');
      await sleep(150);
    },
    async click(x, y) {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased'])
        await send('Input.dispatchMouseEvent', {
          type,
          x,
          y,
          button: type === 'mouseMoved' ? 'none' : 'left',
          clickCount: type === 'mouseMoved' ? 0 : 1,
        });
    },
    async shot(f, clip) {
      const r = await send('Page.captureScreenshot', {
        format: 'png',
        ...(clip ? { clip: { ...clip, scale: 1 }, captureBeyondViewport: true } : {}),
      });
      fs.writeFileSync(f, Buffer.from(r.data, 'base64'));
    },
    async close() {
      await send('Browser.close').catch(() => {});
      p.kill();
      await sleep(300);
      fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); // its throw-away profile
    },
  };
}
