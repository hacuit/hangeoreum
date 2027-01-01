// 새 화면 점검: node shot5.js  (shots/n-*.png)
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'app'), TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', png: 'image/png', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(q.url.split('?')[0]), f = path.join(root, u === '/' ? '/index.html' : u); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': TYPES[f.split('.').pop()] || 'text/plain' }); r.end(d); } }); }).listen(8767);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), ctx = await b.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await ctx.newPage();
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:8767/'); await p.waitForTimeout(1800);
  const shot = async n => { await p.screenshot({ path: `shots/n-${n}.png` }); };
  const click = async sel => { const e = p.locator(sel).first(); if (await e.count()) { await e.click(); await p.waitForTimeout(120); return true; } errs.push('MISSING ' + sel); return false; };
  const overflow = async tag => { const o = await p.evaluate(() => { const w = document.documentElement.clientWidth, out = []; for (const e of document.querySelectorAll('#app *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1) && !e.closest('.scroll,.sheet>button,svg')) out.push(e.tagName + '.' + e.className + ':' + Math.round(r.left) + '-' + Math.round(r.right) + ' ' + (e.textContent || '').slice(0, 20)); } return [document.documentElement.scrollWidth, out.slice(0, 4)]; }); if (o[0] > 361 || o[1].length) errs.push('OVERFLOW ' + tag + ' ' + JSON.stringify(o)); };
  const full = async n => { await p.screenshot({ path: `shots/n-${n}.png`, fullPage: true }); };
  await shot('01-home'); await overflow('home'); await full('01-home-full');
  await click('.week-plot button'); await shot('01-day'); await click('.sheet .x [data-a=shut]');
  await click('.plate'); await shot('01-wod'); await click('.sheet .x [data-a=shut]');
  for (const t of ['han', 'word', 'gram', 'talk', 'topik']) { await click(`nav [data-v=${t}]`); await shot('02-' + t); await overflow(t); if (t === 'topik' || t === 'word' || t === 'talk') await full('02-' + t + '-full'); }
  // every theme and situation opens, with covers
  await click('nav [data-v=word]'); const th = await p.locator('.th[data-k=theme]').evaluateAll(l => l.map(e => e.dataset.v));
  for (const id of th) { await click(`.th[data-v=${id}]`); await overflow('theme ' + id); if (/baby|mart|t1verb/.test(id)) await shot('03-theme-' + id); if (!(await p.locator('.w').count())) errs.push('EMPTY theme ' + id); await click('[data-a=close]'); }
  await click('nav [data-v=talk]'); const si = await p.locator('.th[data-k=sit]').evaluateAll(l => l.map(e => e.dataset.v));
  for (const id of si) { await click(`.th[data-v=${id}]`); await overflow('sit ' + id); if (/kidhome|cvs/.test(id)) await shot('04-sit-' + id); if ((await p.locator('.say').count()) < 20) errs.push('SHORT sit ' + id); await click('[data-a=close]'); }
  await click('[data-k=tg][data-v=kids]'); await shot('04-talk-kids');
  await click('.th[data-k=sit]'); await click('[data-a=pat]'); await shot('05-build'); await overflow('build'); await click('.tiles button'); await click('[data-a=quit]');
  // study session
  await click('nav [data-v=home]'); await click('[data-a=today]'); await shot('06-intro'); await overflow('intro'); await click('[data-a=next]'); await shot('06-pick'); await click('.opts button'); await shot('06-pick-done'); await overflow('pick'); await click('[data-a=next]'); await click('[data-a=next]'); await click('.opts button:nth-child(2)'); await shot('06-pick2'); await click('[data-a=quit]');
  await click('[data-a=view][data-k=test]'); await shot('07-testpage'); await overflow('testpage'); await click('[data-a=testGo]'); for (const k of [...'ㅇㅏㄴ']) await click(`.kbd [data-v=${k}]`); await shot('07-test'); await overflow('test'); await click('[data-a=submit]'); await shot('07-test2'); if (await p.locator('[data-a=look]').count()) await click('[data-a=look]'); await shot('07-test3'); await click('[data-a=quit]');
  // TOPIK: every type opens and can be answered
  await click('nav [data-v=topik]');
  const types = await p.locator('[data-a=tkType]').evaluateAll(l => l.map(e => e.dataset.v));
  for (const t of types) { await click(`[data-a=tkType][data-v=${t}]`); await p.waitForTimeout(80); await shot('08-tk-' + t); await overflow('tk ' + t); await click('.opts button'); await shot('08-tk-' + t + '-done'); await overflow('tkdone ' + t); if (t === 'le') { await click('details summary'); await shot('08-tk-le-ur'); await click('.psg .t'); await shot('08-tk-gloss'); await click('.sheet .x [data-a=shut]'); } await click('[data-a=quit]'); }
  await click('[data-a=tkMock][data-v=mini]'); await shot('09-mock'); let n = 0; while (await p.locator('.opts button').count() && n++ < 30) { await p.locator('.opts button').nth(n % 4).click(); await p.waitForTimeout(40); } await shot('09-mock-result'); await overflow('mock-result'); await full('09-mock-result-full'); await click('[data-a=tkReview]'); await shot('09-review'); await click('[data-a=quit]');
  await click('[data-k=tkset]'); await p.fill('#tkd', '2027-04-11'); await p.dispatchEvent('#tkd', 'change'); await shot('10-tkset'); await overflow('tkset'); await click('[data-k=focus][data-v=tk]'); await click('[data-a=close]'); await shot('10-topik-dday');
  await click('nav [data-v=home]'); await shot('11-home-after'); await click('[data-a=view][data-k=miss]'); await shot('11-miss'); await overflow('miss'); await click('[data-a=redo]'); await shot('11-redo'); await click('[data-a=quit]'); await click('[data-a=close]');
  await click('[data-a=today]'); let g = 0; while (g++ < 60 && !(await p.locator('.lz.end').count())) { if (await p.locator('.opts button:not([disabled])').count()) await p.locator('.opts button:not([disabled])').first().click(); else if (await p.locator('[data-a=giveup],[data-a=hint]').count() && !(await p.locator('[data-a=next]').count())) { await click('[data-a=submit]'); await click('[data-a=submit]'); } if (await p.locator('.tiles').count() && !(await p.locator('[data-a=next]').count())) { while (await p.locator('.act .tiles button').count()) await p.locator('.act .tiles button').first().click(); await click('[data-a=buildOk]'); } if (await p.locator('[data-a=next]').count()) await p.locator('[data-a=next]').first().click(); await p.waitForTimeout(30); }
  await shot('12-end'); await click('[data-a=quit]'); await shot('12-home-end');
  await click('[data-a=view][data-k=stat]'); await shot('13-stat'); await overflow('stat'); await click('[data-a=close]');
  await click('header [data-k=set]'); await shot('14-set'); await overflow('set'); await full('14-set-full'); await click('[data-k=hue][data-v=cherry]'); await click('[data-a=close]'); await shot('14-home-cherry'); await click('header [data-k=set]'); await click('[data-k=hue][data-v=auto]'); await click('[data-k=dark][data-v=dark]'); await click('[data-a=close]'); await shot('14-home-dark'); await click('nav [data-v=topik]'); await shot('14-topik-dark'); await click('header [data-k=set]'); await click('[data-k=dark][data-v=light]'); await click('[data-a=close]');
  // Urdu script and Korean modes
  await click('[data-a=prt]'); await click('nav [data-v=home]'); await shot('15-ur-home'); await overflow('ur-home'); for (const t of ['han', 'word', 'gram', 'talk', 'topik']) { await click(`nav [data-v=${t}]`); await shot('15-ur-' + t); await overflow('ur-' + t); }
  await click('nav [data-v=gram]'); await click('[data-k=topic]'); await shot('15-ur-lesson'); await overflow('ur-lesson'); await click('[data-a=close]');
  await click('header [data-k=set]'); await click('[data-k=ui][data-v=ko]'); await click('[data-a=close]'); await click('nav [data-v=home]'); await shot('16-ko-home'); await click('nav [data-v=topik]'); await full('16-ko-topik'); await click('nav [data-v=talk]'); await shot('16-ko-talk');
  await p.setViewportSize({ width: 320, height: 640 }); await click('nav [data-v=home]'); await shot('17-320-home'); await overflow('320 home'); await click('nav [data-v=topik]'); await overflow('320 topik'); await click('nav [data-v=word]'); await overflow('320 word');
  console.log(errs.length ? errs.join('\n') : 'NO ERRORS'); await b.close(); srv.close();
})();
