import {openBrowser} from '@remotion/renderer'; import fs from 'node:fs'; import path from 'node:path';
const [file, out, w, h] = process.argv.slice(2); const here = path.dirname(new URL(import.meta.url).pathname);
const b = await openBrowser('chrome', {}); const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
const send = async (m, a) => { const r = await p._client().send(m, a); return r.value ?? r; };
await send('Emulation.setDeviceMetricsOverride', {width: +w, height: +h, deviceScaleFactor: 1, mobile: false});
await p.goto({url: 'file://' + path.join(here, file), timeout: 30000, options: {waitUntil: 'load'}});
const r = await send('Page.captureScreenshot', {format: 'jpeg', quality: 85}); fs.writeFileSync(out, Buffer.from(r.data, 'base64'));
await b.close({silent: true}); process.exit(0);
