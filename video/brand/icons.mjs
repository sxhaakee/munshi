// node brand/icons.mjs <outDir>: Munshi ji face app icons (PWA, iOS, Android maskable)
import {openBrowser} from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const out = process.argv[2]; const here = path.dirname(new URL(import.meta.url).pathname); fs.mkdirSync(out, {recursive: true});
const b = await openBrowser('chrome', {});
const shot = async (file, s, name, transparent) => {
  const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
  const send = async (m, a) => { const r = await p._client().send(m, a); return r.value ?? r; };
  await send('Emulation.setDeviceMetricsOverride', {width: s, height: s, deviceScaleFactor: 1, mobile: false});
  if (transparent) await send('Emulation.setDefaultBackgroundColorOverride', {color: {r: 0, g: 0, b: 0, a: 0}});
  await p.goto({url: 'file://' + path.join(here, file), timeout: 30000, options: {waitUntil: 'load'}});
  await new Promise((r) => setTimeout(r, 300));
  const r = await send('Page.captureScreenshot', {format: 'png'}); fs.writeFileSync(path.join(out, name), Buffer.from(r.data, 'base64')); await p.close();
};
for (const s of [64, 192, 512]) await shot('face-icon.html', s, `face-${s}.png`, true);
await shot('face-icon-maskable.html', 512, 'face-maskable-512.png', false);
await shot('face-icon-maskable.html', 180, 'face-apple-180.png', false);
await b.close({silent: true}); console.log('done'); process.exit(0);
