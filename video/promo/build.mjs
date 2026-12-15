// Munshi LinkedIn promo: one HyperFrames composition timed to the Hindi voiceover.
// usage: node build.mjs [--render] [--w 1080 --h 1350] [--out out/promo-4x5.mp4] [--quality draft|looks]
// Reads out/timeline.json (vo.py), writes hf/stage/index.html, renders silent video; mix.py adds audio.
import fs from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const HERE = import.meta.dirname;
const arg = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const W = +arg('--w', 1080), H = +arg('--h', 1350);
const OUTFILE = path.resolve(HERE, arg('--out', `out/promo-${W}x${H}.mp4`));
const QUALITY = arg('--quality', 'looks');
const TL = JSON.parse(fs.readFileSync(path.join(HERE, 'out/timeline.json'), 'utf8'));
const L = Object.fromEntries(TL.lines.map((l) => [l.id, l]));
const DUR = +(TL.duration + 2.2).toFixed(2);
const wide = W > H;

// time of the k-th word of a line (0-based), or a fraction through the line
const w = (lid, k) => TL.words.filter((x) => x.line === lid)[k].start;
const at = (lid, f) => +(L[lid].start + (L[lid].end - L[lid].start) * f).toFixed(3);

// English captions: split each line into clauses, timed by length
const caps = [];
for (const l of TL.lines) {
  const raw = l.en.split(/(?<=[.?!:])\s+/);
  const parts = [];
  for (const p of raw) { if (parts.length && parts[parts.length - 1].length < 30) parts[parts.length - 1] += ' ' + p; else parts.push(p); }
  const total = parts.reduce((a, p) => a + p.length, 0);
  let t = l.start;
  for (const p of parts) { const d = (l.end - l.start) * p.length / total; caps.push({t: +t.toFixed(3), e: +(t + d).toFixed(3), text: p}); t += d; }
}

// scene boundaries (cuts land just before each line)
const CUT = {pain: L.pain.start - 0.12, meet: L.meet.start - 0.12, answer: L.answer.start - 0.12, trust: L.trust.start - 0.12, cta: L.cta.start - 0.12};

const sfx = []; // {t, f, v}
const S = (t, f, v = 1) => sfx.push({t: +t.toFixed(3), f, v});

const CITY = [['Bengaluru', 324042], ['Mangaluru', 232459], ['Kochi', 149897], ['Udupi', 122205], ['Mysuru', 117867], ['Panaji', 82744]];
const ITEMS = ['Rice 5kg', 'Toor Dal', 'Atta 10kg', 'Coconut Oil', 'Jaggery', 'Filter Coffee', 'Cashews'];
const CITIES = ['Mangaluru', 'Udupi', 'Mysuru', 'Bengaluru', 'Kochi', 'Panaji'];
const grid = [['Date', 'Item', 'City', 'Qty', 'Rate', 'Amount']].concat(Array.from({length: 13}, (_, r) => {
  const q = ((r * 37) % 9) + 1, rate = [340, 165, 420, 240, 90, 210, 980][r % 7];
  return [String((r % 28) + 1).padStart(2, '0') + '/10', ITEMS[r % 7], CITIES[(r * 5) % 6], q, rate, (q * rate).toLocaleString('en-IN')];
}));

const fontsCss = fs.readFileSync(path.join(HERE, 'hf/assets/fonts/fonts-local.css'), 'utf8');
const sc = wide ? H / 1350 : 1; // scale the 4:5 design into 16:9 height

