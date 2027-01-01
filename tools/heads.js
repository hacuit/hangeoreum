// 이미 있는 단어·회화 문장·상황 id를 출력한다: node tools/heads.js
const fs = require('fs'), path = require('path'), dir = path.join(__dirname, '..', 'app');
global.window = {};
for (const f of fs.readdirSync(dir)) if (/^(words|talk)-.*\.js$/.test(f)) require(path.join(dir, f));
const W = window.WORDS.split('\n'), T = window.TALK.split('\n');
console.log('THEME IDS:', W.filter(l => l.startsWith('# ')).map(l => l.slice(2).split('|')[0]).join(' '));
console.log('TALK IDS:', T.filter(l => l.startsWith('# ')).map(l => l.slice(2).split('|')[0]).join(' '));
console.log('WORD HEADS:', W.filter(l => l && !l.startsWith('#')).map(l => l.split('|')[0]).join(' '));
if (process.argv[2] === 'talk') console.log('SENTENCES:\n' + T.filter(l => l && !/^[#>]/.test(l)).map(l => l.replace(/^@[^|]*\|/, '').split('|')[0]).join('\n'));
