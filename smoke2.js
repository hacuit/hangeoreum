const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'app');
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0] === '/' ? '/index.html' : q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); } else { r.writeHead(200, { 'content-type': f.endsWith('.html') ? 'text/html; charset=utf-8' : 'text/javascript; charset=utf-8' }); r.end(d); } }); }).listen(8766);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: 360, height: 760 } });
  const errs = []; p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('CONSOLE ' + m.text()); });
  await p.goto('http://localhost:8766/'); await p.waitForTimeout(1200);
  const shot = n => p.screenshot({ path: `shots/${n}.png` });
  const click = async sel => { const e = p.locator(sel).first(); if (await e.count()) { await e.click(); await p.waitForTimeout(60); return true; } errs.push('MISSING ' + sel); return false; };
  const overflow = async tag => { const o = await p.evaluate(() => { const w = document.documentElement.clientWidth, out = []; for (const e of document.querySelectorAll('#app *')) { const r = e.getBoundingClientRect(); if (r.width && (r.right > w + 1 || r.left < -1) && !e.closest('.scroll,.sheet>button')) out.push(e.tagName + '.' + e.className + ' ' + (e.textContent || '').slice(0, 24)); } return [document.documentElement.scrollWidth, out.slice(0, 3)]; }); if (o[0] > 361 || o[1].length) errs.push('OVERFLOW ' + tag + ' ' + JSON.stringify(o)); };
  // vertical clipping: text nodes whose glyph box is cut by an overflow:hidden ancestor
  const type = async s => { const keys = await p.evaluate(s => HG.keysOf(s), s); for (const k of keys) { const sh = { ㅃ: 'ㅂ', ㅉ: 'ㅈ', ㄸ: 'ㄷ', ㄲ: 'ㄱ', ㅆ: 'ㅅ', ㅒ: 'ㅐ', ㅖ: 'ㅔ' }[k]; if (sh) await click('[data-a=kshift]'); await p.locator(`.kbd [data-a=key][data-v="${k}"]`).first().click(); } };
  const answer = () => p.evaluate(() => { const m = document.querySelector('.q .ask').textContent.trim(); const w = CORE.parseWords(WORDS).flatMap(t => t.items).find(w => w.mean.ur === m || ROM(w.mean.ur) === m); return w && w.head; });
  // every theme page, first card and one verb card
  const themes = await p.evaluate(() => CORE.parseWords(WORDS).map(t => t.id));
  for (const t of themes) { await click('nav [data-v=word]'); await click(`[data-k=theme][data-v=${t}]`); await overflow('theme ' + t); await click('.w [data-a=card]'); await click('details summary'); await overflow('card ' + t); await click('.sheet .x [data-a=shut]'); }
  // all lessons and comparisons
  const tops = await p.evaluate(() => CORE.parseGram(LES.topics, 'q').map(t => [t.id, t.k]));
  for (const [id, k] of tops) { await click(k === 'p' ? 'nav [data-v=han]' : 'nav [data-v=gram]'); if (k === 'p') await click('[data-k=hs][data-v=snd]'); else await click('[data-k=g][data-v=lessons]'); await click(`[data-k=topic][data-v=${id}]`); await overflow('lesson ' + id); await click('[data-a=topicQ]'); let n = 0; while (await p.locator('.opts button:not([disabled])').count() && n++ < 20) { await click('.opts button:not([disabled])'); await overflow('lessonq ' + id); await click('[data-a=next]'); } await click('[data-a=quit]'); }
  const cfs = await p.evaluate(() => CORE.parseGram(LES.conf, 'c').map(t => t.id));
  for (const id of cfs) { await click('nav [data-v=gram]'); await click('[data-k=g][data-v=conf]'); await click(`[data-k=conf][data-v=${id}]`); await overflow('conf ' + id); }
  // all situations
  const sits = await p.evaluate(() => CORE.parseTalk(TALK).map(t => t.id));
  for (const id of sits) { await click('nav [data-v=talk]'); await click(`[data-k=sit][data-v=${id}]`); await overflow('sit ' + id); }
  await click('.say .t'); await shot('40-gloss-talk'); await click('.sheet .x [data-a=shut]');
  // all jamo sheets
  await click('nav [data-v=han]'); await click('[data-k=hs][data-v=cv]'); const nj = await p.locator('[data-a=jamo]').count();
  for (let i = 0; i < nj; i++) { await p.locator('[data-a=jamo]').nth(i).click(); await overflow('jamo ' + i); await click('.sheet .x [data-a=shut]'); }
  // recall test: near miss then correct, wrong then look
  await click('nav [data-v=word]'); await click('[data-k=test]'); await shot('41-testpage'); await overflow('testpage'); await click('[data-a=testGo]');
  let a = await answer(); const near = await p.evaluate(a => { const c = [...a], i = c.findIndex(HG.isSyl), [x, y, z] = HG.split(c[i]); c[i] = HG.join(x, y, z ? '' : 'ㄴ'); return c.join(''); }, a);
  await type(near); await click('[data-a=submit]'); await shot('42-near'); await overflow('near');
  await click('[data-a=kclr]'); await type(a); await click('[data-a=submit]'); await shot('43-near-done'); await overflow('near-done'); await click('[data-a=next]');
  a = await answer(); await type(a.replace(/ /g, '') + ''); await click('[data-a=submit]'); await shot('44-right'); const okTxt = await p.locator('.fb.ok').count(); if (!okTxt) errs.push('exact answer not accepted: ' + a); await click('[data-a=next]');
  a = await answer(); await type('물'); await click('[data-a=submit]'); await shot('45-wrong'); await click(`[data-a=look][data-v="${a}"]`); await shot('46-look-done'); await click('[data-a=next]');
  await click('[data-a=giveup]'); await p.locator('[data-a=look]').first().click(); await click('[data-a=next]');
  for (let i = 0; i < 20; i++) { if (!(await p.locator('[data-a=giveup]').count())) break; await click('[data-a=giveup]'); await p.locator('[data-a=look]').first().click(); await click('[data-a=next]'); }
  await shot('47-test-result'); await overflow('test-result'); await click('[data-a=quit]');
  // typing practice with system keyboard
  await click('nav [data-v=han]'); await click('[data-k=hs][data-v=ear]'); await click('[data-a=typing]'); await click('[data-a=next]'); await click('[data-a=ksys]'); await p.fill('#answer', '  틀린 답 ! '); await click('[data-a=submit]'); await shot('48-write-wrong'); await click('[data-a=hint]'); const a2 = await answer(); await p.fill('#answer', a2 + '.'); await click('[data-a=submit]'); await shot('49-write-right'); await click('[data-a=kapp]').catch(() => {}); await click('[data-a=quit]');
  // today's session through to the end
  await click('nav [data-v=home]'); await click('[data-a=today]'); for (let i = 0; i < 80; i++) { if (await p.locator('.play .act [data-a=quit]').count()) break; if (await p.locator('.opts button:not([disabled])').count()) await click('.opts button:not([disabled])'); else if (await p.locator('[data-a=pickt]').count()) { while (await p.locator('[data-a=pickt]').count()) await click('[data-a=pickt]'); await click('[data-a=buildOk]'); } else if (await p.locator('[data-a=submit]').count()) { if (await p.locator('#answer').count()) await p.fill('#answer', await answer()); else await type(await answer()); await click('[data-a=submit]'); } if (await p.locator('[data-a=next]').count()) await click('[data-a=next]'); }
  await shot('50-today-end'); await click('[data-a=quit]'); await shot('51-home-after');
  // stat with data, backup and restore
  await click('header [data-k=stat]'); await shot('52-stat'); await overflow('stat'); await click('[data-a=check]'); await p.evaluate(() => scrollTo(0, 700)); await shot('53-stat2'); await overflow('stat2');
  await click('header [data-k=set]'); await click('[data-a=backup]'); const code = await p.inputValue('#bk'); await p.fill('#rs', code); await click('form[data-f=restore] button'); await overflow('set'); await p.evaluate(() => scrollTo(0, 99999)); await shot('54-set-bottom');
  // Korean review mode pages
  await click('[data-k=ui][data-v=ko]'); for (const t of ['home', 'han', 'word', 'gram', 'talk']) { await click(`nav [data-v=${t}]`); await overflow('ko ' + t); } await click('[data-k=theme]'); await click('.w [data-a=card]'); await shot('55-ko-card'); await overflow('ko-card'); await click('.sheet .x [data-a=shut]');
  await click('nav [data-v=talk]'); await click('[data-k=sit][data-v=work]'); await shot('56-ko-sit'); await overflow('ko-sit'); await click('header [data-k=stat]'); await shot('57-ko-stat'); await overflow('ko-stat');
  // wide and tiny widths
  await p.setViewportSize({ width: 320, height: 640 }); await click('nav [data-v=home]'); await overflow('320 home'); await click('header [data-k=set]'); await click('[data-k=ui][data-v=ur]'); await click('nav [data-v=word]'); await overflow('320 word'); await click('[data-k=test]'); await click('[data-a=testGo]'); await overflow('320 test'); await shot('58-320-test');
  console.log(errs.length ? errs.join('\n') : 'NO ERRORS'); await b.close(); srv.close();
})().catch(e => { console.error('FATAL', e.message); process.exit(1); });