const html = `<!doctype html><html lang="hi"><head><meta charset="UTF-8"/>
<meta name="viewport" content="width=${W}, height=${H}"/>
<script src="assets/js/gsap.min.js"></script>
<style>
${fontsCss}
:root{--khadi:#F6EFE3;--deep:#EDE2CF;--ink:#1F1A17;--soft:#5B5048;--sindoor:#B3261E;--haldi:#E3A018;--neel:#23395B;--mor:#0F6E6E;--zari:#C9A227;--ivory:#FFFBF2}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:${W}px;height:${H}px;overflow:hidden;background:#E9CDA2}
#root{position:relative;width:${W}px;height:${H}px;overflow:hidden;font-family:'Inter',sans-serif;color:var(--ink)}
#frame{position:absolute;left:${wide ? (W - 1080 * sc) / 2 : 0}px;top:0;width:1080px;height:1350px;transform-origin:0 0;transform:scale(${sc});overflow:hidden}
.scene{position:absolute;inset:0;overflow:hidden;visibility:hidden}
.paper{background:var(--khadi) url(assets/img/khadi-tile.jpg);background-size:400px}
.fill{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.serif{font-family:'Fraunces',serif;font-weight:700;letter-spacing:-0.02em}
.deva{font-family:'Tiro Devanagari Hindi',serif}
.mono{font-family:'JetBrains Mono',monospace;font-weight:600;letter-spacing:.12em;text-transform:uppercase}
.w{display:inline-block}
.hl{background:linear-gradient(var(--haldi),var(--haldi)) no-repeat 0 85%/0% 40%;padding:0 .08em}
.slip{background:var(--ivory);border:1.5px solid rgba(31,26,23,.8);border-radius:3px;box-shadow:0 18px 40px -22px rgba(31,26,23,.45)}
.stamp{display:inline-block;border:5px solid var(--sindoor);color:var(--sindoor);border-radius:8px;padding:10px 22px;font-family:'JetBrains Mono',monospace;font-weight:600;letter-spacing:.16em;text-transform:uppercase}
.cap{position:absolute;left:60px;right:60px;bottom:64px;text-align:center;font-family:'Inter';font-weight:700;font-size:34px;line-height:1.3;color:var(--ink);visibility:hidden}
.cap span{background:rgba(255,251,242,.94);box-decoration-break:clone;-webkit-box-decoration-break:clone;padding:6px 14px;border-radius:3px}
.grain{position:absolute;inset:0;pointer-events:none;opacity:.07;mix-blend-mode:multiply;background-image:radial-gradient(#000 .6px,transparent .7px);background-size:3px 3px}
#wipe{position:absolute;inset:-10%;background:var(--sindoor);z-index:50}
</style></head><body>
<div id="root" data-composition-id="munshi-promo" data-start="0" data-duration="${DUR}" data-width="${W}" data-height="${H}">
${wide ? `<div class="fill paper"></div><img class="fill" src="assets/img/marigold-flatlay.webp" style="opacity:.55;filter:blur(2px)"/>` : ''}
<div id="frame">

<!-- 1 HOOK -->
<section class="scene" id="s1">
  <div id="hookCam" class="fill" style="transform-origin:72% 34%"><img class="fill" src="assets/img/hero.webp" style="object-position:72% 50%"/></div>
  <div class="fill" style="background:linear-gradient(90deg,rgba(240,220,184,.97) 0%,rgba(240,220,184,.9) 34%,rgba(240,220,184,.45) 50%,transparent 62%)"></div>
  <div style="position:absolute;left:60px;width:520px;top:250px">
    <div id="hook1" class="deva" style="font-size:52px;color:var(--soft)">${L.hook.hi.split(' ').slice(0, 3).map((x) => `<span class="w">${x}&nbsp;</span>`).join('')}</div>
    <div id="hook2" class="deva" style="font-size:112px;line-height:1.08;color:var(--neel);margin-top:14px"><span class="w">लाल&nbsp;</span><span class="w">बही</span></div>
    <div id="hook3" class="deva" style="font-size:96px;line-height:1.1;color:var(--sindoor)"><span class="w hl" id="baat">बात</span><span class="w">&nbsp;करने&nbsp;</span><span class="w">लगे?</span></div>
  </div>
  <div id="flame" style="position:absolute;left:43%;top:63%;width:220px;height:220px;margin:-110px;border-radius:50%;background:radial-gradient(circle,rgba(255,214,120,.8),rgba(255,170,60,.25) 40%,transparent 70%);mix-blend-mode:screen"></div>
</section>

<!-- 2 PAIN -->
<section class="scene paper" id="s2">
  <div id="gridWrap" data-layout-ignore style="position:absolute;left:-40px;right:-40px;top:240px;transform-origin:50% 40%">
    <div class="slip" style="margin:0 60px;padding:0;overflow:hidden">
      <div style="display:flex;gap:6px;padding:14px 18px;background:var(--deep);border-bottom:1.5px solid rgba(31,26,23,.4)">
        ${Array.from({length: 7}, (_, i) => `<span class="mono" style="font-size:24px;padding:6px 12px;border:1.5px solid rgba(31,26,23,.35);border-radius:3px;background:${i === 0 ? 'var(--ivory)' : 'transparent'}">Sheet<b class="tabn">${i + 1}</b></span>`).join('')}
      </div>
      <table id="sheet" style="width:100%;border-collapse:collapse;font-family:'JetBrains Mono';font-size:24px">
        ${grid.map((row, r) => `<tr>${row.map((v) => `<td style="border:1px solid rgba(31,26,23,.14);padding:12px 10px;${r === 0 ? 'background:#F3E6CC;font-weight:600' : ''}">${v}</td>`).join('')}</tr>`).join('')}
      </table>
    </div>
  </div>
  <div id="sheetCount" class="stamp" style="position:absolute;right:80px;top:120px;font-size:44px;transform:rotate(-6deg)"><span id="nSheets">1</span> SHEETS</div>
  <div id="painQ" style="position:absolute;left:60px;right:60px;top:520px;text-align:center;visibility:hidden">
    <div class="slip" style="display:inline-block;padding:40px 46px">
      <div class="deva" style="font-size:84px;line-height:1.15;color:var(--neel)">सबसे ज़्यादा<br/><span class="hl" id="kyaBika">क्या बिका?</span></div>
    </div>
  </div>
  <div id="magnifier" style="position:absolute;left:120px;top:700px;width:150px;height:150px;border:12px solid var(--ink);border-radius:50%;box-shadow:0 0 0 6px rgba(255,251,242,.6) inset">
    <div style="position:absolute;right:-70px;bottom:-60px;width:90px;height:22px;background:var(--ink);transform:rotate(45deg);border-radius:6px"></div>
  </div>
  <div id="dusk" class="fill" style="background:linear-gradient(180deg,#23395B,#7a3b2a);opacity:0"></div>
  <div id="clock" style="position:absolute;left:50%;top:470px;width:380px;height:380px;margin-left:-190px;border-radius:50%;background:var(--ivory);border:10px solid var(--ink);visibility:hidden">
    <div id="hrHand" style="position:absolute;left:50%;top:50%;width:14px;height:120px;margin-left:-7px;background:var(--ink);transform-origin:50% 100%;transform:translateY(-100%) rotate(0deg);border-radius:7px"></div>
    <div id="minHand" style="position:absolute;left:50%;top:50%;width:8px;height:160px;margin-left:-4px;background:var(--sindoor);transform-origin:50% 100%;transform:translateY(-100%) rotate(0deg);border-radius:4px"></div>
  </div>
  <div id="shaam" class="deva" style="position:absolute;left:0;right:0;top:920px;text-align:center;font-size:92px;color:var(--khadi);visibility:hidden">शाम हो जाती है।</div>
</section>

<!-- 3 MEET -->
<section class="scene paper" id="s3">
  <img id="namaste" src="assets/img/munshi-namaste.webp" style="position:absolute;left:90px;bottom:190px;height:820px"/>
  <div id="nameStamp" class="stamp deva" style="position:absolute;right:90px;top:170px;font-family:'Tiro Devanagari Hindi';font-size:120px;letter-spacing:0;padding:10px 40px;transform:rotate(-8deg)">मुंशी</div>
  <div id="meetEn" class="serif" style="position:absolute;right:90px;top:360px;font-size:64px;color:var(--neel)">Munshi ji</div>
  <div id="xlsx" class="slip" style="position:absolute;right:80px;top:520px;width:430px;padding:26px 28px">
    <div style="display:flex;gap:18px;align-items:center">
      <div class="mono" style="font-size:26px;color:var(--mor);border:2px solid var(--mor);padding:10px 12px;border-radius:3px">.XLSX</div>
      <div><div style="font-family:'JetBrains Mono';font-size:24px;font-weight:600">sales_2026.xlsx</div><div style="font-size:24px;color:var(--soft);margin-top:4px">1,600 rows · PII masked</div></div>
    </div>
    <div style="height:10px;background:var(--deep);border-radius:5px;margin-top:20px;overflow:hidden"><div id="upbar" style="height:100%;width:0;background:var(--mor)"></div></div>
  </div>
  <div id="langs" style="position:absolute;right:80px;top:780px;display:flex;flex-direction:column;align-items:flex-end;gap:22px">
    <div class="lang slip deva" style="font-size:54px;padding:14px 30px">हिंदी</div>
    <div class="lang slip serif" style="font-size:52px;padding:14px 30px">English</div>
    <div class="lang slip serif" style="font-size:52px;padding:14px 30px;color:var(--sindoor)">Hinglish</div>
  </div>
</section>

<!-- 4 ANSWER -->
<section class="scene paper" id="s4">
  <div id="ansCam" style="position:absolute;inset:0;transform-origin:50% 62%">
    <div class="slip" style="position:absolute;left:60px;right:60px;top:110px;padding:30px 34px">
      <div class="mono" style="font-size:24px;color:var(--mor)">Munshi · demo data</div>
      <div style="margin-top:16px;background:var(--sindoor);color:var(--ivory);font-size:38px;font-weight:600;padding:22px 26px;border-radius:3px;min-height:96px"><span id="typed"></span><span id="caret">▍</span></div>
      <div id="steps" style="margin-top:22px;display:grid;grid-template-columns:1fr 1fr;gap:12px">
        ${['Finding tables', 'Writing SQL', 'Safety check ✓', 'Running query'].map((s, i) => `<div class="step" style="display:flex;justify-content:space-between;font-size:26px;border:1.5px solid rgba(31,26,23,.25);padding:12px 16px;border-radius:3px"><span>${s}</span><span class="mono" style="font-size:24px;color:var(--soft)">${[38, 412, 4, 23][i]} ms</span></div>`).join('')}
      </div>
    </div>
    <div class="slip" style="position:absolute;left:60px;right:60px;top:590px;padding:30px 34px 22px">
      <div style="display:flex;justify-content:space-between;align-items:baseline">
        <div class="mono" style="font-size:24px;color:var(--mor)">Revenue by city · 2026</div>
        <div id="bigNum" class="serif" style="font-size:58px;color:var(--mor)">₹0</div>
      </div>
      <div id="bars" style="display:flex;align-items:flex-end;gap:22px;height:300px;margin-top:20px;border-bottom:3px solid var(--ink)">
        ${CITY.map(([c, v], i) => `<div style="flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%"><div class="bar" style="width:100%;height:${(v / 340000) * 100}%;background:${i === 0 ? 'var(--mor)' : '#8DB8B5'};transform-origin:50% 100%;border-radius:4px 4px 0 0"></div></div>`).join('')}
      </div>
      <div style="display:flex;gap:22px;margin-top:10px">
        ${CITY.map(([c], i) => `<div style="flex:1;text-align:center;font-size:27px;${i === 0 ? 'font-weight:700' : 'color:var(--soft)'}"><span ${i === 0 ? 'id="blr" class="hl"' : ''}>${c}</span></div>`).join('')}
      </div>
      <div id="sql" style="margin-top:20px;background:var(--ink);color:#EADFC9;font-family:'JetBrains Mono';font-size:22px;padding:16px 18px;border-radius:3px"><b style="color:var(--haldi)">SELECT</b> city, SUM(revenue) <b style="color:var(--haldi)">FROM</b> sales … <b style="color:#8FD3C6">✓ read-only</b></div>
    </div>
  </div>
</section>

<!-- 5 TRUST -->
<section class="scene paper" id="s5">
  <img id="keys" src="assets/img/munshi-keys.webp" style="position:absolute;left:-30px;bottom:0;width:640px"/>
  <div id="readonly" class="stamp" style="position:absolute;left:70px;top:130px;font-size:60px;transform:rotate(-7deg)">Read-only</div>
  <div style="position:absolute;right:60px;top:300px;width:470px;display:flex;flex-direction:column;gap:26px">
    ${[['Phone', '+91 98•• ••• •12'], ['Email', 'asha@••••.in'], ['Aadhaar', '•••• •••• 4821']].map(([k, v]) => `<div class="pii slip" style="position:relative;padding:22px 26px"><div class="mono" style="font-size:24px;color:var(--soft)">${k}</div><div class="piiv" style="font-family:'JetBrains Mono';font-size:34px;font-weight:600;margin-top:6px">${v}</div><div class="strike" style="position:absolute;left:18px;right:18px;top:54%;height:6px;background:var(--sindoor)"></div></div>`).join('')}
    <div id="aiNo" class="deva" style="font-size:52px;color:var(--sindoor);text-align:right;margin-top:6px">एआई से छुपा।</div>
  </div>
</section>

<!-- 6 CTA -->
<section class="scene" id="s6">
  <div id="ctaCam" class="fill"><img class="fill" src="assets/img/marigold-flatlay.webp"/></div>
  <svg id="rangoli" viewBox="-100 -100 200 200" style="position:absolute;left:50%;top:44%;width:860px;height:860px;margin:-430px 0 0 -430px;opacity:.85">
    ${Array.from({length: 16}, (_, i) => `<ellipse class="pet" cx="0" cy="-58" rx="13" ry="30" transform="rotate(${i * 22.5})" fill="none" stroke="${['#B3261E', '#E3A018', '#0F6E6E', '#F28C28'][i % 4]}" stroke-width="2.4" pathLength="1"/>`).join('')}
    <circle class="pet" r="36" fill="none" stroke="#23395B" stroke-width="2" pathLength="1"/><circle class="pet" r="86" fill="none" stroke="#C9A227" stroke-width="1.6" pathLength="1"/>
  </svg>
  <div style="position:absolute;left:0;right:0;top:330px;text-align:center">
    <div style="display:inline-block;background:radial-gradient(ellipse,rgba(246,239,227,.96) 55%,rgba(246,239,227,0) 72%);padding:70px 120px">
      <div id="free50" class="deva" style="font-size:96px;color:var(--sindoor)">50 सवाल मुफ़्त</div>
      <div id="logo" class="serif" style="font-size:120px;color:var(--ink);margin-top:10px">Munshi</div>
      <div id="tag" class="deva" style="font-size:54px;color:var(--neel);margin-top:8px">हिसाब-किताब, बिना सर-दर्द।</div>
      <div id="link" class="mono" style="font-size:32px;color:var(--soft);margin-top:30px">Link in comments</div>
    </div>
  </div>
</section>

${caps.map((c, i) => `<div class="cap" id="cap${i}"><span>${c.text}</span></div>`).join('')}
<div id="wipe"></div>
</div>
<div class="grain"></div>
</div>
<script>
window.__timelines = window.__timelines || {};
const tl = gsap.timeline({paused: true});
const $ = (s) => document.querySelector(s), $$ = (s) => [...document.querySelectorAll(s)];
const show = (s, t) => tl.set(s, {autoAlpha: 1}, t), hide = (s, t) => tl.set(s, {autoAlpha: 0}, t);
const countTo = (sel, a, b, t0, d, fmt, steps = 36) => { for (let k = 0; k <= steps; k++) { const p = 1 - Math.pow(1 - k / steps, 3); tl.set(sel, {textContent: fmt(Math.round(a + (b - a) * p))}, t0 + d * k / steps); } };
const inr = (n) => '₹' + n.toLocaleString('en-IN');
tl.set('#wipe', {xPercent: -120, skewX: -12}, 0);
tl.set('.strike', {scaleX: 0, transformOrigin: '0% 50%'}, 0);
const wipe = (t) => { tl.set('#wipe', {xPercent: -120}, t - 0.22).to('#wipe', {xPercent: 0, duration: 0.2, ease: 'power3.in'}, t - 0.22).to('#wipe', {xPercent: 120, duration: 0.24, ease: 'power3.out'}, t); };

// captions
${JSON.stringify(caps)}.forEach((c, i) => { show('#cap' + i, c.t); hide('#cap' + i, c.e); tl.from('#cap' + i + ' span', {y: 14, opacity: 0, duration: 0.18}, c.t); });

// 1 HOOK
show('#s1', 0);
tl.fromTo('#hookCam', {scale: 1.3}, {scale: 1.0, duration: ${(CUT.pain).toFixed(2)}, ease: 'power2.out'}, 0);
tl.from('#hook1 .w', {y: 50, opacity: 0, stagger: 0.12, duration: 0.35, ease: 'back.out(2)'}, ${L.hook.start});
tl.from('#hook2 .w', {y: 90, opacity: 0, scale: 1.3, stagger: 0.14, duration: 0.4, ease: 'back.out(2.2)'}, ${w('hook', 3)});
tl.from('#hook3 .w', {y: 70, opacity: 0, stagger: 0.12, duration: 0.35, ease: 'back.out(2)'}, ${w('hook', 6)});
tl.to('#baat', {backgroundSize: '100% 40%', duration: 0.3}, ${w('hook', 6)});
for (let k = 0; k < 14; k++) tl.to('#flame', {opacity: k % 2 ? 0.55 : 0.95, scale: k % 2 ? 0.92 : 1.08, duration: 0.18}, k * 0.26);
hide('#s1', ${CUT.pain});

// 2 PAIN
show('#s2', ${CUT.pain}); wipe(${CUT.pain});
tl.from('#gridWrap', {scale: 1.25, rotation: -2, duration: 0.6, ease: 'power3.out'}, ${CUT.pain});
countTo('#nSheets', 1, 20, ${w('pain', 6)}, 1.0, (n) => n);
for (let k = 0; k < 7; k++) tl.set('.tabn', {textContent: (i) => Math.min(20, k * 2 + i + 1)}, ${w('pain', 6)} + k * 0.14);
tl.from('#sheetCount', {scale: 2.4, opacity: 0, duration: 0.28, ease: 'power4.in'}, ${w('pain', 6)});
tl.to('#gridWrap', {x: 6, yoyo: true, repeat: 5, duration: 0.05}, ${w('pain', 7)});
tl.to('#gridWrap', {opacity: 0.22, filter: 'blur(5px)', duration: 0.3}, ${w('pain', 14)});
show('#painQ', ${w('pain', 14)}); tl.from('#painQ', {scale: 0.6, opacity: 0, duration: 0.35, ease: 'back.out(2)'}, ${w('pain', 14)});
tl.to('#kyaBika', {backgroundSize: '100% 40%', duration: 0.3}, ${w('pain', 16)});
tl.fromTo('#magnifier', {x: 0, y: 0}, {keyframes: [{x: 640, y: -80}, {x: 280, y: 240}, {x: 760, y: 330}], duration: 3.2, ease: 'sine.inOut'}, ${w('pain', 8)});
hide('#magnifier', ${w('pain', 18)}); hide('#painQ', ${w('pain', 18)}); hide('#gridWrap', ${w('pain', 18)}); hide('#sheetCount', ${w('pain', 18)});
tl.to('#dusk', {opacity: 1, duration: 0.6}, ${w('pain', 18)});
show('#clock', ${w('pain', 18)}); tl.from('#clock', {scale: 0.3, opacity: 0, duration: 0.4, ease: 'back.out(1.8)'}, ${w('pain', 18)});
tl.to('#minHand', {rotation: 1440, duration: 2.2, ease: 'power2.inOut'}, ${w('pain', 18)});
tl.to('#hrHand', {rotation: 120, duration: 2.2, ease: 'power2.inOut'}, ${w('pain', 18)});
show('#shaam', ${w('pain', 20)}); tl.from('#shaam', {y: 60, opacity: 0, duration: 0.4}, ${w('pain', 20)});
hide('#s2', ${CUT.meet});

// 3 MEET
show('#s3', ${CUT.meet}); wipe(${CUT.meet});
tl.from('#namaste', {y: 300, opacity: 0, duration: 0.7, ease: 'power3.out'}, ${CUT.meet});
tl.from('#nameStamp', {scale: 2.6, opacity: 0, rotation: -20, duration: 0.3, ease: 'power4.in'}, ${w('meet', 2)});
tl.from('#meetEn', {x: 60, opacity: 0, duration: 0.35}, ${w('meet', 3)});
tl.from('#xlsx', {x: 520, rotation: 6, duration: 0.55, ease: 'back.out(1.6)'}, ${w('meet', 7)});
tl.to('#upbar', {width: '100%', duration: 1.0, ease: 'power2.inOut'}, ${w('meet', 7)} + 0.3);
[${w('meet', 10)}, ${w('meet', 11)}, ${w('meet', 13)}].forEach((t, i) => tl.from($$('.lang')[i], {x: 260, opacity: 0, duration: 0.35, ease: 'back.out(2)'}, t));
tl.to('#namaste', {y: -10, rotation: 0.6, transformOrigin: '50% 100%', yoyo: true, repeat: 5, duration: 0.95, ease: 'sine.inOut'}, ${CUT.meet} + 0.8);
hide('#s3', ${CUT.answer});

// 4 ANSWER
show('#s4', ${CUT.answer}); wipe(${CUT.answer});
const Q = 'Sabse zyada bikri kis shehar mein hui?';
for (let k = 0; k <= Q.length; k++) tl.set('#typed', {textContent: Q.slice(0, k)}, ${L.answer.start} + k * 0.045);
tl.to('#caret', {opacity: 0, repeat: 14, yoyo: true, duration: 0.15}, ${L.answer.start});
tl.from('.step', {x: -40, opacity: 0, stagger: 0.22, duration: 0.25}, ${w('answer', 7)} - 0.6);
tl.from('.bar', {scaleY: 0, stagger: 0.07, duration: 0.5, ease: 'back.out(1.4)'}, ${w('answer', 9)});
countTo('#bigNum', 0, 324042, ${w('answer', 9)}, 1.0, inr);
tl.to('#blr', {backgroundSize: '100% 40%', duration: 0.3}, ${w('answer', 10)});
tl.to('#ansCam', {scale: 1.12, y: -60, duration: 1.4, ease: 'power2.inOut'}, ${w('answer', 10)});
tl.from('#sql', {y: 30, opacity: 0, duration: 0.35}, ${w('answer', 15)} - 0.3);
tl.to('#sql', {scale: 1.06, yoyo: true, repeat: 1, duration: 0.22, transformOrigin: '50% 50%'}, ${w('answer', 18)});
tl.to('#ansCam', {scale: 1.04, y: -20, duration: 0.6, ease: 'power2.out'}, ${w('answer', 15)});
hide('#s4', ${CUT.trust});

// 5 TRUST
show('#s5', ${CUT.trust}); wipe(${CUT.trust});
tl.from('#keys', {y: 400, duration: 0.7, ease: 'power3.out'}, ${CUT.trust});
tl.from('#readonly', {scale: 2.6, opacity: 0, rotation: -24, duration: 0.3, ease: 'power4.in'}, ${w('trust', 9)});
tl.to('#keys', {rotation: -3, yoyo: true, repeat: 5, duration: 0.09, transformOrigin: '20% 30%'}, ${w('trust', 10)});
tl.to('#keys', {y: -10, yoyo: true, repeat: 5, duration: 1.1, ease: 'sine.inOut'}, ${CUT.trust} + 1);
tl.from('.pii', {x: 300, opacity: 0, stagger: 0.18, duration: 0.3, ease: 'power3.out'}, ${w('trust', 15)} - 0.3);
[${w('trust', 17)}, ${w('trust', 18)}, ${w('trust', 19)}].forEach((t, i) => { const el = $$('.pii')[i]; tl.to(el.querySelector('.strike'), {scaleX: 1, duration: 0.2}, t); tl.to(el.querySelector('.piiv'), {filter: 'blur(9px)', opacity: 0.5, duration: 0.3}, t + 0.08); });
tl.from('#aiNo', {y: 30, opacity: 0, duration: 0.35}, ${w('trust', 22)});
hide('#s5', ${CUT.cta});

// 6 CTA
show('#s6', ${CUT.cta}); wipe(${CUT.cta});
tl.fromTo('#ctaCam', {scale: 1.15}, {scale: 1, duration: ${(DUR - CUT.cta).toFixed(2)}, ease: 'power1.out'}, ${CUT.cta});
tl.fromTo('.pet', {strokeDasharray: 1, strokeDashoffset: 1}, {strokeDashoffset: 0, duration: 1.4, stagger: 0.05, ease: 'power2.out'}, ${CUT.cta});
tl.from('#free50', {scale: 1.6, opacity: 0, duration: 0.35, ease: 'back.out(2)'}, ${L.cta.start});
tl.from('#logo', {y: 50, opacity: 0, duration: 0.4, ease: 'power3.out'}, ${w('cta', 5)});
tl.from('#tag', {y: 30, opacity: 0, duration: 0.35}, ${w('cta', 6)});
tl.to('#rangoli', {rotation: 18, duration: 6, ease: 'none'}, ${CUT.cta});
tl.from('#link', {opacity: 0, y: 12, duration: 0.4}, ${w('cta', 6)} + 0.5);
tl.set('#root', {}, ${DUR});

[['#s2', ${CUT.pain}, ${CUT.meet}], ['#s3', ${CUT.meet}, ${CUT.answer}], ['#s5', ${CUT.trust}, ${CUT.cta}]].forEach(([sel, a, b]) => tl.fromTo(sel, {scale: 1.0}, {scale: 1.05, duration: b - a, ease: 'none', transformOrigin: '50% 45%'}, a));
window.__timelines["munshi-promo"] = tl;
tl.seek(0);
</script></body></html>`;

