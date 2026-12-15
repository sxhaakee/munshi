// Drives the workspace like a user: open /app signed in, pick a bill photo, screenshot the review.
// TOKEN=... node ui-photo.mjs <url> <image> <out.jpg> <w> <h> <mobile>
import {openBrowser} from '@remotion/renderer'; import fs from 'node:fs';
const [url, image, out, w, h, mob] = process.argv.slice(2);
const b = await openBrowser('chrome', {});
const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
const c = p._client(); const send = async (m, a) => { const r = await c.send(m, a); return r.value ?? r; };
const evalJs = async (e) => (await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true})).result?.value;
await send('Emulation.setDeviceMetricsOverride', {width: +w, height: +h, deviceScaleFactor: 1, mobile: mob === '1'});
await p.goto({url: new URL(url).origin + '/favicon.ico', timeout: 30000, options: {waitUntil: 'load'}});
await evalJs(`localStorage.setItem('munshi_token', ${JSON.stringify(process.env.TOKEN)})`);
await p.goto({url, timeout: 40000, options: {waitUntil: 'load'}});
await new Promise((r) => setTimeout(r, 4000));
const {root} = await send('DOM.getDocument', {depth: -1});
const {nodeId} = await send('DOM.querySelector', {nodeId: root.nodeId, selector: 'input[type=file][accept^="image"]'});
await send('DOM.setFileInputFiles', {nodeId, files: [image]});
for (let i = 0; i < 60 && !(await evalJs('!!document.querySelector("[role=dialog]")')); i++) await new Promise((r) => setTimeout(r, 1000));
await new Promise((r) => setTimeout(r, 800));
const r = await send('Page.captureScreenshot', {format: 'jpeg', quality: 80});
fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
await b.close({silent: true}); process.exit(0);
