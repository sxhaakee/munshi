// End-to-end UI run of the workspace, like a new user: empty state -> upload -> first look -> ask -> answer.
// TOKEN=... LANG=hi node ui-chat.mjs <origin> <csv> <outPrefix> <w> <h> <mobile>
import {openBrowser} from '@remotion/renderer'; import fs from 'node:fs';
const [origin, csv, out, w, h, mob] = process.argv.slice(2);
const b = await openBrowser('chrome', {});
const p = await b.newPage({context: () => null, logLevel: 'error', indent: false, pageIndex: 0, onBrowserLog: null, onLog: () => {}});
const c = p._client(); const send = async (m, a) => { const r = await c.send(m, a); return r.value ?? r; };
const js = async (e) => (await send('Runtime.evaluate', {expression: e, returnByValue: true, awaitPromise: true})).result?.value;
const shot = async (name) => { const r = await send('Page.captureScreenshot', {format: 'jpeg', quality: 80}); fs.writeFileSync(`${out}-${name}.jpg`, Buffer.from(r.data, 'base64')); };
const wait = async (cond, ms = 90000) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (await js(cond)) return true; await new Promise((r) => setTimeout(r, 700)); } return false; };
await send('Emulation.setDeviceMetricsOverride', {width: +w, height: +h, deviceScaleFactor: 1, mobile: mob === '1'});
await p.goto({url: origin + '/favicon.ico', timeout: 30000, options: {waitUntil: 'load'}});
await js(`localStorage.setItem('munshi_token', ${JSON.stringify(process.env.TOKEN)}); localStorage.setItem('munshi_lang', ${JSON.stringify(process.env.LANG_CODE || 'en')})`);
await p.goto({url: origin + '/app', timeout: 40000, options: {waitUntil: 'load'}});
await wait('!!document.querySelector("textarea")', 30000); await new Promise((r) => setTimeout(r, 1500));
await shot('1-empty');
const {root} = await send('DOM.getDocument', {depth: -1});
const {nodeId} = await send('DOM.querySelector', {nodeId: root.nodeId, selector: 'input[type=file][accept=".csv,.xlsx"]'});
await send('DOM.setFileInputFiles', {nodeId, files: [csv]});
console.log('first look:', await wait('!!document.querySelector(".ledger-card .eyebrow")', 60000));
await new Promise((r) => setTimeout(r, 800)); await shot('2-firstlook');
// tap the first suggested question
await js(`[...document.querySelectorAll('.ledger-card button')].find(b => b.textContent.trim().length > 5)?.click()`);
const ok = await wait('[...document.querySelectorAll("p")].some(p => /✓/.test(p.textContent) && p.closest(".border-zari\\/45")) && !document.querySelector(".motion-safe\\:animate-pulse")', 120000);
console.log('answered:', ok);
await new Promise((r) => setTimeout(r, 1200)); await shot('3-answer');
console.log('overflow', await js('[document.documentElement.scrollWidth, innerWidth]'));
await b.close({silent: true}); process.exit(0);
