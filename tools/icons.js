// 앱 아이콘 PNG를 만든다: node tools/icons.js
const { chromium } = require('playwright-core'), path = require('path');
global.window = {}; require('../app/art.js');
const face = window.ART.lzIn('hello');
(async () => {
  const b = await chromium.launch({ channel: 'chrome' }), p = await b.newPage();
  for (const [name, size, pad] of [['icon-192', 192, 14], ['icon-512', 512, 14], ['icon-maskable', 512, 24]]) {
    await p.setViewportSize({ width: size, height: size });
    await p.setContent(`<body style="margin:0"><svg width="${size}" height="${size}" viewBox="0 0 128 128"><rect width="128" height="128" rx="${pad === 24 ? 0 : 28}" fill="#0d8a72"/><g transform="translate(${pad} ${pad}) scale(${(128 - 2 * pad) / 100})">${face.replace('#cfddff', '#c9efe3')}</g></svg></body>`);
    await p.screenshot({ path: path.join(__dirname, '..', 'app', name + '.png'), omitBackground: true });
  }
  await b.close();
})();
