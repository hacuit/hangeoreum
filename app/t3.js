global.window=global;
for(const f of ['hangul','core','numbers','lessons','words-a','words-b','words-c','words-d','words-e','talk-1','talk-2','talk-3','talk-4','gloss'])require('./'+f+'.js');
const C=CORE,H=HG;const th=C.parseWords(WORDS),ws=th.flatMap(t=>t.items);GLOSS.index(ws);
const ids=new Set();for(const w of ws){if(ids.has(w.id))console.log('DUP',w.id);ids.add(w.id);if(!w.mean.ur||!w.mean.ko||w.mean.ur===w.mean.ko||!w.ex||!w.exu)console.log('BAD',w.id);if(!/^[nvadeqp]$/.test(w.pos))console.log('POS',w.id,w.pos);if(/^[va]$/.test(w.pos)&&w.head.endsWith('다')){try{const f=H.forms(w.head,w.pos,w.irr);if(Object.values(f).some(v=>v===null||/undefined|null/.test(v)))console.log('FORM',w.head,JSON.stringify(f))}catch(e){console.log('FORMERR',w.head,e.message)}}}
console.log('words',ws.length,'themes',th.length);
for(const w of ws.filter(w=>w.theme&&w.own))if(H.sound(w.head)===w.own);else if(process.argv[2])console.log('own',w.head,w.own,H.sound(w.head));
const tk=C.parseTalk(TALK);const all=new Set();for(const s of tk)for(const p of s.pats)for(const i of p.items){if(all.has(i.id))console.log('DUPSENT',i.s);all.add(i.id)}
const sents=[...ws.map(w=>w.ex),...tk.flatMap(s=>[...s.pats.flatMap(p=>p.items.map(i=>i.s)),...s.dia.map(d=>d.s)]),...[...C.parseGram(LES.topics,'q'),...C.parseGram(LES.conf,'c')].flatMap(t=>[...t.ex.map(e=>e.s),...t.cmp.map(c=>c.s)]),...NUM.EX.map(e=>e[1])];
let n=0,miss={};for(const s of sents)for(const t of s.split(' ')){const k=GLOSS.strip(t);if(!k||/^\d/.test(k))continue;n++;const r=GLOSS.look(t);if(!r.length||r[1]?.h.startsWith('…'))miss[k]=(miss[k]||0)+1}
const m=Object.entries(miss).sort((a,b)=>b[1]-a[1]);console.log('tokens',n,'missing',m.reduce((a,x)=>a+x[1],0),'unique',m.length);console.log(m.slice(0,+process.argv[3]||260).map(x=>x[0]+(x[1]>1?'×'+x[1]:'')).join(' '));
