// 캡처 여러 장을 한 장으로 모아 본다: node tools/sheet.js out.png a.png b.png ...
const { chromium } = require('playwright-core'), path = require('path'), fs = require('fs');
(async () => { const [out, ...fs_] = process.argv.slice(2), b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage({ viewport: { width: fs_.length * 366, height: 770 } });
  await p.setContent(`<body style="margin:0;display:flex;gap:6px;background:#888">${fs_.map(f => `<img style="width:360px;height:760px;object-fit:cover;object-position:top" src="data:image/png;base64,${fs.readFileSync(path.join('shots', f)).toString('base64')}">`).join('')}</body>`);
  await p.screenshot({ path: path.join('shots', out) }); await b.close(); })();
