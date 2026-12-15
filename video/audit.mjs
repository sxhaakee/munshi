// Layout audit: real mobile/desktop emulation, scrolls like a person, screenshots each viewport.
// node audit.mjs <outDir> <url> <w> <h> <mobile:0|1> [steps]
import {openBrowser} from '@remotion/renderer';
import fs from 'node:fs';
const [outDir, url, w, h, mob, stepsArg] = process.argv.slice(2);
fs.mkdirSync(outDir, {recursive: true});
const b = await openBrowser('chrome', {});
const kill = setTimeout(() => { console.log('TIMEOUT'); process.exit(2); }, 240000);
const send = async (p, m, a) => { const r = await p._client().send(m, a); return r.value ?? r; };
try {
  const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
  await send(p, 'Emulation.setDeviceMetricsOverride', {width: +w, height: +h, deviceScaleFactor: 1, mobile: mob === '1'});
  if (mob === '1') await send(p, 'Emulation.setTouchEmulationEnabled', {enabled: true});
  if (process.env.TOKEN) {
    // signed-in audit: put the session token in localStorage on the same origin first
    await p.goto({url: new URL(url).origin + '/favicon.ico', timeout: 40000, options: {waitUntil: 'load'}});
    await send(p, 'Runtime.evaluate', {expression: `localStorage.setItem('munshi_token', ${JSON.stringify(process.env.TOKEN)})`});
  }
  await p.goto({url, timeout: 40000, options: {waitUntil: 'load'}});
  await new Promise((r) => setTimeout(r, 3000));
  const H = (await send(p, 'Runtime.evaluate', {expression: 'document.documentElement.scrollHeight', returnByValue: true})).result.value;
  const sw = (await send(p, 'Runtime.evaluate', {expression: '[document.documentElement.scrollWidth, innerWidth]', returnByValue: true})).result.value;
  console.log('page height', H, 'scrollWidth/innerWidth', sw);
  const step = Math.round(+h * 0.85);
  const n = Math.min(+(stepsArg || 99), Math.ceil(H / step));
  for (let i = 0; i < n; i++) {
    // scroll in small increments so scroll-triggered animations fire naturally
    const target = i * step;
    for (let y = Math.max(0, target - step); y <= target; y += 120) {
      await send(p, 'Runtime.evaluate', {expression: `window.scrollTo(0, ${y})`});
      await new Promise((r) => setTimeout(r, 60));
    }
    await new Promise((r) => setTimeout(r, 1600));
    const r = await send(p, 'Page.captureScreenshot', {format: 'jpeg', quality: 70});
    fs.writeFileSync(`${outDir}/s${String(i).padStart(2, '0')}.jpg`, Buffer.from(r.data, 'base64'));
  }
  console.log('shots', n);
} catch (e) { console.log('ERR', e.message); }
clearTimeout(kill); await b.close({silent: true}).catch(() => {}); process.exit(0);