// sound design events (synthesised SFX in sfx/)
for (const t of [CUT.pain, CUT.meet, CUT.answer, CUT.trust, CUT.cta]) S(t - 0.2, 'whoosh', 0.9);
S(w('hook', 3), 'pop', 0.6); S(w('hook', 6), 'pop', 0.7);
S(w('pain', 6), 'thud', 0.9); for (let k = 0; k < 7; k++) S(w('pain', 6) + k * 0.14, 'tick', 0.45);
S(w('pain', 14), 'pop', 0.7); for (let k = 0; k < 10; k++) S(w('pain', 18) + k * 0.22, 'tick', 0.45);
S(CUT.meet - 1.25, 'riser', 0.55); S(w('meet', 2), 'thud', 1.0); S(w('meet', 7) + 0.45, 'thud', 0.6); S(w('meet', 7) + 1.3, 'ding', 0.6);
for (const k of [10, 11, 13]) S(w('meet', k), 'pop', 0.55);
for (let k = 0; k < 4; k++) S(w('answer', 7) - 0.6 + k * 0.22, 'tick', 0.6);
S(w('answer', 9) - 1.2, 'riser', 0.5); S(w('answer', 9) + 1.0, 'ding', 0.7);
S(w('trust', 9), 'thud', 1.0); for (const k of [17, 18, 19]) S(w('trust', k), 'tick', 0.7);
S(L.cta.start, 'pop', 0.7); S(w('cta', 5), 'ding', 0.65);

const stage = path.join(HERE, 'hf/stage');
fs.rmSync(stage, {recursive: true, force: true});
fs.mkdirSync(stage, {recursive: true});
fs.cpSync(path.join(HERE, 'hf/assets'), path.join(stage, 'assets'), {recursive: true});
for (const f of ['hyperframes.json', 'package.json']) fs.copyFileSync(path.join(HERE, 'hf', f), path.join(stage, f));
fs.writeFileSync(path.join(stage, 'meta.json'), JSON.stringify({id: 'munshi-promo', name: 'munshi-promo', createdAt: '2026-12-15T00:00:00.000Z'}));
fs.writeFileSync(path.join(stage, 'index.html'), html);
fs.writeFileSync(path.join(HERE, 'out/sfx.json'), JSON.stringify(sfx, null, 1));
console.log(`built ${W}x${H}, ${DUR}s, ${caps.length} captions, ${sfx.length} sfx`);
if (process.argv.includes('--render')) {
  fs.mkdirSync(path.dirname(OUTFILE), {recursive: true});
  execFileSync('npx', ['--yes', 'hyperframes@0.10.23', 'render', '.', '-q', QUALITY, '-o', OUTFILE], {cwd: stage, stdio: 'inherit'});
}
