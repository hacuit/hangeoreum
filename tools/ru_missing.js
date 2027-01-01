// 로마자 사전에 없는 우르두 낱말을 찾아 ru/in-N.txt로 쓴다: node tools/ru_missing.js [N]
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'app');
global.window = {}; require(path.join(dir, 'roman-dict.js')); const D = window.RU_DICT, cnt = new Map();
for (const f of fs.readdirSync(dir)) if (/\.js$/.test(f) && !/roman|art|hangul|core|sw|t3/.test(f)) for (const run of fs.readFileSync(path.join(dir, f), 'utf8').match(/[\u0600-\u06FF\u200c]+/g) || []) for (const w of run.split(/[۔،؟؛٪]+/)) if (w && !D[w] && !['میں', 'کیا', 'شکر'].includes(w)) cnt.set(w, (cnt.get(w) || 0) + 1);
const l = [...cnt].sort((a, b) => b[1] - a[1]).map(x => x[0]); console.log('missing', l.length);
if (process.argv[2]) { const n = +process.argv[2], per = Math.ceil(l.length / n); for (let i = 0; i < n; i++) fs.writeFileSync(path.join(__dirname, '..', 'ru', `in-${6 + i}.txt`), l.slice(i * per, (i + 1) * per).join('\n') + '\n'); }
