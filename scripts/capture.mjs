#!/usr/bin/env node
/**
 * Captura de pantalla con Chrome headless por CDP (el flag --window-size de Chrome no baja de ~500 px,
 * por eso se emula el viewport). Uso:
 *   node scripts/capture.mjs <url> <salida.png> <ancho> [alto] [--full] [--eval "js"] [--port 9333]
 */
import { spawn } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const flag = (n) => args.includes(n);
const val = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const [url, out, widthArg, heightArg] = args.filter(
  (a, i) => !a.startsWith('--') && !['--eval', '--port'].includes(args[i - 1]),
);
const width = Number(widthArg),
  height = Number(heightArg && /^\d+$/.test(heightArg) ? heightArg : 844);
const port = Number(val('--port') || 9333);
const chrome = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';

const proc = spawn(
  chrome,
  [
    '--headless=new',
    `--remote-debugging-port=${port}`,
    `--user-data-dir=${mkdtempSync(join(tmpdir(), 'mf-cap-'))}`,
    '--hide-scrollbars',
    'about:blank',
  ],
  { stdio: 'ignore' },
);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
try {
  let target;
  for (let i = 0; i < 50 && !target; i++) {
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page');
    } catch {
      await sleep(200);
    }
  }
  const ws = new WebSocket(target.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));
  let id = 0;
  const pending = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    if (d.id && pending.has(d.id)) {
      pending.get(d.id)(d);
      pending.delete(d.id);
    }
  };
  const send = (method, params = {}) =>
    new Promise((res) => {
      const i = ++id;
      pending.set(i, res);
      ws.send(JSON.stringify({ id: i, method, params }));
    });

  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: width < 600,
  });
  await send('Page.navigate', { url });
  await sleep(3500);
  const js = val('--eval');
  if (js) {
    const r = await send('Runtime.evaluate', { expression: js, awaitPromise: true });
    if (r.result?.result?.value !== undefined) console.log('eval:', r.result.result.value);
    if (r.result?.exceptionDetails) console.error(JSON.stringify(r.result.exceptionDetails));
    await sleep(1500);
  }
  if (flag('--full')) {
    const h = Math.min(6000, Math.ceil((await send('Page.getLayoutMetrics')).result.cssContentSize.height));
    await send('Emulation.setDeviceMetricsOverride', {
      width,
      height: h,
      deviceScaleFactor: 1,
      mobile: width < 600,
    });
    await sleep(1500);
  }
  const shot = await send('Page.captureScreenshot', { format: 'png' });
  if (!shot.result) throw new Error(JSON.stringify(shot.error));
  writeFileSync(out, Buffer.from(shot.result.data, 'base64'));
  console.log('ok', out);
  ws.close();
} finally {
  proc.kill();
}
