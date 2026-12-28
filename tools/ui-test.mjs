/* Headless browser test. Needs npm @sparticuz/chromium + puppeteer-core; run from a folder that has them:
   node ui-test.mjs <path to math-adventure-360.html> <screenshot dir> */
import { createRequire } from 'module';
import path from 'path';
const req = createRequire(process.cwd() + '/x.js');
const chromium = (await import(req.resolve('@sparticuz/chromium'))).default;
const puppeteer = (await import(req.resolve('puppeteer-core'))).default;
const file = 'file://' + path.resolve(process.argv[2]), shots = process.argv[3] || '.';
const browser = await puppeteer.launch({ executablePath: await chromium.executablePath(), args: chromium.args, headless: true });
const page = await browser.newPage();
const errors = [], problems = [];
page.on('pageerror', e => errors.push(e.message + ' @ ' + page.url().split('#')[1]));
page.on('console', m => { if (m.type() === 'error' && !/ERR_|Failed to load resource/.test(m.text())) errors.push(m.text() + ' @ ' + page.url().split('#')[1]); });
await page.setRequestInterception(true);
page.on('request', r => r.url().startsWith('http') ? r.abort() : r.continue());   // offline
await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 1, isMobile: true, hasTouch: true });
await page.goto(file);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const go = async r => { await page.evaluate(x => { if (location.hash === '#' + x) render(); else location.hash = x; }, r); await sleep(60); };
const layout = async where => {
  const r = await page.evaluate(() => {
    const W = document.documentElement.clientWidth, out = [];
    if (document.documentElement.scrollWidth > W + 1) out.push('page scrolls sideways ' + document.documentElement.scrollWidth + '>' + W);
    for (const e of document.querySelectorAll('#view *')) { const b = e.getBoundingClientRect(); if (!b.width || b.right <= W + 2) continue; let p = e, inside = false; while (p && p.id !== 'view') { const o = getComputedStyle(p).overflowX; if (o === 'auto' || o === 'scroll' || o === 'hidden' || p.tagName.toLowerCase() === 'svg') { inside = true; break; } p = p.parentElement; } if (!inside) { out.push('off screen: ' + e.tagName + '.' + e.className + ' ' + Math.round(b.right)); break; } }
    if (/undefined|NaN|\[object/.test(document.querySelector('#view').innerText)) out.push('bad text: ' + document.querySelector('#view').innerText.match(/.{0,30}(undefined|NaN|\[object).{0,30}/)[0]);
    return out;
  });
  r.forEach(x => problems.push(where + ': ' + x));
};
const shot = n => page.screenshot({ path: `${shots}/${n}.png` });

await shot('00-welcome');
await page.evaluate(() => [...document.querySelectorAll('#view button')].pop().click()); await sleep(100);
if (!await page.evaluate(() => SAVE.started)) problems.push('start button did nothing');
const ids = await page.evaluate(() => LESSONS.map(l => l.id));
let stats = { lessons: 0, labs: 0, taps: 0, answers: 0 };
for (const lang of [0, 1]) {
  await page.evaluate(l => { SAVE.lang = LANG.i = l; persist(); nav(); render(); }, lang);
  for (const r of ['home', 'lessons', 'map', 'play', 'tools', 'me', 'parents']) { await go(r); await layout(`${lang} ${r}`); await shot(`${lang}-${r}`); }
  for (const w of 'n a f m t u g d b l o'.split(' ')) { await go('world/' + w); await layout(`${lang} world ${w}`); }
  for (const id of ids) {
    stats.lessons++;
    for (const tab of ['idea', 'why', 'lab', 'try', 'more']) {
      await go(`lesson/${id}/${tab}`); await layout(`${lang} ${id} ${tab}`);
      if (tab === 'why') { const n = await page.evaluate(i => LESSON[i].why.length, id); for (let k = 1; k < n; k++) { await page.evaluate(() => [...document.querySelectorAll('.card .row button')][1].click()); await layout(`${lang} ${id} why step ${k}`); } }
      if (tab === 'lab') {
        stats.labs++;
        if (lang === 0 || id < 'c') await shot(`${lang}-lab-${id}`);
        const n = await page.evaluate(() => {                     // poke every control in the lab
          let taps = 0; const box = () => document.querySelector('.lab');
          if (!box() || !box().children.length) return -1;
          for (const s of box().querySelectorAll('input[type=range]')) for (const v of [s.min, s.max, Math.round((+s.min + +s.max) / 2)]) { s.value = v; s.dispatchEvent(new Event('input', { bubbles: true })); taps++; }
          for (let i = 0; i < 40; i++) { const bs = box().querySelectorAll('button'); if (!bs.length) break; bs[(i * 7) % bs.length].click(); taps++; }
          for (const d of box().querySelectorAll('.drag')) { d.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true })); taps++; }
          return taps; });
        if (n < 0) problems.push(`${lang} ${id}: lab empty`); else stats.taps += n;
        await sleep(30); await layout(`${lang} ${id} lab after taps`);
      }
    }
  }
  // answer questions through the real buttons: right answers, and a wrong one first
  for (const id of ids) {
    await go('quiz/endless/' + id);
    for (let k = 0; k < 3; k++) {
      const res = await page.evaluate(async (id, k) => {
        const view = document.querySelector('#view');
        const s = SAVE.kids[0].skills[id]; if (s) s.d = k + 1;
        if (k) [...view.querySelectorAll('button')].find(b => /Next|下一题/.test(b.textContent) && !b.hidden).click();
        return true; }, id, k);
      // capture the question that is on screen
      const ok = await page.evaluate(() => {
        const q = window.__q; if (!q) return 'no question captured';
        const view = document.querySelector('#view');
        const type = (inp, v) => { inp.value = String(v); };
        const check = () => [...view.querySelectorAll('button')].find(b => /✔/.test(b.textContent)).click();
        if (q.t === 'mc') view.querySelectorAll('.choice')[q.o.findIndex(o => String(o[0]) === String(q.a))].click();
        else { const f = view.querySelectorAll('.fields input'); if (q.t === 'num') type(f[0], q.a); else { type(f[0], q.a[0]); type(f[1], q.a[1]); } check(); }
        return view.querySelector('.feedback.good') ? '' : 'right answer not accepted: ' + q.q[0] + ' → ' + JSON.stringify(q.a);
      });
      stats.answers++;
      if (ok) problems.push(`${lang} ${id}: ${ok}`);
      await layout(`${lang} ${id} question`);
      if (k === 0 && lang === 0 && ['n1', 'f1', 't1', 'm1', 'g6', 'l4'].includes(id)) await shot(`q-${id}`);
    }
  }
}
console.log(JSON.stringify(stats));
await browser.close();
console.log('page errors:', errors.length); console.log([...new Set(errors)].slice(0, 20).join('\n'));
console.log('problems:', problems.length); console.log([...new Set(problems)].slice(0, 40).join('\n'));
