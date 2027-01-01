// 스토어 등록 자료의 재료를 store/ 에 만든다: node tools/store_assets.js
// 배포용(TOPIK 없음) 화면을 1080x1920으로 찍고, 아이콘·마스코트·배경 그림을 SVG/PNG로 꺼낸다.
const { chromium } = require('playwright-core');
const http = require('http'), fs = require('fs'), path = require('path');
const R = path.join(__dirname, '..'), root = path.join(R, 'app'), out = path.join(R, 'store');
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', png: 'image/png', webmanifest: 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]); if (/topik-[lr]\.js$/.test(u)) { r.writeHead(404); return r.end(); }
  fs.readFile(path.join(root, u === '/' ? '/index.html' : u), (e, d) => {
    if (e) { r.writeHead(404); return r.end(); }
    if (u === '/') d = Buffer.from(String(d).replace('<script src="topik-l.js"></script><script src="topik-r.js"></script>', ''));
    r.writeHead(200, { 'content-type': TYPES[u.split('.').pop()] || TYPES.html }); r.end(d);
  });
}).listen(8769);
(async () => {
  const b = await chromium.launch({ channel: 'chrome' });
  for (const m of ['ru', 'ur']) {
    const ctx = await b.newContext({ viewport: { width: 360, height: 640 }, deviceScaleFactor: 3, serviceWorkers: 'block' }), p = await ctx.newPage();
    await p.addInitScript(x => { const s = JSON.parse(localStorage.getItem('hangeoreum-set') || '{}'); s.v = 4; s.ui = x; localStorage.setItem('hangeoreum-set', JSON.stringify(s)); }, m);
    await p.goto('http://localhost:8769/'); await p.waitForTimeout(2500);
    const click = async s => { const e = p.locator(s).first(); if (await e.count()) { await e.click(); await p.waitForTimeout(400); } else console.log('MISSING', s); };
    const shot = n => p.screenshot({ path: path.join(out, `screenshot-${m}-${n}.png`) });
    await shot('1-home');
    await click('nav [data-v=han]'); await shot('2-hangul');
    await click('nav [data-v=word]'); await shot('3-words');
    await click('.th[data-v=baby]'); await shot('4-theme'); 
    await click('nav [data-v=talk]'); await click('[data-k=tg][data-v=kids]'); await shot('5-talk');
    await click('.th[data-k=sit]'); await shot('6-situation');
    await click('nav [data-v=gram]'); await shot('7-grammar');
    await click('nav [data-v=home]'); await click('[data-a=today]'); await shot('8-study');
    if (m === 'ru') {
      const svgs = await p.evaluate(() => { const x = s => s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '); const o = { 'app-icon': x(ART.appIcon()), vista: x(ART.vista()) }; for (const e of ['hello', 'great', 'hint', 'oh', 'rest', 'bravo']) o['mascot-' + e] = x(ART.langsy(e)); return o; });
      for (const [k, v] of Object.entries(svgs)) fs.writeFileSync(path.join(out, k + '.svg'), v);
    }
    await ctx.close();
  }
  for (const f of ['icon-512.png', 'icon-maskable.png']) fs.copyFileSync(path.join(root, f), path.join(out, f));
  await b.close(); srv.close(); console.log(fs.readdirSync(out).join(' '));
})();
