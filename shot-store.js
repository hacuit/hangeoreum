// 배포용(TOPIK 없음) 화면 점검: node shot-store.js  (shots/st-*.png)
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, 'app'), TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', png: 'image/png', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (/topik-[lr]\.js$/.test(u)) { r.writeHead(404); return r.end(); }
  fs.readFile(path.join(root, u === '/' ? '/index.html' : u), (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    if (u === '/') d = Buffer.from(String(d).replace('<script src="topik-l.js"></script><script src="topik-r.js"></script>', ''));
    r.writeHead(200, { 'content-type': TYPES[u.split('.').pop()] || TYPES.html }); r.end(d);
  });
}).listen(8768);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), errs = [];
  for (const w of [360, 320]) for (const uiMode of ['ru', 'ur', 'ko']) {
    const ctx = await b.newContext({ viewport: { width: w, height: 760 }, deviceScaleFactor: 1, serviceWorkers: 'block' }), p = await ctx.newPage();
    p.on('pageerror', e => errs.push('PAGEERR ' + e.message)); p.on('console', m => { if (m.type() === 'error' && !/favicon|ERR_/.test(m.text())) errs.push('CONSOLE ' + m.text()); });
    await p.addInitScript(m => { try { const s = JSON.parse(localStorage.getItem('hangeoreum-set') || '{}'); s.v = 4; s.ui = m; s.focus = 'tk'; s.tkd = '2027-04-10'; localStorage.setItem('hangeoreum-set', JSON.stringify(s)); } catch {} }, uiMode);
    await p.goto('http://localhost:8768/'); await p.waitForTimeout(1500);
    const tag = `${w}-${uiMode}`, click = async s => { const e = p.locator(s).first(); if (await e.count()) { await e.click(); await p.waitForTimeout(150); return true; } errs.push(`MISSING ${tag} ${s}`); return false; };
    const noTk = async where => { const t = await p.evaluate(() => document.getElementById('app').innerText); if (/TOPIK|토픽/i.test(t)) errs.push(`TOPIK TEXT ${tag} ${where}: ` + (t.match(/.{0,25}TOPIK.{0,25}/i) || [''])[0].replace(/\n/g, ' ')); };
    const wide = async where => { const o = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth); if (o > 0) errs.push(`WIDE ${tag} ${where} +${o}`); };
    if (await p.locator('nav [data-v=topik]').count()) errs.push('TOPIK TAB ' + tag);
    if ((await p.locator('nav button').count()) !== 5) errs.push('NAV COUNT ' + tag);
    await noTk('home'); await wide('home'); await p.screenshot({ path: `shots/st-${tag}-home.png`, fullPage: true });
    await click('.shortcut[data-k=stat]'); await noTk('stat'); await wide('stat');
    for (const t of ['han', 'word', 'gram', 'talk']) { await click(`nav [data-v=${t}]`); await noTk(t); await wide(t); if (t === 'word') await p.screenshot({ path: `shots/st-${tag}-word.png`, fullPage: true }); }
    await click('nav [data-v=word]'); await click('.th[data-v=t1verb]'); await noTk('theme t1verb'); await p.screenshot({ path: `shots/st-${tag}-theme.png` });
    await click('nav [data-v=home]'); await click('[data-a=view][data-k=miss]'); await noTk('miss');
    await click('nav [data-v=home]'); await click('header [data-k=set]'); await noTk('settings'); await wide('settings'); await p.screenshot({ path: `shots/st-${tag}-set.png`, fullPage: true });
    await click('nav [data-v=home]'); await click('[data-a=today]'); let n = 0; while (n++ < 80 && await p.locator('.play').count()) { await noTk('session'); const o = p.locator('.play .opts button').first(), nx = p.locator('.play [data-a=next]').first(); if (await nx.count() && await nx.isEnabled()) await nx.click(); else if (await o.count()) await o.click(); else break; await p.waitForTimeout(90); }
    await p.screenshot({ path: `shots/st-${tag}-session.png` });
    await ctx.close();
  }
  console.log(errs.length ? [...new Set(errs)].join('\n') : 'store variant: OK'); await b.close(); srv.close();
})();
