const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'app');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d); } }); }).listen(8765);
(async () => {
  const b = await chromium.launch({channel:'chrome'}), p = await b.newPage({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:8765/'); await p.waitForTimeout(1500); await p.locator('[data-a=prt]').click();
  const shot = async n => { await p.screenshot({ path: `shots/${n}.png`, fullPage: false }); };
  const click = async sel => { const e = p.locator(sel).first(); if (await e.count()) { await e.click(); await p.waitForTimeout(120); return true; } errs.push('MISSING ' + sel); return false; };
  const overflow = async tag => { const o = await p.evaluate(() => { const w = document.documentElement.clientWidth, out = []; for (const e of document.querySelectorAll('#app *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1) && !e.closest('.scroll,.sheet>button')) out.push(e.tagName + '.' + e.className + ':' + Math.round(r.left) + '-' + Math.round(r.right) + ' ' + (e.textContent || '').slice(0, 20)); } return [document.documentElement.scrollWidth, out.slice(0, 5)]; }); if (o[0] > 361 || o[1].length) errs.push('OVERFLOW ' + tag + ' ' + JSON.stringify(o)); };
  await shot('01-home'); await overflow('home');
  for (const t of ['han', 'word', 'gram', 'talk']) { await click(`nav [data-v=${t}]`); await shot('02-' + t); await overflow(t); }
  // hangul
  await click('nav [data-v=han]'); await click('[data-a=jamo][data-v=ㅓ]'); await shot('03-jamo'); await overflow('jamo'); await click('.sheet .x [data-a=shut]');
  for (const h of ['mix', 'snd', 'ear']) { await click(`[data-k=hs][data-v=${h}]`); await shot('04-han-' + h); await overflow('han-' + h); }
  await click('[data-a=ear]'); await shot('05-earq'); for (let i = 0; i < 12; i++) { if (await p.locator('.opts button:not([disabled])').count()) await click('.opts button:not([disabled])'); if (i === 0) await shot('05-earq-done'); await click('[data-a=next]'); if (await p.locator('[data-a=quit].big').count()) break; }
  await shot('05-ear-end'); await click('[data-a=quit]');
  await click('[data-a=read]'); await click('.opts button'); await shot('06-readq'); await overflow('readq'); await click('[data-a=quit]');
  await click('[data-k=hs][data-v=snd]'); await click('[data-k=topic]'); await shot('07-pron-lesson'); await overflow('pron-lesson'); await p.evaluate(() => scrollTo(0, 900)); await shot('07-pron-lesson2');
  await click('[data-a=topicQ]'); await shot('08-pronq'); await click('.opts button'); await shot('08-pronq-done'); await overflow('pronq'); await click('[data-a=quit]');
  // words
  await click('nav [data-v=word]'); await click('[data-k=theme]'); await shot('09-theme'); await overflow('theme');
  await click('[data-a=card]'); await shot('10-card'); await overflow('card'); await click('details summary'); await p.evaluate(() => document.querySelector('.sheet>div').scrollTop = 500); await shot('10-card2'); await click('.sheet .t'); await shot('11-gloss'); await click('.sheet .x [data-a=shut]');
  await click('[data-a=studyTheme]'); await shot('12-intro'); await click('[data-a=next]'); await shot('12-pick'); await click('.opts button'); await shot('12-pick-done'); await overflow('pick'); await click('[data-a=quit]');
  // test with keypad
  await click('[data-a=testTheme]'); await shot('13-test'); await overflow('test');
  for (const k of [...'ㅇㅏㄴㄴㅕㅇ']) await click(`.kbd [data-v=${k}]`); await shot('13-test-typed'); await click('[data-a=submit]'); await shot('13-test-wrong'); await overflow('test-wrong');
  if (await p.locator('[data-a=look]').count()) { await click('[data-a=look]'); await shot('13-test-look'); }
  await click('[data-a=next]');
  // type a near-miss for current word
  const head = await p.evaluate(() => 0);
  await click('[data-a=giveup]'); await click('[data-a=look]'); await click('[data-a=quit]');
  // numbers
  await click('nav [data-v=word]'); await click('[data-k=nums]'); await shot('14-nums'); await overflow('nums');
  for (const k of ['count', 'time', 'money', 'age', 'date', 'tel', 'floor']) { await click(`[data-k=nk][data-v=${k}]`); await overflow('nums-' + k); if (k === 'time' || k === 'tel') await shot('14-nums-' + k); }
  await click('[data-a=nquiz][data-v=see]'); await shot('15-numq'); await click('.opts button'); await shot('15-numq-done'); await overflow('numq'); await click('[data-a=quit]');
  // grammar
  await click('nav [data-v=gram]'); await click('[data-k=topic][data-v=level]'); await shot('16-gram-level'); await overflow('gram-level'); await p.evaluate(() => scrollTo(0, 1200)); await shot('16-gram-level2');
  await click('[data-a=topicQ]'); await shot('17-gramq'); await click('.opts button'); await shot('17-gramq-done'); await overflow('gramq'); await click('[data-a=quit]');
  await click('nav [data-v=gram]'); await click('[data-k=g][data-v=conf]'); await shot('18-conf'); await click('[data-k=conf]'); await shot('18-conf-page'); await overflow('conf');
  await click('nav [data-v=gram]'); await click('[data-k=g][data-v=verbs]'); await shot('19-verbs'); await click('[data-a=vf]'); await shot('19-vf'); await overflow('vf'); await click('.sheet .x [data-a=shut]');
  // talk
  await click('nav [data-v=talk]'); await click('[data-k=sit][data-v=clinic]'); await shot('20-sit'); await overflow('sit'); await click('[data-a=pat]'); await shot('21-build');
  for (let i = 0; i < 6; i++) if (await p.locator('[data-a=pickt]').count()) await click('[data-a=pickt]'); await click('[data-a=buildOk]'); await shot('21-build-done'); await overflow('build'); await click('[data-a=quit]');
  // today, stat, settings
  await click('nav [data-v=home]'); await click('[data-a=today]'); await shot('22-today'); await click('[data-a=quit]');
  await click('header [data-k=stat]'); await shot('23-stat'); await overflow('stat'); await p.evaluate(() => scrollTo(0, 99999)); await shot('23-stat2');
  await click('header [data-k=set]'); await shot('24-set'); await overflow('set');
  await click('[data-k=pr][data-v=ro]'); await click('[data-k=dark][data-v=dark]'); await click('nav [data-v=word]'); await click('[data-k=theme]'); await shot('25-roman-dark'); await overflow('roman');
  await click('header [data-k=set]'); await click('[data-k=ui][data-v=ko]'); await shot('26-ko-set'); await overflow('ko-set');
  await click('nav [data-v=gram]'); await click('[data-k=g][data-v=lessons]'); await click('[data-k=topic][data-v=topic]'); await shot('27-ko-lesson'); await overflow('ko-lesson');
  await click('nav [data-v=home]'); await shot('28-ko-home');
  console.log(errs.length ? errs.join('\n') : 'NO ERRORS'); await b.close(); srv.close();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
