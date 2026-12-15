// Renders the favicon set and the Open Graph card from HTML with real brand fonts.
// node brand/render.mjs <outDir>
import {openBrowser} from '@remotion/renderer';
import fs from 'node:fs';
import path from 'node:path';
const out = process.argv[2];
const here = path.dirname(new URL(import.meta.url).pathname);
fs.mkdirSync(out, {recursive: true});
const b = await openBrowser('chrome', {});
const send = async (p, m, a) => { const r = await p._client().send(m, a); return r.value ?? r; };
const shot = async (file, w, h, name, {transparent = false, bg = null, type = 'png'} = {}) => {
  const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
  await send(p, 'Emulation.setDeviceMetricsOverride', {width: w, height: h, deviceScaleFactor: 1, mobile: false});
  if (transparent) await send(p, 'Emulation.setDefaultBackgroundColorOverride', {color: {r: 0, g: 0, b: 0, a: 0}});
  await p.goto({url: 'file://' + path.join(here, file), timeout: 30000, options: {waitUntil: 'load'}});
  if (bg) await send(p, 'Runtime.evaluate', {expression: `document.body.style.background='${bg}'`});
  await send(p, 'Runtime.evaluate', {expression: 'document.fonts.ready', awaitPromise: true});
  await new Promise((r) => setTimeout(r, 400));
  const r = await send(p, 'Page.captureScreenshot', {format: type, ...(type === 'jpeg' ? {quality: 88} : {})});
  fs.writeFileSync(path.join(out, name), Buffer.from(r.data, 'base64'));
  await p.close();
};
await shot('og.html', 1200, 630, 'opengraph-image.jpg', {type: 'jpeg'});
for (const s of [32, 48, 192, 512]) await shot('icon.html', s, s, `icon-${s}.png`, {transparent: true});
await shot('icon.html', 180, 180, 'apple-icon.png', {bg: '#F3E9D7'});
await shot('icon.html', 512, 512, 'icon-maskable-512.png', {bg: '#F3E9D7'});
await b.close({silent: true});
console.log('done', fs.readdirSync(out).join(' '));
process.exit(0);
