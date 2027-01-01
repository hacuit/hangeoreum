{
const C = CORE, H = HG, $ = (s, r = document) => r.querySelector(s), app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const P = { home: 'M4 11l8-7 8 7v9h-5v-6H9v6H4z', han: 'M5 5h7v6M5 16h14M12 16v4M16 4v9M16 8h3', word: 'M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11M9 8h6', book: 'M4 20l5-1L20 8l-4-4L5 15zM13 7l4 4', talk: 'M4 5h16v11H11l-5 4v-4H4z', chart: 'M5 20v-8M12 20V5M19 20v-5', say: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM15.5 9.5c1 1.5 1 3.5 0 5M18.5 7c2.2 3 2.2 7 0 10', slow: 'M4 9.5v5h3.5L12 18V6L7.5 9.5zM16 12h5', star: 'M12 3.5l2.6 5.5 6 .7-4.5 4.1 1.2 6L12 16.8l-5.3 3 1.2-6L3.4 9.7l6-.7z', gear: 'M4 7h9M17 7h3M4 17h3M11 17h9M15 5v4M9 15v4', x: 'M6 6l12 12M18 6L6 18', back: 'M15 5l-7 7 7 7', go: 'M9 6l6 6-6 6', ai: 'M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z', hint: 'M9 18h6M10 21h4M12 3a6 6 0 00-3 11v1h6v-1a6 6 0 00-3-11z', del: 'M9 6h11v12H9l-5-6zM12 10l4 4M16 10l-4 4', eye: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6-10-6-10-6zM12 9.5a2.5 2.5 0 100 5 2.5 2.5 0 000-5z', redo: 'M4 12a8 8 0 108-8H7M10 1L7 4l3 3', arrow: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12l5 5L20 6', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', tk: 'M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h6' };
const ic = (n, flip) => `<svg class="i${flip ? ' flip' : ''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${P[n]}"/></svg>`;
const store = { get: k => { try { return JSON.parse(localStorage.getItem('hangeoreum-' + k)); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem('hangeoreum-' + k, JSON.stringify(v)); } catch {} } };
const HUES = [['auto', 'بنیادی', '기본', 172, .11], ['sea', 'سمندر', '바다', 200, .1], ['pak', 'پاکستان', '파키스탄', 155, .13], ['forest', 'جنگل', '숲', 158, .1], ['cobalt', 'نیلا', '코발트', 265, .16], ['lilac', 'جامنی', '라일락', 305, .12], ['cherry', 'چیری', '체리', 12, .17], ['apricot', 'خوبانی', '살구', 55, .12], ['ink', 'سیاہی', '먹', 260, .012]];
const SYNC = ['v', 'font', 'goal', 'mode', 'rate', 'hue', 'dark', 'gaps', 'chk', 'ui', 'pr', 'kb', 'tkl', 'tkd', 'focus'];
const set = { ui: 'ru', font: 'sans', pr: 'ro', kb: true, goal: 10, mode: 'auto', rate: 1, hue: 'auto', dark: 'auto', tkl: 2, tkd: '', focus: 'gen', gaps: C.PLAN.std, chk: 3, voice: 'auto', t: 0, ...store.get('set') };
// 기본값을 바꾼 판: 화면은 로마자 우르두어, 발음은 로마자를 한 번만 기본으로 맞춘다
const fresh2 = () => { if (set.v === 4) return false; if (set.v !== 3) { set.pr = 'ro'; set.ui = 'ru'; } set.hue = 'auto'; set.v = 4; return true; }; if (fresh2()) store.set('set', set);
let data = C.merge(C.blank(), store.get('ko'));

/* 두 말: 화면 글은 T(우르두어, 한국어), 자료는 {ur, ko} */
// 화면 말: ur 우르두 문자, ru 로마자 우르두어, ko 한국어(검토용)
const ur = () => set.ui !== 'ko', ru = () => set.ui === 'ru', rtl = () => set.ui === 'ur', T = (u, k) => !ur() ? k : ru() ? ROM(u) : u, L = o => o ? (!ur() ? o.ko : ru() ? ROM(o.ur) : o.ur) : '';
// 우르두어 글 안의 한국어·로마자·숫자 덩어리를 따로 떼어 순서와 문장부호가 뒤섞이지 않게 한다
const RUN = /[\p{Script=Hangul}A-Za-z0-9][\p{Script=Hangul}A-Za-z0-9 \-–~:\/.,?!()'+=→—·%]*[\p{Script=Hangul}A-Za-z0-9?!)%]|[\p{Script=Hangul}A-Za-z0-9]/gu;
const bal = m => { let t = ''; while (m.endsWith(')') && (m.match(/\(/g) || []).length < (m.match(/\)/g) || []).length) { m = m.slice(0, -1); t += ')'; } return `\u0001${m}\u0002${t}`; };
const mixU = s => ru() ? esc(ROM(s)) : esc(String(s ?? '').replace(RUN, bal)).replace(/\u0001/g, '<bdi class="k" lang="ko" dir="ltr">').replace(/\u0002/g, '</bdi>');
const mix = s => ur() ? mixU(s) : esc(s);
const K = s => `<bdi class="k" lang="ko" dir="ltr">${esc(s)}</bdi>`;
// 자료 글: 우르두어 화면에서는 우르두어만, 한국어 화면에서는 한국어 아래에 우르두어 원문을 함께
const B = o => !o || !o.ur ? '' : ur() ? mixU(o.ur) : esc(o.ko) + (o.ko !== o.ur ? `<span class="ub" lang="ur">${mixU(o.ur)}</span>` : '');
const tr = s => s ? `<span class="${ur() ? '' : 'ub'}" lang="ur" dir="${ru() ? 'ltr' : 'rtl'}" style="display:block">${mixU(s)}</span>` : '';
const pron = (t, own) => { const p = H.pron(t, own); return set.pr === 'ro' ? `<span class="pr ro" lang="ko-Latn">${esc(p.ro)}</span>` : `<span class="pr u" lang="ur">${esc(p.ur)}</span>`; };
const pronT = (t, own) => { const p = H.pron(t, own); return set.pr === 'ro' ? p.ro : p.ur; };

/* 학습 자료 */
const jamo = txt => txt.trim().split('\n').map(l => l.split('|')).map(f => ({ ch: f[0], name: f[1], near: f[2], note: C.two(f[3]), ex: f[4] }));
const CONS = jamo(LES.cons), VOW = jamo(LES.vow), JAMO = [...CONS, ...VOW];
const themes = C.parseWords(window.WORDS || ''), talks = C.parseTalk(window.TALK || ''), topics = C.parseGram(LES.topics, 'q'), confs = C.parseGram(LES.conf, 'c');
const words = themes.flatMap(t => t.items), sents = talks.flatMap(s => s.pats.flatMap(p => p.items)), qs = [...topics, ...confs].flatMap(t => t.qs), items = [...words, ...sents, ...qs], by = new Map(items.map(x => [x.id, x]));
GLOSS.index(words);
const find = id => by.get(id), verbs = words.filter(w => /^[va]$/.test(w.pos) && w.head.endsWith('다'));
const SK = { h: ['ہنگل', '한글'], v: ['الفاظ', '단어'], g: ['قواعد', '문법'], c: ['گفتگو', '회화'], n: ['گنتی', '숫자'], t: ['لکھنے کا ٹیسٹ', '집중 테스트'], k: ['TOPIK', 'TOPIK'] };
/* TOPIK I: 유형 이름과 기본 지시문 */
const TK = { la: ['다음을 듣고 물음에 맞는 대답을 고르십시오.', ['سوال کا صحیح جواب', '질문에 맞는 대답']], lb: ['다음을 듣고 이어지는 말을 고르십시오.', ['اگلا مناسب جملہ', '이어지는 말']], lc: ['여기는 어디입니까?', ['یہ کون سی جگہ ہے؟', '장소 고르기']], ld: ['무엇에 대해 말하고 있습니까?', ['کس بارے میں بات ہے؟', '화제 고르기']], le: ['들은 내용과 같은 것을 고르십시오.', ['سنی ہوئی بات سے ملتا جملہ', '들은 내용과 같은 것']], lf: ['중심 생각을 고르십시오.', ['بولنے والے کا اصل خیال', '중심 생각']], lg: ['다음을 듣고 물음에 답하십시오.', ['لمبی بات چیت اور اعلان', '긴 대화·안내']],
  ra: ['무엇에 대한 내용입니까?', ['کس بارے میں لکھا ہے؟', '화제 고르기']], rb: ['( ㉠ )에 들어갈 말로 가장 알맞은 것을 고르십시오.', ['خالی جگہ پُر کریں', '빈칸 채우기']], rc: ['다음을 읽고 맞지 않는 것을 고르십시오.', ['اعلان پڑھ کر غلط جملہ چنیں', '안내문: 맞지 않는 것']], rd: ['다음의 내용과 같은 것을 고르십시오.', ['تحریر سے ملتا جملہ', '글의 내용과 같은 것']], re: ['다음을 읽고 중심 내용을 고르십시오.', ['تحریر کی اصل بات', '중심 내용']], rf: ['다음을 순서에 맞게 배열한 것을 고르십시오.', ['جملوں کی صحیح ترتیب', '순서 배열']], rg: ['다음 문장이 들어갈 곳을 고르십시오.', ['جملہ کہاں آئے گا؟', '문장이 들어갈 곳']], rh: ['다음을 읽고 물음에 답하십시오.', ['لمبی تحریر', '긴 글']] }, TKO = Object.keys(TK);
const hash = t => { let h = 5381; for (const c of t) h = (h * 33 ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
function parseTopik(txt) {
  const out = []; let it = null, q = null;
  for (const raw of txt.split('\n')) {
    const l = raw.trim(); if (!l) continue; const c = l[0], r = l.slice(1).trim();
    if (c === '#') { const f = r.split('|'); it = { s: f[0].trim(), type: (f[1] || '').trim(), lv: +f[2] || 1, lines: [], qs: [], ur: '' }; out.push(it); q = null; }
    else if (!it) continue;
    else if (c === '@') { const i = r.indexOf('|'); it.lines.push({ who: r.slice(0, i).trim(), t: r.slice(i + 1).trim() }); }
    else if (c === '>') it.lines.push({ who: '', t: r });
    else if (c === '?') it.qs.push(q = { stem: r, c: [], ans: '', why: null });
    else if (c === '*' || c === '-') { if (!q || q.why) it.qs.push(q = { stem: '', c: [], ans: '', why: null }); q.c.push(r); if (c === '*') q.ans = r; }
    else if (c === '=') { if (q) q.why = C.two(r); }
    else if (c === '~') it.ur = r;
  }
  const ok = out.filter(it => TK[it.type] && it.lines.length && it.qs.length && it.qs.every(q => q.ans && q.c.length === 4));
  for (const it of ok) it.qs.forEach((q, k) => { q.it = it; q.why ||= { ur: '', ko: '' }; q.id = 'k:' + hash(it.lines.map(l => l.t).join('') + k); });
  return ok;
}
const topik = parseTopik(window.TOPIK || ''), tkq = topik.flatMap(it => it.qs), tkBy = new Map(tkq.map(x => [x.id, x]));
// 배포용 빌드에는 TOPIK 파일이 없다. 그때는 TOPIK 탭·바로가기·설정과 어휘 묶음 이름의 'TOPIK'을 감춘다.
const HAS_TK = topik.length > 0;
if (!HAS_TK) themes.forEach(t => { t.name = { ur: t.name.ur.replace(/^TOPIK\s*/, ''), ko: t.name.ko.replace(/^TOPIK 1급/, '기초').replace(/^TOPIK 2급/, '초급') }; });

let ui = { tab: 'home', view: null, find: '', g: 'lessons', w: 'theme', hs: 'cv', open: {}, sf: 'all', mk: { c: 'ㅎ', v: 'ㅏ', j: 'ㄴ' } };
const old = store.get('ui'); if (old && Date.now() - old.at < C.DAY) ui = { ...ui, ...old };
ui.busy = ''; ui.report = false;

const seen = l => l.filter(x => data.w[x.id]).length, pct = (a, b) => b ? Math.round(a / b * 100) : 0;
const famOf = id => data.fam[id]?.v, dueAt = id => { const r = data.w[id]; return r ? r.t + C.wait(r, famOf(id), Math.min(data.chk?.f?.[id] ?? 1, tf(id)), set.gaps) : 0; };
/* 집중 테스트 배율: 그 뒤로 세 번 더 복습하면 풀린다 */
const tf = id => { const t = data.test[id]; return t && (data.w[id]?.n || 0) - (t.k || 0) < 3 ? C.testF(t.h) : 1; };
const TC = { o: [['صحیح', '맞음'], 3], s: [['صرف ہجے غلط', '철자만 틀림'], 2], r: [['دیکھ کر پہچانا', '보기를 보면 앎'], 4], n: [['یاد نہیں', '기억 안 남'], 1] }, tcOf = id => data.test[id]?.h.at(-1), tBd = c => `<span class="bd b${TC[c][1]}">${T(...TC[c][0])}</span>`;
const tested = c => words.filter(w => c === 'x' ? /[srn]/.test(tcOf(w.id) || '') : tcOf(w.id) === c), missN = id => (data.test[id]?.h.match(/[srn]/g) || []).length;
const level = id => { const r = data.w[id]; if (!r) return 0; const b = r.b >= 4 ? 3 : r.b >= 2 ? 2 : 1; return famOf(id) === 1 ? Math.min(b, 2) : b; };
const LV = [['نیا', '새 단어'], ['کمزور', '서툶'], ['مشق جاری', '익히는 중'], ['پکا', '익숙함']], badge = id => { const v = level(id); return `<span class="bd b${v}">${T(...LV[v])}</span>`; };
const when = t => { const d = t - Date.now(), m = Math.ceil(d / 6e4), h = Math.round(d / 36e5), dd = Math.round(d / C.DAY); return d <= 0 ? T('ابھی', '지금') : d < 36e5 ? T(`${m} منٹ بعد`, `${m}분 뒤`) : d < C.DAY ? T(`${h} گھنٹے بعد`, `${h}시간 뒤`) : T(`${dd} دن بعد`, `${dd}일 뒤`); };
const acc = id => { const t = data.top[id]; return t?.n ? pct(t.o, t.n) : null; };
const loc = () => ru() ? 'en-GB' : ur() ? 'ur-PK' : 'ko-KR';
const dateS = t => new Date(t).toLocaleDateString(loc(), { month: 'long', day: 'numeric' });

/* 저장: 폰 안에 즉시, 계정에는 잠시 뒤 */
const cloud = { ready: {}, busy: {}, again: {}, timer: {}, state: 'wait' };
const body = l => l === 'prefs' ? { t: set.t, s: Object.fromEntries(SYNC.map(k => [k, set[k]])) } : data;
function save(l = 'ko') { if (l !== 'prefs') store.set('ko', data); clearTimeout(cloud.timer[l]); cloud.timer[l] = setTimeout(() => push(l), 1500); }
function saveSet(sync = true) { if (sync) set.t = Date.now(); store.set('set', set); if (sync) save('prefs'); }
async function push(l) {
  if (!cloud.ready[l]) return;
  if (cloud.busy[l]) { cloud.again[l] = true; return; }
  cloud.busy[l] = true;
  try { await cloud.doc(l).set(JSON.parse(JSON.stringify(body(l)))); cloud.state = 'ok'; }
  catch (e) { cloud.state = 'fail'; if (e?.code === 'unavailable') cloud.timer[l] = setTimeout(() => push(l), 8000 + Math.random() * 4000); }
  cloud.busy[l] = false; if (cloud.again[l]) { cloud.again[l] = false; push(l); }
}
const idle = () => !ui.sess && !ui.sheet && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '');
async function connect() {
  const use = n => window.claude?.use ? claude.use(n).catch(() => null) : null;
  use('sample')?.then(s => { cloud.sample = s; if (idle()) draw(); }); use('tts')?.then(t => { cloud.tts = t; });
  const [db, user] = await Promise.all([use('db'), use('user')]), id = db && user && await user.id().catch(() => null);
  if (!id) { cloud.state = 'local'; checkup(); if (idle()) draw(); return; }
  cloud.doc = l => db.doc(`data/users/${id}/${l}`);
  for (const l of ['ko', 'prefs']) cloud.doc(l).onSnapshot(s => {
    const got = s.exists ? JSON.parse(JSON.stringify(s.data())) : null, before = l === 'prefs' ? set.t : JSON.stringify(data);
    if (got && l === 'prefs') { if (got.t > set.t) { Object.assign(set, got.s, { t: got.t }); store.set('set', set); if (fresh2()) saveSet(); } }
    else if (got) data = C.merge(data, got);
    if (s.metadata.fromCache) return;
    cloud.state = 'ok'; const first = !cloud.ready[l]; cloud.ready[l] = true;
    if (l === 'prefs') { if (set.t !== before && idle()) draw(); if (first && set.t > (got?.t || 0)) push(l); return; }
    if (JSON.stringify(data) !== before) { store.set('ko', data); if (idle()) draw(); }
    if (first && (Object.keys(data.w).length || Object.keys(data.l).length)) push(l);
    if (first) checkup();
  }, () => { cloud.state = 'fail'; cloud.ready[l] = false; });
}

/* 소리 */
const LADY = /yuna|sora|heami|sun-?hi|seoyeon|jimin|ji-?min|yujin|injoon.*f|female|여성|google 한국/i;
const voices = () => (window.speechSynthesis?.getVoices() || []).filter(v => v.lang.replace('_', '-').toLowerCase().startsWith('ko'));
const CV = { buttery: '1', airy: '2', glassy: '3', rounded: '4' };
async function say(text, slow, pick = set.voice || 'auto') {
  text = String(text).replace(/\.\.\./g, ' ').replace(/#\d+/g, ''); if (/^[ㄱ-ㅎ]$/.test(text)) text = CONS.find(c => c.ch === text)?.ex || text; if (/^[ㅏ-ㅣ]$/.test(text)) text = VOW.find(c => c.ch === text)?.ex || text;
  const rate = (slow ? .65 : 1) * set.rate, syn = window.speechSynthesis, vs = voices(), mine = pick.startsWith('c:') && cloud.tts;
  if (!mine && (vs.length || (syn && !cloud.tts))) {
    syn.cancel(); const v = vs.find(v => 's:' + v.name === pick) || vs.find(v => LADY.test(v.name)) || vs[0];
    const u = new SpeechSynthesisUtterance(text); u.lang = 'ko-KR'; u.rate = rate; if (v) u.voice = v;
    u.onerror = e => { if (!/cancel|interrupt/.test(e.error)) toast(T('آواز نہیں چل سکی۔ فون کی سیٹنگ میں کورین آواز (Text-to-speech) انسٹال کریں۔', '소리를 재생하지 못했어요. 휴대폰 설정에서 한국어 음성(TTS)을 설치해 주세요.')); }; syn.speak(u); return;
  }
  if (!cloud.tts) return toast(T('یہاں آواز نہیں چل سکتی۔ Chrome میں کھولیں۔', '이 화면에서는 소리를 재생할 수 없어요. Chrome에서 열어 주세요.'));
  syn?.cancel();
  try { await cloud.tts.speak(text, { ...(mine ? { voice: pick.slice(2) } : {}), language: 'ko', rate: Math.max(.7, Math.min(1.5, rate)) }); }
  catch (e) { if (e?.code === 'rate_limited') toast(T('آواز بہت بار چلائی گئی۔ تھوڑی دیر بعد دبائیں۔', '소리를 너무 자주 재생했어요. 잠시 뒤에 다시 눌러 주세요.')); else if (e?.code === 'not_granted') toast(T('آواز بند ہے۔', '소리 재생이 꺼져 있어요.')); }
}
function sayLines(lines) {
  const syn = window.speechSynthesis, vs = voices(), clean = t => t.replace(/\( ?[㉠-㉣] ?\)/g, ' ');
  if (!syn || (!vs.length && cloud.tts)) return say(lines.map(l => clean(l.t)).join(' '));
  syn.cancel(); const lady = vs.find(v => 's:' + v.name === set.voice) || vs.find(v => LADY.test(v.name)) || vs[0], man = vs.find(v => v !== lady && !LADY.test(v.name)) || lady;
  for (const l of lines) { const u = new SpeechSynthesisUtterance(clean(l.t)), m = l.who === '남', v = m ? man : lady; u.lang = 'ko-KR'; u.rate = set.rate; u.pitch = m ? (man === lady ? .55 : .9) : l.who === '여' ? 1.12 : 1; if (v) u.voice = v; syn.speak(u); }
}
voices(); window.speechSynthesis?.addEventListener?.('voiceschanged', () => { if (ui.view === 'set' && !ui.sess) draw(); });
let tt; function toast(m) { $('#toast').innerHTML = `<p class="toast">${mix(m)}</p>`; clearTimeout(tt); tt = setTimeout(() => $('#toast').textContent = '', 4500); }

/* AI */
async function ask(prompt, opt = {}) {
  if (!cloud.sample) throw { m: window.LE ? T('AI کے لیے سیٹنگ میں اپنا AI اکاؤنٹ جوڑیں۔', 'AI 기능을 쓰려면 설정에서 AI 계정을 연결해 주세요.') : T('AI کی سہولت صرف Claude میں لاگ اِن ہو کر کھولنے پر ملتی ہے۔', 'AI 기능은 Claude에 로그인한 상태로 열었을 때 쓸 수 있어요.') };
  try { return opt.json ? await cloud.sample.json(prompt) : (await cloud.sample(prompt)).text; }
  catch (e) { if (e?.le) throw { m: e.le }; throw { m: { not_granted: T('AI کی اجازت نہیں دی گئی۔ دوبارہ دبا کر اجازت دیں۔', 'AI 사용이 허용되지 않았어요. 다시 눌러 허용해 주세요.'), rate_limited: T('AI کی حد پوری ہو گئی۔ تھوڑی دیر بعد کوشش کریں۔', 'AI 사용 한도에 닿았어요. 잠시 뒤에 다시 시도해 주세요.') }[e?.code] || T('AI کا جواب نہیں ملا۔ دوبارہ کوشش کریں۔', 'AI 답변을 받지 못했어요. 다시 시도해 주세요.') }; }
}
const arr = x => Array.isArray(x) ? x : [], str = x => String(x ?? '').trim();
const TAGS = { j: ['نیچے کا حرف (받침)', '받침'], v: ['ملتے جلتے حرفِ علت', '비슷한 모음'], c: ['ک، کھ جیسی آوازیں', '예사·거센·된소리'], sound: ['جیسا سنا ویسا لکھا', '소리 나는 대로 씀'], typo: ['ایک حرف کی غلطی', '한 글자 실수'], mix: ['دوسرے لفظ سے الجھن', '다른 단어와 혼동'], x: ['یاد نہیں', '기억 안 남'], r: ['دیکھ کر پہچانا', '보기를 봐야 앎'] };
const tagName = t => TAGS[t] ? T(...TAGS[t]) : t;
// 기록만으로 만드는 분석(로그인 없이도 항상 나온다)
function localRep() {
  const cnt = {}; for (const e of data.e) for (const k of e.tag in TAGS ? [e.tag] : /^[jvc]+$/.test(e.tag) ? [...e.tag] : []) cnt[k] = (cnt[k] || 0) + 1;
  const tc = { o: 0, s: 0, r: 0, n: 0 }; for (const w of words) { const c = tcOf(w.id); if (c) tc[c]++; }
  const ex = k => [...new Set(data.e.filter(e => e.tag.includes(k) && e.c).map(e => e.c))].slice(-4).join(', '), out = [];
  const add = (n, what, why, how) => n && out.push({ n, what, why, how });
  add(cnt.j >= 2 && cnt.j, ['نیچے کے حرف (받침) میں غلطی', '받침을 자주 틀려요'], [`${ex('j')} جیسے الفاظ میں نیچے کا حرف غلط لکھا۔ آخر کی آوازیں ملتی جلتی ہیں، اس لیے صرف سن کر لکھنا مشکل ہے۔`, `${ex('j')} 같은 단어에서 받침을 틀렸어요. 끝소리가 비슷해서 듣기만으로는 쓰기 어려워요.`], ['ہنگل ٹیب میں "받침" کا سبق دوبارہ دیکھیں اور لفظ کو خانوں میں توڑ کر لکھیں۔', '한글 탭의 받침 수업을 다시 보고, 단어를 칸으로 나눠 써 보세요.']);
  add(cnt.v >= 2 && cnt.v, ['ملتے جلتے حرفِ علت (ㅓ/ㅗ، ㅡ/ㅜ، ㅐ/ㅔ)', '비슷한 모음(ㅓ/ㅗ, ㅡ/ㅜ, ㅐ/ㅔ)을 헷갈려요'], [`${ex('v')} میں حرفِ علت بدل گیا۔ ㅓ اور ㅡ اردو میں نہیں ہیں۔`, `${ex('v')}에서 모음이 바뀌었어요. ㅓ와 ㅡ는 우르두어에 없는 소리예요.`], ['ہنگل ٹیب میں "سن کر چنیں" کی مشق کریں، اور لفظ بولتے وقت ہونٹوں کی شکل پر دھیان دیں۔', '한글 탭의 "듣고 고르기"를 연습하고, 말할 때 입술 모양에 주의하세요.']);
  add(cnt.c >= 2 && cnt.c, ['ㄱ/ㅋ/ㄲ جیسی تین آوازوں میں الجھن', 'ㄱ/ㅋ/ㄲ 같은 세 갈래 소리를 헷갈려요'], [`${ex('c')} میں عام، ہوا والی اور سخت آواز بدل گئی۔`, `${ex('c')}에서 예사소리·거센소리·된소리가 바뀌었어요.`], ['ک/کھ کا فرق یاد کریں: ㅋ = کھ، ㄲ = ک۔ ہنگل ٹیب میں 가 카 까 سن کر چنیں۔', 'ک/کھ 구별을 떠올리세요: ㅋ = کھ, ㄲ = ک. 한글 탭에서 가 카 까를 듣고 고르세요.']);
  add(cnt.sound >= 2 && cnt.sound, ['جیسا سنا ویسا لکھا', '소리 나는 대로 썼어요'], [`${ex('sound')}: آواز صحیح یاد ہے، مگر لکھائی الگ ہے۔ کورین میں آواز آگے جڑ جاتی ہے (한국어 → 한구거)۔`, `${ex('sound')}: 소리는 맞게 기억하지만 표기가 달라요. 한국어는 소리가 이어져요(한국어 → 한구거).`], ['لفظ کے کارڈ میں لکھائی اور آواز دونوں ساتھ دیکھیں۔ "آواز کا آگے جڑنا" کا سبق پڑھیں۔', '단어 카드에서 표기와 소리를 함께 보세요. 연음 수업을 읽어 보세요.']);
  add(tc.r >= 3 && tc.r, ['دیکھ کر پہچانتے ہیں، خود یاد نہیں آتا', '보면 알지만 스스로 떠올리지 못해요'], [`${tc.r} الفاظ ایسے ہیں جو آپ لکھ نہ سکے مگر چار میں سے چن لیے۔`, `${tc.r}개 단어는 쓰지 못했지만 보기에서는 골랐어요.`], ['مطلب دیکھ کر پہلے اونچی آواز میں بولیں، پھر لکھیں۔ ان الفاظ کا دوبارہ ٹیسٹ دیں۔', '뜻을 보고 먼저 소리 내어 말한 뒤 쓰세요. 이 단어들만 다시 테스트해 보세요.']);
  add(tc.n >= 3 && tc.n, ['کچھ الفاظ بالکل یاد نہیں', '아예 기억나지 않는 단어가 있어요'], [`${tc.n} الفاظ چار میں سے بھی نہیں پہچانے۔`, `${tc.n}개 단어는 보기에서도 고르지 못했어요.`], ['انہیں نئے لفظ کی طرح کارڈ سے دوبارہ سیکھیں؛ یہ روز کی پڑھائی میں زیادہ آئیں گے۔', '새 단어처럼 카드로 다시 배우세요. 매일 학습에 더 자주 나와요.']);
  const weak = Object.keys(data.top).filter(k => /^[qcn]:/.test(k) && data.top[k].n >= 3 && acc(k) < 70 && topName(k)).sort((a, b) => acc(a) - acc(b)).slice(0, 3);
  for (const k of weak) add(1, [`${topName(k, 'ur')}: ${acc(k)}%`, `${topName(k, 'ko')}: ${acc(k)}%`], [`${data.top[k].n} سوالوں میں سے ${data.top[k].o} صحیح۔`, `${data.top[k].n}문제 가운데 ${data.top[k].o}문제 맞힘.`], ['یہ سبق دوبارہ پڑھیں اور کوئز پھر حل کریں۔', '이 수업을 다시 읽고 퀴즈를 한 번 더 푸세요.']);
  return out.sort((a, b) => b.n - a.n);
}
const topName = (k, lang) => { const o = k[0] === 'n' ? NUM.KINDS.find(x => x[0] === k.slice(2))?.[1] : k[0] === 'h' ? { ur: 'ہنگل: ' + k.slice(2), ko: '한글: ' + k.slice(2) } : (k[0] === 'q' ? topics : confs).find(t => t.id === k.slice(2))?.name; return o ? (lang ? o[lang] : L(o)) : ''; };
async function analyze() {
  if (ui.report) return; ui.report = true; ui.err = ''; draw();
  const errs = data.e.slice(-40).map(e => ({ area: SK[e.k]?.[1] || e.k, target: e.c, wrote: e.a, kind: TAGS[e.tag]?.[1] || e.tag })), tc = { o: 0, s: 0, r: 0, n: 0 }; for (const w of words) { const c = tcOf(w.id); if (c) tc[c]++; }
  const tops = Object.keys(data.top).filter(k => data.top[k].n >= 3 && topName(k)).map(k => `${topName(k, 'ko')} ${acc(k)}%`);
  const prompt = `당신은 우르두어를 모어로 하는 한국어 완전 초급 학습자(한국에서 일하거나 공부하는 파키스탄인)를 돕는 한국어 교사입니다. 아래는 학습 앱의 기록입니다.
틀린 답(JSON, target은 정답, wrote는 학습자가 쓴 답): ${JSON.stringify(errs)}
쓰기 테스트 최근 결과(단어 수): 맞음 ${tc.o}, 철자만 틀림 ${tc.s}, 보기를 보면 앎 ${tc.r}, 기억 안 남 ${tc.n}
영역별 정답률: ${tops.join(', ') || '기록 없음'}
배운 단어 수: ${seen(words)} / ${words.length}

이 기록에서 반복되는 약점을 찾아 주세요. 우르두어 화자가 겪는 어려움(ㅓ·ㅡ 모음, 받침, 예사소리·거센소리·된소리, 연음 표기, 조사, 두 가지 수 체계)과 연결해 설명하고, 기록에 없는 것은 지어내지 마세요.
다음 JSON만 출력하세요: {"ur": {"summary": "두세 문장 요약", "good": ["잘하는 점 1~2개"], "weak": [{"what": "약점 이름", "why": "왜 틀리는지, 실제 예 포함", "how": "구체적인 연습 방법"}], "plan": ["다음 3일 계획 3개"]}, "ru": {같은 구조, "ur"와 같은 내용을 로마자 우르두어(Roman Urdu, 예: aap ka naam kya hai)로}, "ko": {같은 구조, 같은 내용의 한국어 번역}}
"ur"는 쉬운 우르두어(나스탈리크 문자, آپ 높임, 짧은 문장)로 쓰고 한국어 단어는 한글 그대로 두세요. "ko"는 해요체로 쓰세요. weak는 2~4개. 이모지와 마크다운 기호는 쓰지 마세요.`;
  try {
    const r = await ask(prompt, { json: true }), part = p => ({ summary: str(p?.summary), good: arr(p?.good).map(str).slice(0, 3), weak: arr(p?.weak).map(x => ({ what: str(x?.what), why: str(x?.why), how: str(x?.how) })).filter(x => x.what).slice(0, 4), plan: arr(p?.plan).map(str).slice(0, 4) });
    const rep = { t: Date.now(), ur: part(r?.ur), ru: part(r?.ru), ko: part(r?.ko) }; if (!rep.ur.summary) throw { m: T('AI کا جواب پڑھا نہیں جا سکا۔ دوبارہ کوشش کریں۔', 'AI 답변을 읽지 못했어요. 다시 시도해 주세요.') };
    data.rep = rep; save();
  } catch (e) { ui.err = e?.m || T('تجزیہ نہیں ہو سکا۔', '분석하지 못했어요.'); }
  ui.report = false; if (!ui.sess) draw();
}
async function explain(id) {
  const it = find(id); if (!it || ui.busy) return; ui.busy = 'explain'; draw();
  try { exp[id + set.ui] = await ask(`당신은 우르두어 화자에게 한국어를 가르치는 교사입니다. 한국어 단어 "${it.head}"(뜻: ${it.mean.ko})를 완전 초급자에게 ${ru() ? '쉬운 로마자 우르두어(Roman Urdu, 예: aap ka naam kya hai)로' : '쉬운 우르두어(우르두 문자)로'} 설명하세요. 순서: 언제 쓰는지, 비슷한 말과의 차이나 높임 차이, 아주 쉬운 예문 2개(한국어 문장과 우르두어 뜻). 한국어는 한글 그대로 쓰고, 6문장 이내, 이모지와 마크다운 기호 없이 쓰세요.`); }
  catch (e) { toast(e?.m); }
  ui.busy = ''; draw();
}
async function glAI(tok, sent) {
  if (ui.busy) return; ui.busy = 'gl'; draw();
  try { const r = await ask(`한국어 문장 "${sent}"에서 "${tok}"의 뜻을 우르두어 화자인 완전 초급자에게 알려 주세요. JSON만 출력: {"m": "우르두어 뜻(짧게)", "d": "쉬운 우르두어 한두 문장 설명. 기본형과 붙은 조사·어미를 풀어서", "ko": "위 내용을 한국어로 한 문장"}`, { json: true }); glx[tok] = { m: str(r?.m), d: str(r?.d), ko: str(r?.ko) }; }
  catch (e) { toast(e?.m); }
  ui.busy = ''; draw();
}
const exp = {}, glx = {};

/* 객관 점검: 최근 답안으로 간격 배율을 다시 정한다 */
const total = () => Object.values(data.d).reduce((a, d) => a + (d.n || 0), 0);
function checkup(force) {
  const n = total(), c = data.chk; if (!force && (!set.chk || n < 20 || (c && (Date.now() - c.t < set.chk * C.DAY || n - c.n < 10)))) return;
  const f = {}, up = [], down = [], gap = [], under = [];
  for (const [id, r] of Object.entries(data.w)) {
    if (!find(id)) continue; const v = Math.min(C.factor(r), tf(id) < 1 ? tf(id) : 9), was = c?.f?.[id] ?? 1; if (v !== 1) f[id] = v;
    if (v < was) up.push(id); if (v > was) down.push(id); if (famOf(id) === 3 && v < 1) gap.push(id); if (famOf(id) === 1 && r.b >= 3 && v >= 1) under.push(id);
  }
  data.chk = { t: Date.now(), n, f, up: up.slice(0, 30), down: down.slice(0, 30), gap: gap.slice(0, 20), under: under.slice(0, 20), nu: up.length, nd: down.length };
  save(); if (idle()) draw(); if (!force) { toast(T('نیا جائزہ تیار ہے۔ "تجزیہ" میں دیکھیں۔', '새 점검 결과가 나왔어요. 분석에서 볼 수 있어요.')); if (data.rep && cloud.sample) analyze(); }
}

/* 문제 만들기 */
const head = it => it.head, ansOf = it => it.kind === 's' ? it.s : it.head;
const pickOpts = (it, f) => { const pool = words.filter(w => w.id !== it.id && w.head !== it.head && w.mean.ur !== it.mean.ur); return C.shuffle([f(it), ...[...new Set([...C.shuffle(pool.filter(w => w.theme === it.theme)), ...C.shuffle(pool)].map(f))].filter(x => x !== f(it)).slice(0, 3)]); };
const testQ = it => ({ id: it.id, mode: 'test', opts: pickOpts(it, w => w.head) });
const testRun = (ws, title) => start(ws.map(testQ), title || T('لکھنے کا ٹیسٹ', '단어 집중 테스트'), { test: true, res: {}, t0: Date.now() });
const long = it => C.key(it.head).length > 6;
const modeOf = it => { const r = data.w[it.id]; return it.kind === 's' ? 'build' : !r || r.b < 1 ? 'pick' : r.b < 2 && set.mode !== 'write' || long(it) ? 'pickk' : 'write'; };
const gramQ = it => ({ mode: 'quiz', k: 'g', id: it.id, top: it.top, tn: L(it.tn), q: it.q, ask: it.ur, ans: it.ans, opts: C.shuffle(it.c), why: it.why, say: it.say });
const numQ = (kind, hear, hi) => { const q = NUM.quiz(kind, hear, hi), tn = L(NUM.KINDS.find(k => k[0] === kind)[1]); return { mode: 'quiz', k: 'n', top: 'n:' + kind, tn, hear: q.hear, q: q.hear ? '' : q.show, ask: q.hear ? T('سن کر صحیح نمبر چنیں', '듣고 맞는 숫자를 고르세요') : T('یہ کورین میں کیسے پڑھیں گے؟', '한국어로 어떻게 읽어요?'), eid: q.show, ans: q.ans, opts: C.shuffle(q.c), why: { ur: `${q.show} = ${q.s}۔ ${q.why.ur}`, ko: `${q.show} = ${q.s}. ${q.why.ko}` }, say: q.s, plain: q.hear }; };
// 한글 연습: 듣고 고르기, 보고 소리 고르기
const SYL = () => { const c = C.shuffle([...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎ'])[0], v = C.shuffle([...'ㅏㅓㅗㅜㅡㅣㅐㅑㅕㅛㅠ'])[0], j = Math.random() < .4 ? C.shuffle([...'ㄱㄴㄹㅁㅂㅇ'])[0] : ''; return H.join(c, v, j); };
const earQ = () => { const g = C.shuffle(LES.ear)[0].split(' '), a = C.shuffle(g)[0]; return { mode: 'quiz', k: 'h', top: 'h:ear', tn: T('سن کر چنیں', '듣고 고르기'), hear: true, q: '', ask: T('آواز سن کر صحیح حرف چنیں', '소리를 듣고 맞는 글자를 고르세요'), eid: a, ans: a, opts: C.shuffle(g), why: { ur: `${a} = ${H.pron(a).ur}`, ko: `${a} = ${H.pron(a).ro}` }, say: a }; };
const readQ = () => { const a = SYL(), o = new Set([pronT(a)]); while (o.size < 4) o.add(pronT(SYL())); return { mode: 'quiz', k: 'h', top: 'h:read', tn: T('پڑھنا', '읽기'), q: a, ask: T('یہ حرف کیسے پڑھیں گے؟', '이 글자는 어떻게 읽어요?'), eid: a, ans: pronT(a), opts: C.shuffle([...o]), why: { ur: `${a} = ${H.split(a).filter(Boolean).join(' + ')}`, ko: `${a} = ${H.split(a).filter(Boolean).join(' + ')}` }, say: a, plain: true, pr: true }; };
function prep(it, mode) {
  if (it.kind === 'q') return gramQ(it);
  const q = { id: it.id, mode };
  if (mode === 'pick') q.opts = pickOpts(it, w => L(w.mean));
  if (mode === 'pickk') q.opts = pickOpts(it, w => w.head);
  if (mode === 'build') { q.tiles = it.s.split(' '); q.order = C.shuffle(q.tiles.map((_, i) => i)); if (q.tiles.length > 1 && q.order.every((v, i) => v === i)) q.order.reverse(); }
  return q;
}
const wordQ = it => { const m = modeOf(it); return it.kind === 'w' && !data.w[it.id] ? [{ id: it.id, mode: 'intro' }, prep(it, m)] : [prep(it, m)]; };
function start(q, title, extra) {
  if (!q.length) return toast(T('ابھی کوئی سوال نہیں۔ پہلے نئے الفاظ سیکھیں۔', '지금 풀 문제가 없어요. 새 단어를 먼저 배워 보세요.'));
  ui.sess = { q, i: 0, title, right: 0, total: 0, input: '', keys: [], tries: 0, picks: [], ...extra }; ui.sheet = null; draw(); intro(); scrollTo(0, 0);
}
const due = () => items.filter(x => data.w[x.id] && dueAt(x.id) <= Date.now()).sort((a, b) => dueAt(a.id) - dueAt(b.id));
const FOCUS = { kids: /^(baby|kidtalk|daycare|kinderevent|school2|childhealth|play|mart|chores)$/, tk: /^(t1|t2|testword)/ };
const fresh = () => { const l = words.filter(w => !data.w[w.id]), re = FOCUS[set.focus]; if (!re) return l; const a = l.filter(w => /^(greet|people)$/.test(w.theme)), b = l.filter(w => re.test(w.theme) && (set.focus !== 'tk' || set.tkl >= 2 || !/^t2/.test(w.theme))), got = new Set([...a, ...b]); return [...a, ...b, ...l.filter(w => !got.has(w))]; };
function plan() { const n = set.goal, o = due(), w = fresh(), f = Math.min(w.length, Math.max(n - o.length, Math.ceil(n * .4))); return { old: o.slice(0, n - f), fresh: w.slice(0, f), wait: o.length }; }
const cur = () => ui.sess?.q[ui.sess.i], itOf = q => q && q.mode !== 'quiz' ? find(q.id) : null;
const intro = () => { const q = cur(); if (!q) return; if (q.mode === 'intro' || q.mode === 'pick') say(find(q.id).head); if (q.hear) say(q.say); if (q.mode === 'tk' && tkBy.get(q.id).it.s === 'L') sayLines(tkBy.get(q.id).it.lines); };

/* 채점 기록 */
function record(q, ok, typed, tag) {
  const now = Date.now(), d = data.d[C.day()] ||= {}, it = itOf(q), k = it ? (it.kind === 's' ? 'c' : 'v') : q.k;
  d.n = (d.n || 0) + 1; d[k + 'n'] = (d[k + 'n'] || 0) + 1; if (ok) d[k + 'o'] = (d[k + 'o'] || 0) + 1; if (it?.kind === 'w' && !data.w[q.id]) d.nw = (d.nw || 0) + 1;
  if (q.id && !(q.again && ok && data.w[q.id]?.b)) data.w[q.id] = C.next(data.w[q.id], ok, now);
  if (q.top) { const o = data.top[q.top] || { n: 0, o: 0 }; data.top[q.top] = { n: o.n + 1, o: o.o + (ok ? 1 : 0), t: now }; }
  if (tag || !ok) data.e = [...data.e, { t: now, k, id: it || q.mode === 'tk' ? q.id : q.eid || q.q, a: String(typed || '').slice(0, 60), c: it ? ansOf(it) : q.ans, tag: tag || (k === 'v' ? 'x' : q.tn || k) }].slice(-100);
  const s = ui.sess; s.total++; if (ok) s.right++;
  if (!ok && !q.again) s.q.push(it ? { ...prep(it, q.mode), again: true } : { ...q, opts: C.shuffle(q.opts), again: true });
  save();
}
function finish(ok, typed, tag, msg) { const s = ui.sess; s.done = true; s.ok = ok; s.msg = msg || ''; record(cur(), ok, typed, tag); draw(); const q = cur(), it = itOf(q), t = it ? ansOf(it) : q.say; if (t) say(t); }
/* 집중 테스트: 떠올려 쓰기, 철자 한 번 더, 그래도 안 되면 보기에서 고르기 */
function endTest(s) { if (!s?.test || s.saved || !s.total) return; s.saved = true; const c = Object.values(s.res), n = x => c.filter(y => y === x).length; data.ts = [...data.ts, { t: s.t0, n: c.length, o: n('o'), s: n('s'), r: n('r'), x: n('n') }].slice(-30); save(); }
function finishTest(code, msg) {
  const s = ui.sess, it = itOf(cur()), id = it.id, now = Date.now(), d = data.d[C.day()] ||= {}, ok = code === 'o', r = data.w[id], p = data.test[id], typed = String(s.first || '').slice(0, 40);
  d.n = (d.n || 0) + 1; d.tn = (d.tn || 0) + 1; if (ok) d.to = (d.to || 0) + 1;
  if (r) { if (ok ? dueAt(id) <= now || r.b < 2 : code === 'n') data.w[id] = C.next(r, ok, now); else if (code === 'r') data.w[id] = { ...C.next(r, false, now), b: Math.max(1, Math.min(r.b - 1, 3)) }; }
  else if (ok || code === 's') { data.w[id] = { b: ok ? 3 : 2, due: now, t: now, n: 1, x: 0, h: '1' }; d.nw = (d.nw || 0) + 1; }
  data.test[id] = { h: ((p?.h || '') + code).slice(-8), n: (p?.n || 0) + 1, t: now, k: data.w[id]?.n || 0, a: ok ? '' : typed };
  if (!ok) data.e = [...data.e, { t: now, k: 't', id, a: typed, c: it.head, tag: code === 's' ? s.why || 'typo' : code === 'r' ? 'r' : s.mixed ? 'mix' : 'x' }].slice(-100);
  Object.assign(s, { done: true, ok, code, msg: msg || '' }); s.total++; if (ok) s.right++; s.res[id] = code; save(); draw(); say(it.head);
}
const spellMsg = g => g.why === 'sound' ? T('آواز صحیح ہے، مگر لکھائی الگ ہے۔', '소리는 맞아요. 표기가 달라요.') : g.why === 'typo' ? T('تقریباً صحیح۔ ایک جگہ فرق ہے۔', '거의 맞았어요. 한 군데가 달라요.') : T('تقریباً صحیح۔ نشان والے حرف دوبارہ دیکھیں۔', '거의 맞았어요. 표시된 글자를 다시 보세요.');
function submitTest() {
  const s = ui.sess, it = itOf(cur()), g = C.test(it, s.input, words); if (!g || s.done) return;
  if (g.code === 'o') return s.sp ? finishTest('s', T('مطلب یاد تھا، ہجے دوسری بار میں صحیح ہوئے۔', '뜻은 떠올렸고 철자는 두 번째에 맞혔어요.')) : finishTest('o', g.twin ? T(`${g.twin} بھی صحیح ہے۔ یہاں ${it.head} پوچھا گیا تھا۔`, `${g.twin}도 맞아요. 여기서는 ${it.head}를 물었어요.`) : '');
  if (s.sp) { s.m = C.marks(s.input, it.head); return finishTest('s', T('مطلب یاد تھا۔ صرف ہجے ایک بار اور دیکھ لیں۔', '뜻은 떠올렸어요. 철자만 한 번 더 보세요.')); }
  s.first = s.input;
  if (g.code === 's') { s.sp = true; s.why = g.why; s.m = g.m; s.bad = spellMsg(g); s.hideRight = true; draw(); return; }
  s.look = true; s.mixed = !!g.mix; s.bad = g.mix ? T(`${s.input} کا مطلب "${g.mix.mean.ur}" ہے۔`, `${s.input}: "${g.mix.mean.ko}"라는 뜻이에요.`) : T(`${s.input}: یہ کوئی اور لفظ ہے۔`, `${s.input}: 다른 단어예요.`); draw();
}
function submit() {
  const s = ui.sess, it = itOf(cur()), g = C.test(it, s.input, words); if (!g || s.done) return;
  if (g.code === 'o') return finish(!s.tries && !s.hint, s.first || s.input, s.firstTag, g.twin ? T(`${g.twin} بھی صحیح ہے۔`, `${g.twin}도 맞아요.`) : '');
  if (!s.tries) { s.first = s.input; s.firstTag = g.code === 's' ? g.why : g.mix ? 'mix' : 'x'; }
  s.tries++;
  if (g.code === 's' && s.tries < 3) { s.m = g.m; s.hideRight = true; s.bad = spellMsg(g); return draw(); }
  if (s.tries >= 2) { s.m = C.marks(s.input, it.head); s.hideRight = false; return finish(false, s.first, s.firstTag); }
  s.m = null; s.bad = g.mix ? T(`${s.input} کا مطلب "${g.mix.mean.ur}" ہے۔ دوبارہ کوشش کریں۔`, `${s.input}: "${g.mix.mean.ko}"라는 뜻이에요. 다시 써 보세요.`) : T('یہ کوئی اور لفظ ہے۔ اشارہ دیکھ کر دوبارہ لکھیں۔', '다른 단어예요. 힌트를 보고 다시 써 보세요.'); setInput(''); draw();
}
function setInput(v) { const s = ui.sess; s.input = v; s.keys = H.keysOf(v); }
function step() {
  const s = ui.sess; Object.assign(s, { done: false, input: '', keys: [], tries: 0, hint: 0, bad: '', first: '', firstTag: '', picks: [], sp: false, look: false, code: '', m: null, why: '', mixed: false, shift: false, pk: null }); s.i++; ui.sheet = null;
  if (s.i >= s.q.length && s.lid && !s.saved) { s.saved = true; data.l[s.lid] = { s: pct(s.right, s.total), t: Date.now() }; save(); }
  if (s.i >= s.q.length) endTest(s);
  draw(); intro(); scrollTo(0, 0);
}

/* 화면 조각 */
const tap = s => `<span class="kb" lang="ko">${s.split(' ').map(w => /[\p{L}\p{N}]/u.test(w) ? `<span class="t" role="button" tabindex="0" data-a="gl" data-v="${esc(w)}" data-k="${esc(s)}">${esc(w)}</span>` : esc(w)).join(' ')}</span>`;
const sound = (t, l) => `<button class="ic" data-a="say" data-v="${esc(t)}" aria-label="${esc(T('سنیں', '듣기'))}: ${esc(l || t)}">${ic('say')}</button>`;
const sayRow = (s, u, who, own) => `<div class="say">${sound(s)}<div>${who ? `<small>${mix(who)}</small>` : ''}${tap(s)}${pron(s, own)}${tr(u)}</div></div>`;
const row = (a, t, sub, r = ic('go', 1), bar) => `<button class="st" ${a}><span><h3>${t}</h3>${sub ? `<small>${sub}</small>` : ''}${bar == null ? '' : `<span class="bar"><i style="width:${bar}%"></i></span>`}</span>${r}</button>`;
const pic = w => { const a = ART.word(w); return a ? `<button class="pb" data-a="say" data-v="${esc(w.head)}" aria-label="${esc(T('سنیں', '듣기'))}: ${esc(w.head)}"><span class="pw" style="background:${ART.bg(w.theme)}">${a}</span><i>${ic('say')}</i></button>` : sound(w.head); };
const wRow = (w, extra = '') => `<div class="w">${pic(w)}<button data-a="card" data-v="${esc(w.id)}">${K(w.head)} ${pron(w.head, w.own)}${data.star[w.id]?.on ? ' <svg class="s1" viewBox="0 0 24 24"><path d="' + P.star + '"/></svg>' : ''}<em>${mix(L(w.mean))}</em>${extra}</button>${badge(w.id)}</div>`;
const seg = (k, l) => `<div class="seg scroll" role="group">${l.map(([v, n]) => `<button data-a="ui" data-k="${k}" data-v="${v}" class="${ui[k] === v ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const back = t => `<button class="row back" data-a="close">${ic('back')}${t}</button>`;
const TABN = { home: ['ہوم', '홈'], han: ['ہنگل', '한글'], word: ['الفاظ', '어휘'], gram: ['قواعد', '문법'], talk: ['گفتگو', '회화'], topik: ['TOPIK', 'TOPIK'] }, tabName = () => T(...(TABN[ui.tab] || TABN.home));
const subject = (k, h, sub) => `<div class="subject">${ART.scene(k)}<div><h1>${h}</h1>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
const cell = c => c.ur === c.ko ? mixU(c.ur) : B(c);
const table = tb => `<div class="scroll"><table>${tb.map((r, i) => `<tr>${r.map(c => i && tb.length > 1 && tb[0].some(h => h.ur !== h.ko || !/[가-힣]/.test(h.ur)) && i ? `<td>${cell(c)}</td>` : `<td>${cell(c)}</td>`).join('')}</tr>`).join('')}</table></div>`;
const scoreBd = id => { const a = acc(id); return a === null ? `<span class="bd b0">${T('ابھی نہیں کیا', '안 풀어 봄')}</span>` : `<span class="bd b${a >= 85 ? 3 : a >= 65 ? 2 : 1}"><bdi>${a}%</bdi></span>`; };
const det = (k, t, h) => `<details data-k="${k}" ${ui.open[k] ? 'open' : ''}><summary>${t}</summary><div>${h}</div></details>`;
const famBox = id => { const r = data.w[id], v = famOf(id); return `<div class="fam"><p><b>${T('یہ لفظ کتنا آتا ہے؟', '얼마나 익숙해요?')}</b><small>${r ? T('اگلی دہرائی: ', '다음 복습 ') + when(dueAt(id)) : T('ابھی سیکھا نہیں', '아직 배우기 전')}</small></p><div class="seg" role="group">${[[1, T('نہیں آتا', '모르겠어요')], [2, T('تھوڑا آتا ہے', '애매해요')], [3, T('آتا ہے', '알아요')]].map(([n, t]) => `<button class="f${n} ${v === n ? 'on' : ''}" data-a="fam" data-v="${n}" data-k="${esc(id)}" aria-pressed="${v === n}">${t}</button>`).join('')}</div></div>`; };
const FL = { yo: ['ابھی (شائستہ)', '현재 해요체'], past: ['پہلے (ماضی)', '과거'], fut: ['آگے (مستقبل)', '미래'], neg: ['نہیں', '부정'], nida: ['رسمی', '합니다체'], ban: ['بے تکلف (دوستوں میں)', '반말'], seyo: ['ادب سے کہنا', '높임 (으)세요'], adn: ['اسم سے پہلے', '명사 앞'], go: ['اور', '~고'], seo: ['اس لیے', '~아서/어서'], myeon: ['اگر', '~(으)면'] };
const PL = [['تو (موضوع)', '주제'], ['فاعل', '주어'], ['کو', '목적어'], ['کو / پر / میں', '~에'], ['میں (کام) / سے', '~에서'], ['بھی', '~도'], ['اور، کے ساتھ', '~하고'], ['سے، کی طرف', '~(으)로'], ['ہے', '~이에요/예요']];
const formRows = (it, keys) => { const f = H.forms(it.head, it.pos, it.irr); return `<table>${keys.filter(k => f[k]).map(k => `<tr><td><small>${T(...FL[k])}</small></td><td>${K(f[k])}<br>${pron(f[k])}</td><td style="width:44px">${sound(f[k])}</td></tr>`).join('')}</table>`; };
function formBox(it) {
  if (/^[va]$/.test(it.pos) && it.head.endsWith('다')) return det('form', `${T('بدلتی شکلیں', '변형 형태')} <small class="sp" style="text-align:end">${it.irr || /르다$/.test(it.head) ? T('بے قاعدہ', '불규칙') : T('فعل کے آخر بدلتے ہیں', '어미가 바뀌어요')}</small>`, formRows(it, ['yo', 'past', 'fut', 'neg', 'nida', 'ban', 'seyo', 'adn']) + `<button class="big alt" style="margin-top:8px" data-a="vf" data-v="${esc(it.id)}">${T('سب شکلیں دیکھیں', '모든 형태 보기')}</button>`);
  if (/^[np]$/.test(it.pos) && !/ /.test(it.head)) return det('form', `${T('بدلتی شکلیں', '변형 형태')} <small class="sp" style="text-align:end">${H.hasJong(it.head) ? T('آخر میں 받침 ہے', '받침 있음') : T('آخر میں 받침 نہیں', '받침 없음')}</small>`, `<table>${H.particles(it.head).map((p, i) => `<tr><td><small>${T(...PL[i])}</small></td><td>${K(p)}<br>${pron(p)}</td><td style="width:44px">${sound(p)}</td></tr>`).join('')}</table><p class="sub">${T('اسم کے آخر میں 받침 ہو یا نہ ہو، اس سے ساتھ جڑنے والا لفظ بدلتا ہے۔', '명사 끝에 받침이 있는지에 따라 붙는 말이 달라져요.')}</p>`);
  return '';
}
const more = it => { const out = []; for (const x of sents) if (x.s.includes(it.head.replace(/다$/, '')) && it.head.length > 1) { out.push(x); if (out.length > 2) break; } return out; };
function wordCard(it) {
  const m = more(it), e = exp[it.id + set.ui], on = !!data.star[it.id]?.on, p = H.pron(it.head, it.own);
  return `<div class="row" dir="ltr"><div class="sp"><b class="kb" lang="ko" style="font-size:29px;line-height:1.3;font-weight:700">${esc(it.head)}</b><p>${pron(it.head, it.own)}${p.diff ? ` <small>${K('[' + p.s + ']')}</small>` : ''}</p></div><button class="ic" data-a="star" data-v="${esc(it.id)}" aria-label="${T('ستارہ', '별표')}" aria-pressed="${on}">${ic('star').replace('<path', on ? '<path style="fill:var(--pop);stroke:var(--pop)"' : '<path')}</button>${sound(it.head)}</div>
    <p style="font-size:17px;font-weight:600">${B(it.mean)}</p>${it.note.ur ? `<p class="note" style="margin-top:6px">${B(it.note)}</p>` : ''}
    ${it.ex ? `<div style="margin-top:4px">${sayRow(it.ex, it.exu)}</div>` : ''}${formBox(it)}${m.length ? det('more', T(`گفتگو میں یہ لفظ: ${m.length} جملے`, `회화에 나오는 문장 ${m.length}개`), m.map(x => sayRow(x.s, x.ur)).join('')) : ''}
    ${e ? `<div class="ai"><p>${ru() ? esc(e) : mix(e)}</p></div>` : cloud.sample ? `<button class="row" style="color:var(--link);font-weight:600" data-a="explain" data-v="${esc(it.id)}" ${ui.busy === 'explain' ? 'disabled' : ''}>${ui.busy === 'explain' ? `<i class="spin"></i>${T('وضاحت لکھی جا رہی ہے', '설명을 쓰고 있어요')}` : ic('ai') + T('AI سے مزید وضاحت', 'AI에게 더 자세한 설명 듣기')}</button>` : ''}`;
}
// 쓰는 순서 그림
const strokes = (ch, n) => { const st = H.STROKE[ch]; if (!st) return ''; let d = 0; return `<svg viewBox="0 0 100 100" role="img" aria-label="${ch}" data-n="${n}">${st.map(p => `<path class="g" d="${p}"/>`).join('')}${st.map((p, i) => { const [x, y] = p.slice(1).split(/[ ,HVQA]/).map(Number), s = `<path class="s" pathLength="1" d="${p}" style="animation-delay:${d}s"/><circle cx="${x}" cy="${y}" r="5.5"/><text x="${x}" y="${y + 3.2}" text-anchor="middle" style="fill:#fff">${i + 1}</text>`; d += .8; return s; }).join('')}</svg>`; };
const PARTS = { ㄲ: 'ㄱㄱ', ㄸ: 'ㄷㄷ', ㅃ: 'ㅂㅂ', ㅆ: 'ㅅㅅ', ㅉ: 'ㅈㅈ', ㅐ: 'ㅏㅣ', ㅔ: 'ㅓㅣ', ㅒ: 'ㅑㅣ', ㅖ: 'ㅕㅣ', ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅏㅣ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅓㅣ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ' };
/* 최근 7일: 막대는 영역별 문제 수, 선은 그날 처음 배운 단어 수 */
const AREA = { h: ['ہنگل', '한글', 'p'], v: ['الفاظ', '어휘', 'v'], g: ['قواعد', '문법', 'g'], c: ['گفتگو', '회화', 'c'], n: ['گنتی', '숫자', 'n'], t: ['ٹیسٹ', '집중 테스트', 't'], k: ['TOPIK', 'TOPIK', 'k'] };
const weekData = () => [...Array(7)].map((_, i) => { const dt = new Date(); dt.setDate(dt.getDate() - 6 + i); const key = C.day(+dt), d = data.d[key] || {}; return { key, label: dateS(+dt), w: i === 6 ? T('آج', '오늘') : dt.toLocaleDateString(loc(), { weekday: 'short' }), n: d.n || 0, parts: Object.keys(AREA).filter(k => d[k + 'n'] > 0).map(k => ({ k, n: d[k + 'n'] })), added: d.nw || 0 }; });
const legend = k => `<i class="swatch a-${AREA[k][2]}"></i>${T(AREA[k][0], AREA[k][1])}`;
function weekly() {
  const days = weekData(), tot = days.reduce((n, d) => n + d.n, 0), added = days.reduce((n, d) => n + d.added, 0), max = Math.max(1, ...days.map(d => Math.max(d.n, d.added))), h = n => +(n * 88 / max).toFixed(2);
  const keys = Object.keys(AREA).filter(k => days.some(d => d.parts.some(x => x.k === k))), pts = days.map((d, i) => (i * 100 + 50) + ',' + (94 - h(d.added)));
  return `<section class="history"><div class="in"><h2>${T('پچھلے 7 دن', '최근 7일')}<button data-a="view" data-k="stat">${T(`کل ${seen(words)} الفاظ`, `누적 어휘 ${seen(words)}개`)} ${ic('go')}</button></h2>
    <div class="week"><div class="week-head"><span>${T('کل', '총')} <b>${tot}</b> ${T('سوال', '문제')}</span><span><i class="trace"></i>${T('نئے الفاظ', '새 어휘')} <b>+${added}</b></span></div>
    <div class="week-plot">${days.map(d => `<button data-a="dayInfo" data-v="${d.key}" aria-label="${esc(d.label)}: ${d.n}"><span class="week-axis"><span class="stack-bar" style="height:${h(d.n)}%">${d.parts.map(({ k, n }) => `<i class="a-${AREA[k][2]}" style="flex:${n}"></i>`).join('')}</span><i class="point" style="bottom:${h(d.added) + 6}%"></i></span><span class="day-name">${esc(d.w)}</span></button>`).join('')}
      <svg viewBox="0 0 700 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${pts.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg></div>
    ${keys.length ? `<div class="week-key">${keys.map(k => `<span>${legend(k)}</span>`).join('')}</div>` : ''}</div></div></section>`;
}
/* 오답노트 */
const errRows = () => data.e.map((e, i) => ({ e, i })).reverse().map(({ e, i }) => {
  const it = find(e.id) || qs.find(x => x.q === e.id), x = tkBy.get(e.id);
  const prompt = it?.kind === 'w' ? mix(L(it.mean)) : it?.kind === 's' ? (ur() ? mixU(it.ur) : K(it.s)) : it?.kind === 'q' ? K(it.q) : x ? K(x.stem || TK[x.it.type][0]) + `<small style="display:block">${K((x.it.lines[0]?.t || '').slice(0, 44))}</small>` : K(e.id);
  return { e, i, prompt, retry: it?.kind === 'q' ? () => gramQ(it) : it ? () => prep(it, it.kind === 's' ? 'build' : modeOf(it)) : x ? () => tkQ(x) : null };
});
/* TOPIK 연습과 모의고사 */
const tkPool = () => topik.filter(it => set.tkl >= 2 || it.lv === 1);
function tkPick(pool, n) {
  const rank = it => { const r = data.w[it.qs[0].id]; return !r ? 0 : String(r.h || '').endsWith('0') ? 1 : 2; }, out = []; let c = 0;
  for (const it of C.shuffle(pool).sort((a, b) => rank(a) - rank(b))) { if (c >= n) break; out.push(it); c += it.qs.length; }
  return out.sort((a, b) => TKO.indexOf(a.type) - TKO.indexOf(b.type));
}
const tkQ = (x, mock) => ({ mode: 'tk', k: 'k', id: x.id, top: 'k:' + x.it.type, tn: T(...TK[x.it.type][1]), ans: x.ans, opts: x.c.every(c => /^[㉠-㉣]$/.test(c)) ? [...x.c].sort() : C.shuffle(x.c), mock: !!mock, say: '' });
const tkRun = (its, title) => start(its.flatMap(it => it.qs.map(x => tkQ(x))), title);
const MOCK = { mini: { L: { la: 2, lb: 1, lc: 1, ld: 1, le: 2, lf: 1, lg: 1 }, R: { ra: 1, rb: 3, rc: 1, rd: 1, re: 1, rf: 1, rh: 1 }, min: 25 }, full: { L: { la: 4, lb: 2, lc: 4, ld: 4, le: 5, lf: 3, lg: 4 }, R: { ra: 3, rb: 9, rc: 3, rd: 5, re: 4, rf: 3, rg: 3, rh: 5 }, min: 100 } };
let tmr; const clock = ms => { const t = Math.max(0, Math.round(ms / 1000)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`; };
function tkMock(kind) {
  const m = MOCK[kind], pick = o => Object.entries(o).flatMap(([t, n]) => C.shuffle(topik.filter(it => it.type === t)).slice(0, n)), q = [...pick(m.L), ...pick(m.R)].flatMap(it => it.qs.map(x => tkQ(x, true)));
  start(q, T('فرضی امتحان', '모의고사'), { mock: kind, ans: {}, end: Date.now() + m.min * 6e4, t0: Date.now() }); if (!ui.sess) return;
  clearInterval(tmr); tmr = setInterval(() => { const s = ui.sess; if (!s?.mock || s.i >= s.q.length) return clearInterval(tmr); const left = s.end - Date.now(), e = $('#tm'); if (e) { e.textContent = clock(left); e.classList.toggle('low', left < 3e5); } if (left <= 0) { clearInterval(tmr); window.speechSynthesis?.cancel(); s.i = s.q.length; tkSave(s); draw(); } }, 1000);
}
function tkSave(s) {
  if (s.saved) return; s.saved = true; const now = Date.now(), d = data.d[C.day()] ||= {}, sec = { L: [0, 0], R: [0, 0] }; let o = 0;
  s.q.forEach((q, i) => { const x = tkBy.get(q.id), a = s.ans[q.id], ok = a === x.ans, t = data.top[q.top] || { n: 0, o: 0 }; sec[x.it.s][0]++; if (ok) { o++; sec[x.it.s][1]++; }
    d.n = (d.n || 0) + 1; d.kn = (d.kn || 0) + 1; if (ok) d.ko = (d.ko || 0) + 1; data.w[q.id] = C.next(data.w[q.id], ok, now); data.top[q.top] = { n: t.n + 1, o: t.o + (ok ? 1 : 0), t: now };
    if (!ok) data.e = [...data.e, { t: now + i, k: 'k', id: q.id, a: a || '', c: x.ans, tag: q.tn }].slice(-100); });
  s.right = o; s.total = s.q.length; s.sec = sec; data.ks = [...data.ks, { t: s.t0, kind: s.mock, n: s.q.length, o, l: sec.L, r: sec.R }].slice(-30); save();
}
const tkScore = (o, n) => n ? Math.round(o / n * 200) : 0, tkGrade = sc => sc >= 140 ? 2 : sc >= 80 ? 1 : 0;
const dday = () => { if (!/^\d{4}-\d\d-\d\d$/.test(set.tkd || '')) return null; const [y, m, d] = set.tkd.split('-').map(Number), a = new Date(); return Math.round((new Date(y, m - 1, d) - new Date(a.getFullYear(), a.getMonth(), a.getDate())) / C.DAY); };
const ddTxt = n => n > 0 ? 'D-' + n : n === 0 ? 'D-DAY' : 'D+' + -n;
const tapI = (t, sent) => t.split(' ').map(w => /[\p{L}\p{N}]/u.test(w) ? `<span class="t" role="button" tabindex="0" data-a="gl" data-v="${esc(w)}" data-k="${esc(sent || t)}">${esc(w)}</span>` : esc(w)).join(' ');
/* 아래에서 올라오는 판 */
const S = {
  w: ({ v }) => { const it = find(v); return it ? `${badge(it.id)}<div style="margin-top:4px">${wordCard(it)}${famBox(it.id)}${data.test[v] ? `<p class="row" style="margin-top:10px;flex-wrap:wrap"><b>${T('لکھنے کا ٹیسٹ', '집중 테스트')}</b>${tBd(tcOf(v))}<small>${T(`${data.test[v].n} بار`, `${data.test[v].n}번 봄`)}${data.test[v].a ? T('، میرا جواب: ', ', 내가 쓴 답 ') + K(data.test[v].a) : ''}</small></p>` : ''}</div>` : ''; },
  vf: ({ v }) => { const it = find(v); return `<div class="row"><div class="sp"><b class="kb" style="font-size:26px;font-weight:700">${esc(it.head)}</b><p style="font-weight:600">${B(it.mean)}</p></div>${sound(it.head)}</div>${formRows(it, Object.keys(FL))}`; },
  j: ({ v }) => {
    const j = JAMO.find(x => x.ch === v), parts = PARTS[v] ? [...PARTS[v]] : [v], isV = VOW.includes(j);
    return `<div class="row"><div class="sp"><h2><bdi class="k" style="font-size:34px;color:var(--link)">${j.ch}</bdi> <small>${K(j.name)}</small></h2><p>${T('قریب ترین آواز: ', '가까운 소리: ')}<b class="${ru() ? 'ro' : 'u'}" style="font-size:17px">${esc(ru() ? ROM(j.near) : j.near)}</b></p></div>${sound(j.ex, j.ch)}</div><p class="note">${B(j.note)}</p>
    <h3 style="margin-top:10px">${T('لکھنے کی ترتیب', '쓰는 순서')}</h3><div class="so" data-keep="so">${parts.map((p, i) => strokes(p, i)).join('')}</div><p class="sub" style="text-align:center">${PARTS[v] ? T('یہ حرف ان حصوں سے مل کر بنتا ہے۔ ', '이 글자는 이 부분들을 합쳐 만들어요. ') : ''}${T('اوپر سے نیچے، بائیں سے دائیں لکھیں۔', '위에서 아래로, 왼쪽에서 오른쪽으로 써요.')}</p>
    <button class="big alt" data-a="redraw">${ic('redo')}${T('دوبارہ دکھائیں', '다시 보기')}</button>
    <h3 style="margin-top:10px">${T('مثال', '예')}</h3><div class="chips">${(isV ? [...'ㄱㄴㅁㅅㅇ'].map(c => H.join(c, v)) : [...'ㅏㅓㅗㅜㅣ'].map(x => H.join(v, x))).map(s => `<button data-a="say" data-v="${s}">${K(s)} ${pron(s)}</button>`).join('')}</div>`;
  },
  day: ({ v }) => { const d = weekData().find(x => x.key === v); return d ? `<div class="day-report"><h2>${esc(d.label)} · ${d.n} ${T('سوال', '문제')}</h2>${d.parts.map(({ k, n }) => `<p>${legend(k)}<b>${n}</b></p>`).join('')}<p><i class="trace"></i>${T('نئے سیکھے ہوئے الفاظ', '새로 학습한 어휘')}<b>${d.added}</b></p></div>` : ''; },
  gl: ({ v, s }) => {
    const t = GLOSS.strip(v), hit = GLOSS.look(v), g = glx[t];
    return `<div class="row"><b class="kb sp" style="font-size:25px;font-weight:700">${esc(t)}</b>${sound(t)}</div><p>${pron(t)}</p>${hit.map(h => `<div class="st"><span><h3>${K(h.h)} &nbsp;${B(h.m)}</h3>${h.d ? `<small>${B(h.d)}</small>` : ''}</span>${h.id ? `<button class="bd b0" style="color:var(--link)" data-a="card" data-v="${esc(h.id)}">${T('کارڈ', '단어 카드')}</button>` : ''}</div>`).join('')}
    ${g ? `<div class="note" style="margin-top:8px"><b>${mix(ur() ? g.m : g.ko || g.m)}</b><p>${ur() ? mixU(g.d) : `<span class="ub">${mixU(g.m + ' — ' + g.d)}</span>`}</p></div>` : `${hit.length ? '' : `<p>${T('یہ لفظ ابھی لغت میں نہیں ہے۔', '사전에 아직 없는 말이에요.')}</p>`}${cloud.sample ? `<button class="row" style="color:var(--link);font-weight:600" data-a="glAI" data-v="${esc(t)}" data-k="${esc(s || '')}" ${ui.busy === 'gl' ? 'disabled' : ''}>${ui.busy === 'gl' ? `<i class="spin"></i>${T('ڈھونڈ رہے ہیں', '찾고 있어요')}` : ic('ai') + T('اس جملے میں مطلب AI سے پوچھیں', '이 문장에서의 뜻 AI에게 묻기')}</button>` : ''}`}`;
  }
};
const sheet = () => { const s = ui.sheet; if (!s) return ''; const top = s.at(-1), h = S[top.k](top); if (!h) return ''; return `<div class="sheet"><button data-a="shut" aria-label="${T('بند کریں', '닫기')}"></button><div role="dialog" aria-modal="true"><div class="in"><div class="x">${s.length > 1 ? `<button class="ic" data-a="pop" aria-label="${T('واپس', '뒤로')}">${ic('back')}</button>` : ''}<button class="ic" data-a="shut" aria-label="${T('بند کریں', '닫기')}">${ic('x')}</button></div>${h}</div></div></div>`; };
const open = x => { ui.sheet = [...(ui.sheet || []), x]; draw(); };

/* 화면 */
const hanDone = () => { const a = data.top['h:ear'], b = data.top['h:read']; return Math.min(100, Math.round(((a?.o || 0) + (b?.o || 0)) / 40 * 100)); };
const V = {
  home() {
    const p = plan(), n = data.d[C.day()]?.n || 0, prog = Math.min(100, pct(n, set.goal)), pool = words.filter(w => w.head.length <= 5 && !/ /.test(w.head)), day = pool[Math.floor(Date.now() / C.DAY) * 7 % pool.length] || words[0], dd = dday();
    const tile = (a, t, sym) => `<button class="shortcut" ${a}>${ART.symbol(sym)}<b>${t}</b></button>`;
    return `<div class="hero"><div class="in">${ART.vista()}<button class="plate" data-a="card" data-v="${esc(day.id)}"><small>${T('آج کا لفظ', '오늘의 단어')} ${ic('go')}</small><b class="kb ${day.head.length > 3 ? 'long' : ''}" lang="ko">${esc(day.head)}</b><i>${mix(L(day.mean).split(/[،,]/)[0])}</i></button></div></div>
    <div class="in launch"><button class="big go" data-a="today"><span class="ring ${n > 99 ? 'large' : ''}"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><circle cx="26" cy="26" r="23" pathLength="100" stroke-dasharray="${prog} 100"/></svg>${n}/${set.goal}</span><span>${n >= set.goal ? T('مزید پڑھیں', '더 학습하기') : n ? T('پڑھائی جاری رکھیں', '이어서 학습하기') : T('آج کی پڑھائی شروع کریں', '오늘의 학습 시작')}<small>${T(`نئے الفاظ ${p.fresh.length} · دہرائی ${p.old.length}`, `새 단어 ${p.fresh.length}개 · 복습 ${p.old.length}개`)}${HAS_TK && dd !== null && dd >= 0 ? ` · TOPIK ${ddTxt(dd)}` : ''}</small></span>${ic('arrow')}</button></div>
    ${hanDone() < 30 && seen(words) < 30 ? `<div class="in" style="margin-top:12px"><button class="note row" style="width:100%;text-align:left" data-a="tab" data-v="han">${ART.symbol('hangul').replace('<svg', '<svg style="width:40px;height:40px;flex:none"')}<span class="sp"><b>${T('پہلے ہنگل کے حروف سیکھیں', '먼저 한글 글자를 익히세요')}</b><small style="display:block">${T('حروف، آواز اور لکھنے کی ترتیب', '글자, 소리, 쓰는 순서')}</small></span>${ic('go')}</button></div>` : ''}
    <section class="shortcuts"><div class="in"><h2>${T('فوری مشق', '바로 연습')}</h2><div class="quick">${tile('data-a="hs" data-v="snd"', T('تلفظ', '발음'), 'listen')}${tile('data-a="view" data-k="nums"', T('گنتی', '숫자'), 'nums')}${tile('data-a="kids"', T('بچے اور اسکول', '아이·학교 회화'), 'kids')}${tile('data-a="view" data-k="test"', T('لکھنے کا ٹیسٹ', '집중 테스트'), 'pen')}${tile('data-a="view" data-k="miss"', T('غلطیوں کی کاپی', '오답노트'), 'notebook')}${HAS_TK ? tile('data-a="tab" data-v="topik"', T('TOPIK تیاری', 'TOPIK 대비'), 'topik') : tile('data-a="view" data-k="stat"', T('میری پڑھائی', '학습 기록'), 'search')}</div></div></section>${weekly()}`;
  },
  han() {
    const sg = seg('hs', [['cv', T('حروف', '글자')], ['mix', T('جوڑنا', '조합')], ['snd', T('آواز', '발음')], ['ear', T('مشق', '연습')]]);
    const tile = j => `<button data-a="jamo" data-v="${j.ch}"><b>${j.ch}</b><small class="${set.pr === 'ro' || ru() ? 'ro' : 'u'}">${esc(set.pr === 'ro' ? romJ(j) : ru() ? ROM(j.near) : j.near)}</small></button>`;
    if (ui.hs === 'mix') {
      const m = ui.mk, s = H.join(m.c, m.v, m.j), p = H.pron(s), pickRow = (k, l, lab) => `<h3>${lab}</h3><div class="chips scroll" data-keep="mk${k}">${l.map(x => `<button data-a="mk" data-k="${k}" data-v="${x}" class="${m[k] === x ? 'on' : ''}" style="font:600 18px 'Pretendard Variable',sans-serif;min-width:44px;justify-content:center">${x || '—'}</button>`).join('')}</div>`;
      return `<section><div class="in stack">${sg}<p>${T('کورین حروف ایک خانے میں جڑ کر ایک آواز بناتے ہیں: پہلے حرفِ صحیح، پھر حرفِ علت، اور کبھی نیچے ایک اور حرف (받침)۔', '한글은 한 칸에 모여 한 소리를 만들어요: 먼저 자음, 다음에 모음, 그리고 때로는 아래에 받침.')}</p>
        <div class="blk" data-a="say" data-v="${s}" role="button" tabindex="0">${s}</div><p style="text-align:center">${pron(s)} ${sound(s).replace('class="ic"', 'class="ic" style="display:inline-grid;vertical-align:middle"')}</p>
        <div class="parts"><div><b>${m.c}</b><small>${T('پہلی آواز', '첫소리')}</small></div><div><b>${m.v}</b><small>${T('حرفِ علت', '모음')}</small></div><div><b>${m.j || '—'}</b><small>${T('نیچے (받침)', '받침')}</small></div></div>
        ${pickRow('c', H.CHO, T('پہلا حرف', '첫소리 글자'))}${pickRow('v', H.JUNG, T('حرفِ علت', '모음'))}${pickRow('j', ['', ...'ㄱㄴㄷㄹㅁㅂㅅㅇㅈㅊㅋㅌㅍㅎㄲㅆ'], T('نیچے کا حرف (받침)', '받침'))}
        <p class="note">${T('ㅏ، ㅓ، ㅣ جیسے کھڑے حرفِ علت دائیں طرف لکھے جاتے ہیں (가)۔ ㅗ، ㅜ، ㅡ جیسے لیٹے ہوئے حرفِ علت نیچے لکھے جاتے ہیں (고)۔ جب آواز حرفِ علت سے شروع ہو تو خالی ㅇ لگاتے ہیں (아)۔', 'ㅏ, ㅓ, ㅣ처럼 선 모음은 오른쪽에 써요(가). ㅗ, ㅜ, ㅡ처럼 누운 모음은 아래에 써요(고). 모음으로 시작하는 소리에는 빈 ㅇ을 붙여요(아).')}</p></div></section>`;
    }
    if (ui.hs === 'snd') return `<section><div class="in stack">${sg}<p class="sub">${T('اردو کی آوازوں سے ملا کر سمجھیں، پھر فرق سنیں۔', '우르두어 소리와 견주어 이해한 뒤 차이를 들어 보세요.')}</p><div>${topics.filter(t => t.k === 'p').map(t => row(`data-a="view" data-k="topic" data-v="${t.id}"`, mix(L(t.name)), mix(L(t.sub)), scoreBd('q:' + t.id))).join('')}</div></div></section>`;
    if (ui.hs === 'ear') return `<section><div class="in stack">${sg}<h2>${T('سن کر چنیں', '듣고 고르기')}</h2><p>${T('ملتی جلتی آوازیں سن کر صحیح حرف چنیں: 가/카/까، 어/오، 우/으۔', '비슷한 소리를 듣고 맞는 글자를 골라요: 가/카/까, 어/오, 우/으.')}</p><button class="big" data-a="ear">${T('10 سوال شروع کریں', '10문제 시작')}</button>${acc('h:ear') === null ? '' : `<p class="sub">${T(`اب تک ${data.top['h:ear'].n} سوالوں میں ${acc('h:ear')}% صحیح`, `지금까지 ${data.top['h:ear'].n}문제 가운데 ${acc('h:ear')}% 맞힘`)}</p>`}</div></section>
      <section><div class="in stack"><h2>${T('حرف دیکھ کر پڑھیں', '글자 보고 읽기')}</h2><p>${T('ایک خانہ دیکھ کر اس کی آواز چنیں۔', '글자 한 칸을 보고 소리를 골라요.')}</p><button class="big" data-a="read">${T('10 سوال شروع کریں', '10문제 시작')}</button>${acc('h:read') === null ? '' : `<p class="sub">${T(`اب تک ${data.top['h:read'].n} سوالوں میں ${acc('h:read')}% صحیح`, `지금까지 ${data.top['h:read'].n}문제 가운데 ${acc('h:read')}% 맞힘`)}</p>`}</div></section>
      <section><div class="in stack"><h2>${T('ہنگل لکھنے کی مشق', '한글 쓰기 연습')}</h2><p>${T('ایپ کے کی بورڈ سے لفظ لکھیں۔ حرف اسی ترتیب سے دبائیں جس ترتیب سے بولتے ہیں: ㅎ ㅏ ㄴ → 한۔', '앱 안의 입력판으로 단어를 써요. 말하는 순서대로 누르면 돼요: ㅎ ㅏ ㄴ → 한.')}</p><button class="big alt" data-a="typing">${T('آسان الفاظ لکھیں', '쉬운 단어 써 보기')}</button></div></section>`;
    return `<section><div class="in stack">${sg}<p>${T('ہنگل میں 14 بنیادی حروفِ صحیح اور 10 بنیادی حروفِ علت ہیں۔ حرف دبائیں: آواز، لکھنے کی ترتیب اور مثال نظر آئے گی۔', '한글에는 기본 자음 14개와 기본 모음 10개가 있어요. 글자를 누르면 소리, 쓰는 순서, 예가 나와요.')}</p>
      <h2>${T('بنیادی حروفِ علت', '기본 모음')}</h2><div class="jg">${VOW.slice(0, 10).map(tile).join('')}</div><h2 style="margin-top:14px">${T('بنیادی حروفِ صحیح', '기본 자음')}</h2><div class="jg">${CONS.slice(0, 14).map(tile).join('')}</div>
      <h2 style="margin-top:14px">${T('دوہرے (سخت) حروف', '쌍자음(된소리)')}</h2><div class="jg">${CONS.slice(14).map(tile).join('')}</div><h2 style="margin-top:14px">${T('ملے ہوئے حروفِ علت', '겹모음')}</h2><div class="jg">${VOW.slice(10).map(tile).join('')}</div>
      <p class="sub">${T('نیچے لکھی اردو صرف قریب کی آواز ہے۔ اصل آواز سن کر سیکھیں۔', '아래 우르두 문자는 가까운 소리일 뿐이에요. 실제 소리를 듣고 익히세요.')}</p></div></section>`;
  },
  word() {
    const f = ui.find.trim(), fl = f.toLowerCase();
    const list = f ? words.filter(w => w.head.includes(f) || w.mean.ur.includes(f) || ROM(w.mean.ur).toLowerCase().includes(fl) || w.mean.ko.includes(f) || H.pron(w.head).ro.replace(/-/g, '').includes(fl)) : ui.w === 'weak' ? words.filter(w => level(w.id) === 1 || data.w[w.id]?.x > 1) : ui.w === 'star' ? words.filter(w => data.star[w.id]?.on) : null;
    const got = new Set(WG.flatMap(g => g[2])), groups = [...WG.map(([u, k, ids]) => [T(u, k), ids.map(id => themes.find(t => t.id === id)).filter(Boolean)]), [T('دیگر', '그 밖의 단어'), themes.filter(t => !got.has(t.id))]].filter(g => g[1].length);
    return `<section><div class="in stack"><div class="field">${ic('search')}<input id="find" type="search" placeholder="${T(`${words.length} الفاظ میں تلاش کریں`, `단어 ${words.length}개에서 찾기`)}" value="${esc(ui.find)}"></div>${seg('w', [['theme', T('موضوع', '테마별')], ['weak', T('کمزور الفاظ', '서툰 단어')], ['star', T('ستارے والے', '북마크')]])}
      ${list ? `<div>${list.slice(0, 80).map(w => wRow(w)).join('') || `<p class="sub" style="padding:12px 0">${f ? T('یہ لفظ نہیں ملا۔', '찾는 단어가 없어요.') : ui.w === 'star' ? T('لفظ کے کارڈ میں ستارہ دبائیں تو وہ یہاں جمع ہوں گے۔', '단어 카드에서 별표를 누르면 여기에 모여요.') : T('ابھی کوئی کمزور لفظ نہیں۔', '지금은 서툰 단어가 없어요.')}</p>`}</div>${list.length && !f ? `<button class="big" data-a="studyList">${T('ان الفاظ کی دہرائی کریں', '이 단어들 복습하기')}</button>` : ''}`
      : `<div class="pair"><button data-a="view" data-k="nums">${ART.symbol('clock')}${T('گنتی', '숫자')}${ic('go')}</button><button data-a="view" data-k="test">${ART.symbol('pen')}${T('ٹیسٹ', '집중 테스트')}${ic('go')}</button></div>${groups.map(([g, ts]) => `<h2 class="grp">${g}</h2><div class="grid">${ts.map(wTile).join('')}</div>`).join('')}`}</div></section>`;
  },
  theme() {
    const t = themes.find(x => x.id === ui.id); if (!t) { ui.view = null; return V.word(); }
    const n = [0, 0, 0, 0]; t.items.forEach(w => n[level(w.id)]++); const list = ui.sf === 'all' ? t.items : t.items.filter(w => level(w.id) === +ui.sf);
    return `<section><div class="in stack">${back(tabName())}${subject(t.id, mix(L(t.name)), T(`${seen(t.items)}/${t.items.length} سیکھے`, `${seen(t.items)}/${t.items.length} 배움`))}<div class="row"><button class="big" data-a="studyTheme">${T('یہ الفاظ سیکھیں', '이 테마 학습하기')}</button><button class="big alt" data-a="testTheme">${T('لکھنے کا ٹیسٹ', '집중 테스트')}</button></div>
      <button class="big alt" data-a="say" data-v="${esc(t.items.map(w => w.head).join(', '))}">${ic('say')}${t.set ? T('ترتیب سے سنیں', '순서대로 듣기') : T('سب سنیں', '모두 듣기')}</button>
      <div class="chips scroll">${[['all', T(`سب ${t.items.length}`, `전체 ${t.items.length}`)], ...LV.map((x, i) => [String(i), `${T(...x)} ${n[i]}`])].map(([v, x]) => `<button data-a="ui" data-k="sf" data-v="${v}" class="${ui.sf === v ? 'on' : ''}">${x}</button>`).join('')}</div>
      <div>${list.map(w => wRow(w)).join('') || `<p class="sub">${T('اس حالت کا کوئی لفظ نہیں۔', '이 상태인 단어가 없어요.')}</p>`}</div><p class="sub">${T('لفظ دبائیں تو وضاحت، مثال اور بدلتی شکلیں نظر آئیں گی۔', '단어를 누르면 설명, 예문, 변형 형태가 나와요.')}</p></div></section>`;
  },
  nums() {
    const k = NUM.KINDS.some(x => x[0] === ui.nk) ? ui.nk : 'num', hi = +ui.nh || 100, v = nval(k), num = (id, x, m) => `<input id="${id}" inputmode="${m || 'numeric'}" autocomplete="off" value="${esc(x)}" dir="ltr" style="font:600 21px 'Pretendard Variable',sans-serif;min-height:52px;text-align:center">`;
    const inp = { num: () => num('nv', v), money: () => num('nv', v), age: () => num('nv', v), tel: () => num('nv', v, 'tel'), time: () => `<input id="nv" type="time" value="${esc(v)}" dir="ltr" style="font:600 21px 'Pretendard Variable',sans-serif;min-height:52px">`, date: () => { const [m, d] = v.split('/'); return `<div class="row" dir="ltr">${num('nm', m)}<span>${K('월')}</span>${num('nd', d)}<span>${K('일')}</span></div>`; }, count: () => { const [n, u] = v.split(' '); return `<div class="row" dir="ltr">${num('nc', n)}<select id="nu" dir="ltr" style="font:600 19px 'Pretendard Variable',sans-serif;min-height:52px">${NUM.CNT.map(c => `<option ${c === u ? 'selected' : ''}>${c}</option>`).join('')}</select></div>`; }, floor: () => { const [n, u] = v.split(' '); return `<div class="row" dir="ltr">${num('nc', n)}<select id="nu" dir="ltr" style="font:600 19px 'Pretendard Variable',sans-serif;min-height:52px">${['층', '번', '번 출구', '호선', '호'].map(c => `<option ${c === u ? 'selected' : ''}>${c}</option>`).join('')}</select></div>`; } }[k];
    const line = n => `<tr><td><bdi>${NUM.dot(n)}</bdi></td><td>${K(NUM.sino(n))}<br>${pron(NUM.sino(n))}</td>${n < 100 ? `<td>${K(NUM.native(n))}<br>${pron(NUM.native(n))}</td>` : '<td></td>'}<td style="width:40px">${sound(NUM.sino(n) + (n < 100 ? ', ' + NUM.native(n) : ''))}</td></tr>`, tbl = ns => `<table><tr><th></th><th>${K('일, 이')}</th><th>${K('하나, 둘')}</th><th></th></tr>${ns.map(line).join('')}</table>`, run = (a, b) => [...Array(b - a + 1)].map((_, i) => a + i);
    return `<section><div class="in stack">${back(tabName())}${subject('nums', T('کورین گنتی', '숫자 읽기'))}<div class="chips scroll" data-keep="nk">${NUM.KINDS.map(([v, n]) => `<button data-a="ui" data-k="nk" data-v="${v}" class="${v === k ? 'on' : ''}">${L(n)}</button>`).join('')}</div>
      <p class="sub">${T('کوئی بھی نمبر لکھ کر دیکھیں۔', '아무 숫자나 넣어 보세요.')}</p>${inp()}${k === 'num' ? `<div class="chips" dir="ltr">${[7, 10, 25, 100, 1000, 10000, 150000, 2300000].map(n => `<button data-a="nset" data-v="${n}" style="font-family:'Pretendard Variable'">${NUM.dot(n)}</button>`).join('')}</div>` : ''}<div id="nres">${numRes(k)}</div></div></section>
    <section><div class="in stack"><h2>${L(NUM.KINDS.find(x => x[0] === k)[1])}: ${T('کوئز', '퀴즈')}</h2>${k === 'num' ? `<div class="chips">${[[20, T('20 تک', '20까지')], [100, T('100 تک', '100까지')], [10000, T('10 ہزار تک', '만까지')], [1e6, T('10 لاکھ تک', '100만까지')]].map(([v, n]) => `<button data-a="ui" data-k="nh" data-v="${v}" class="${hi === v ? 'on' : ''}">${n}</button>`).join('')}</div>` : ''}<div class="row"><button class="big" data-a="nquiz" data-v="see">${T('دیکھ کر پڑھیں', '보고 읽기')}</button><button class="big alt" data-a="nquiz" data-v="hear">${T('سن کر پہچانیں', '듣고 맞히기')}</button></div>${acc('n:' + k) === null ? '' : `<p class="sub">${T(`اب تک ${data.top['n:' + k].n} سوالوں میں ${acc('n:' + k)}% صحیح`, `지금까지 ${data.top['n:' + k].n}문제 가운데 ${acc('n:' + k)}% 맞힘`)}</p>`}</div></section>
    <section><div class="in"><h2>${T('دو طرح کی گنتی: کب کون سی؟', '두 가지 수: 언제 무엇을?')}</h2><p>${T('کورین میں گنتی کے دو نظام ہیں۔ 하나، 둘، 셋 (خالص کورین) چیزیں، لوگ، عمر اور گھنٹے گننے کے لیے۔ 일، 이، 삼 (چینی سے آئی) پیسے، تاریخ، منٹ، فون نمبر اور منزل کے لیے۔', '한국어에는 수가 두 가지 있어요. 하나, 둘, 셋(고유어)은 물건, 사람, 나이, 시를 셀 때. 일, 이, 삼(한자어)은 돈, 날짜, 분, 전화번호, 층에 써요.')}</p>${table(NUM.WHEN)}
      ${det('n10', T('1 سے 10 تک', '1부터 10까지'), tbl(run(1, 10)))}${det('n99', T('11 سے 99 تک (دہائیاں)', '11부터 99까지(십 단위)'), tbl([11, 12, 15, 20, 21, 30, 40, 50, 60, 70, 80, 90, 99]))}${det('nbig', T('100 سے آگے: 만 (دس ہزار) کی اکائی', '100부터: 만 단위'), tbl([100, 1000, 10000, 100000, 1000000, 10000000, 100000000]) + `<p class="note">${B(NUM.W.man)}<br>${T('اردو میں لاکھ اور کروڑ کی طرح، کورین میں 만 (10 ہزار) اور 억 (10 کروڑ) ہیں۔ 1 لاکھ = 십만، 10 لاکھ = 백만، 1 کروڑ = 천만۔', '우르두어의 لاکھ·کروڑ처럼 한국어에는 만과 억이 있어요. 1 لاکھ = 십만, 10 لاکھ = 백만, 1 کروڑ = 천만.')}</p>`)}
      ${det('unit', T('گننے کی اکائیاں', '단위'), `<table>${NUM.UNITS.map(([u, s, m]) => `<tr><td>${K(u.replace(/#\d/, ''))}</td><td>${mix(L(m))}</td><td><small>${K(s === 'n' ? '하나, 둘' : '일, 이')}</small></td><td style="width:40px">${sound((s === 'n' ? '두 ' : '이 ') + u.replace(/#\d/, ''))}</td></tr>`).join('')}</table><p class="sub">${B(NUM.W.cnt)}</p>`)}</div></section>
    <section><div class="in"><h2>${T('روزمرہ کے جملے', '생활에서 쓰는 문장')}</h2>${NUM.EX.filter(e => e[0] === k || (k === 'num' && e[0] === 'num')).map(e => sayRow(e[1], e[2])).join('') || NUM.EX.slice(0, 3).map(e => sayRow(e[1], e[2])).join('')}</div></section>`;
  },
  test() {
    const tr2 = ui.tr || 'all', n = +(ui.tn || 20), pool = testPool(tr2), last = data.ts.slice(-5).reverse();
    return `<section><div class="in stack">${back(tabName())}${subject('test', T('لکھنے کا ٹیسٹ', '단어 집중 테스트'))}<p>${T('صرف اردو مطلب نظر آئے گا۔ کورین لفظ خود لکھیں۔ فاصلہ (space) اور نشانات کی غلطی نہیں گنی جاتی۔', '우르두어 뜻만 보여요. 한국어 단어를 직접 써요. 띄어쓰기와 문장부호는 틀려도 괜찮아요.')}</p>
      <h3>${T('کون سے الفاظ', '어떤 단어로')}</h3><div class="chips">${[['all', T('سب الفاظ', '모든 단어')], ['seen', T('سیکھے ہوئے', '배운 단어')], ['x', T('ٹیسٹ میں غلط', '테스트에서 틀린 단어')]].map(([v, t]) => `<button data-a="ui" data-k="tr" data-v="${v}" class="${tr2 === v ? 'on' : ''}">${t} <bdi>${testPool(v).length}</bdi></button>`).join('')}</div>
      <h3>${T('کتنے', '몇 개')}</h3><div class="chips">${[10, 20, 50, 100].map(v => `<button data-a="ui" data-k="tn" data-v="${v}" class="${n === v ? 'on' : ''}"><bdi>${v}</bdi></button>`).join('')}</div>
      <button class="big" data-a="testGo" ${pool.length ? '' : 'disabled'}>${pool.length ? T(`بے ترتیب ${Math.min(n, pool.length)} الفاظ شروع کریں`, `무작위 ${Math.min(n, pool.length)}개 시작`) : tr2 === 'x' ? T('کوئی غلط لفظ نہیں', '틀린 단어가 없어요') : T('ابھی کوئی لفظ نہیں سیکھا', '아직 배운 단어가 없어요')}</button></div></section>
    <section><div class="in stack"><h2>${T('نتیجے کی چار قسمیں', '결과를 나누는 법')}</h2>${[['o', T('فوراً یاد آیا اور صحیح لکھا', '바로 떠올려 썼어요')], ['s', T('لفظ آتا ہے، ہجے غلط ہوئے', '단어는 알지만 철자를 틀렸어요')], ['r', T('لکھ نہ سکے، مگر چار میں سے چن لیا', '못 썼지만 보기에서 골랐어요')], ['n', T('چار میں سے بھی نہ پہچانا', '보기에서도 못 골랐어요')]].map(([c, t]) => `<div class="row">${tBd(c)}<span>${t}</span></div>`).join('')}<p class="sub">${T('غلط الفاظ روز کی دہرائی میں زیادہ آئیں گے۔ جو لفظ ابھی سیکھا نہیں اور غلط ہوا، وہ "نیا" ہی رہے گا۔', '틀린 단어는 평소 복습에도 더 자주 나와요. 아직 안 배운 단어를 못 맞히면 새 단어로 그대로 남아요.')}</p></div></section>
    ${last.length ? `<section><div class="in"><h2>${T('پچھلے ٹیسٹ', '지난 테스트')}</h2>${last.map(tsRow).join('')}</div></section>` : ''}`;
  },
  gram() {
    const sg = seg('g', [['lessons', T('سبق', '수업')], ['conf', T('ملتے جلتے الفاظ', '헷갈리는 말')], ['verbs', T('فعل کا جدول', '활용표')]]);
    if (ui.g === 'verbs') {
      const f = ui.vfind || '', k = ui.vf || 'all', list = verbs.filter(v => (k === 'v' ? v.pos === 'v' : k === 'a' ? v.pos === 'a' : k === 'irr' ? v.irr || /르다$/.test(v.head) : true) && (v.head + v.mean.ur + v.mean.ko).includes(f));
      return `<section><div class="in stack">${sg}<p class="sub">${T('ہر فعل اور صفت کی 해요 شکل، ماضی، مستقبل، نہیں، رسمی اور بے تکلف شکل۔', '동사와 형용사마다 해요체, 과거, 미래, 부정, 합니다체, 반말을 보여 줘요.')}</p><input id="vfind" type="search" placeholder="${T(`${verbs.length} میں تلاش`, `${verbs.length}개에서 찾기`)}" value="${esc(f)}"><div class="chips scroll">${[['all', T('سب', '전체')], ['v', T('فعل', '동사')], ['a', T('صفت', '형용사')], ['irr', T('بے قاعدہ', '불규칙')]].map(([v, n]) => `<button data-a="ui" data-k="vf" data-v="${v}" class="${k === v ? 'on' : ''}">${n}</button>`).join('')}</div>
        <div>${list.map(v => { const fm = H.forms(v.head, v.pos, v.irr); return row(`data-a="vf" data-v="${esc(v.id)}"`, `${K(v.head)} <span style="font-weight:400">${mix(L(v.mean))}</span>`, K(`${fm.yo} · ${fm.past} · ${fm.fut}`)); }).join('')}</div></div></section>`;
    }
    if (ui.g === 'conf') return `<section><div class="in stack">${sg}<button class="big" data-a="confmix">${T('ملے جلے 10 سوال', '섞어서 10문제 풀기')}</button><div>${confs.map(t => row(`data-a="view" data-k="conf" data-v="${t.id}"`, K(t.name.ur), mix(L(t.sub)), scoreBd('c:' + t.id))).join('')}</div></div></section>`;
    return `<section><div class="in stack">${sg}<button class="big" data-a="gram8">${T('ملا کر 8 سوال', '섞어서 8문제 풀기')}</button><div>${topics.filter(t => t.k === 'g').map((t, i) => row(`data-a="view" data-k="topic" data-v="${t.id}"`, `<bdi>${i + 1}.</bdi> ${mix(L(t.name))}`, mix(L(t.sub)), scoreBd('q:' + t.id))).join('')}</div><p class="sub">${T('غلط سوال الفاظ کی طرح وقفے سے "آج کی پڑھائی" میں دوبارہ آئیں گے۔ آواز کے سبق ہنگل ٹیب میں ہیں۔', '틀린 문제는 단어처럼 간격을 두고 오늘의 학습에 다시 나와요. 발음 수업은 한글 탭에 있어요.')}</p></div></section>`;
  },
  topic() { return gramPage(topics.find(x => x.id === ui.id), 'topic'); },
  conf() { return gramPage(confs.find(x => x.id === ui.id), 'conf'); },
  talk() {
    const g = TG[ui.tg] ? ui.tg : 'all', list = g === 'all' ? talks : talks.filter(s => TG[g].includes(s.id));
    const tile = s => { const it = s.pats.flatMap(p => p.items); return `<button class="th" data-a="view" data-k="sit" data-v="${s.id}">${ART.scene(s.id)}<b>${mix(L(s.name))}</b><span class="ft"><span class="bar"><i style="width:${pct(seen(it), it.length)}%"></i></span><small>${seen(it)}/${it.length}</small></span></button>`; };
    return `<section><div class="in stack"><p class="sub">${T('ایک سانچہ یاد کریں اور صرف لفظ بدلتے جائیں۔ پہلے جملہ جوڑیں، پھر سن کر دہرائیں۔', '틀 하나를 외우고 단어만 갈아 끼우세요. 먼저 문장을 조립하고, 듣고 따라 해요.')}</p>${seg('tg', [['all', T('سب', '전체')], ['life', T('روزمرہ', '생활')], ['kids', T('بچے اور اسکول', '아이·학교')], ['more', T('خریداری', '장보기·연구실')]]).replace('class="on"', 'class="on"')}<div class="grid">${list.map(tile).join('')}</div></div></section>`;
  },
  sit() {
    const s = talks.find(x => x.id === ui.id); if (!s) { ui.view = null; return V.talk(); }
    return `<section><div class="in">${back(T('گفتگو', '회화'))}${subject(s.id, mix(L(s.name)), mix(L(s.sub)))}</div></section>${s.pats.map((p, i) => `<section><div class="in"><h2 class="kb" lang="ko">${esc(p.t)}</h2><h3>${B(p.mean)}</h3><p class="sub">${B(p.tip)}</p>${p.items.map(x => sayRow(x.s, x.ur)).join('')}<button class="big" style="margin-top:10px" data-a="pat" data-v="${i}">${T('اس سانچے کی مشق', '이 패턴 반복 연습')}</button></div></section>`).join('')}
    <section><div class="in"><h2>${T('اصل بات چیت', '실제 대화로 보기')}</h2>${s.dia.map(d => `<div class="${d.me ? 'me' : ''}">${sayRow(d.s, d.ur, d.me ? T('میں', '나') : L(d.who))}</div>`).join('')}<button class="big alt" style="margin-top:10px" data-a="say" data-v="${esc(s.dia.map(d => d.s).join(' '))}">${ic('say')}${T('پوری بات چیت سنیں', '대화 전체 듣기')}</button><p class="sub" style="margin-top:8px">${T('جو لفظ سمجھ نہ آئے اسے دبائیں۔', '모르는 단어를 누르면 뜻이 나와요.')}</p></div></section>`;
  },
  stat() {
    const ds = Object.keys(data.d).sort().slice(-14).map(k => data.d[k]), sum = f => ds.reduce((a, d) => a + (d[f] || 0), 0), n = [0, 0, 0, 0]; words.forEach(w => n[level(w.id)]++);
    const tot = total(), r = data.rep, c = data.chk, names = a => [...new Set(a.map(id => find(id)).filter(Boolean).map(w => w.head || w.s || w.q))].slice(0, 8).map(K).join(', '), loc = localRep(), rp = r && (r[set.ui]?.summary ? r[set.ui] : r.ur);
    const Ts = ['o', 's', 'r', 'n'].map(c => [c, tested(c)]), tn0 = Ts.reduce((a, x) => a + x[1].length, 0), tc = Ts.some(x => x[0] === ui.tc && x[1].length) ? ui.tc : (Ts.slice(1).find(x => x[1].length) || Ts[0])[0], tl = [...tested(tc)].sort((a, b) => missN(b.id) - missN(a.id) || data.test[b.id].t - data.test[a.id].t);
    const weak = Object.keys(data.top).filter(k => data.top[k].n >= 3 && acc(k) < 80 && topName(k)).sort((a, b) => acc(a) - acc(b)).slice(0, 5), hard = words.filter(w => data.w[w.id]?.x).sort((a, b) => data.w[b.id].x - data.w[a.id].x).slice(0, 6);
    const wk = x => `<div class="note"><h3>${mix(x.what)}</h3><p>${mix(x.why)}</p><p><b>${mix(x.how)}</b></p></div>`;
    return `<section><div class="in stack">${back(tabName())}<h1>${T('تجزیہ', '분석')}</h1><h2>${T('کمزوریوں کا جائزہ', '오답·취약점 분석')}</h2>${loc.length ? loc.slice(0, 4).map(x => wk({ what: T(...x.what), why: T(...x.why), how: T(...x.how) })).join('') : `<p>${T('ابھی غلطیوں کا ریکارڈ کم ہے۔ کچھ سوال حل کریں اور لکھنے کا ٹیسٹ دیں، پھر یہاں آپ کی کمزوریاں نظر آئیں گی۔', '아직 오답 기록이 적어요. 문제를 풀고 집중 테스트를 해 보면 여기에 약점이 나와요.')}</p>`}<p class="sub">${T('یہ جائزہ آپ کے ریکارڈ سے فوراً بنتا ہے اور لاگ اِن کے بغیر بھی چلتا ہے۔', '이 분석은 기록만으로 바로 만들어지며 로그인 없이도 돼요.')}</p></div></section>
    <section><div class="in stack"><h2>${T('AI کا تفصیلی تجزیہ', 'AI 상세 분석')}</h2>${rp ? `<p class="sub">${dateS(r.t)}${set.chk ? T(`۔ ہر ${set.chk} دن بعد خود نیا بنے گا۔`, `. ${set.chk}일마다 자동으로 새로 만들어요.`) : ''}</p><p style="font-size:15.5px">${mix(rp.summary)}</p>${rp.good.length ? `<h3>${T('اچھی باتیں', '잘하고 있는 점')}</h3>${rp.good.map(x => `<p>${mix(x)}</p>`).join('')}` : ''}${rp.weak.map(wk).join('')}<h3>${T('اگلے 3 دن کا منصوبہ', '다음 3일 계획')}</h3><ol>${rp.plan.map(x => `<li>${mix(x)}</li>`).join('')}</ol>${!ur() && r.ur?.summary ? det('repur', '우르두어 원문 보기', `<p class="ub">${mixU(r.ur.summary)}</p>${r.ur.weak.map(x => `<p class="ub">${mixU(x.what + ': ' + x.why + ' ' + x.how)}</p>`).join('')}${r.ur.plan.map(x => `<p class="ub">${mixU(x)}</p>`).join('')}`) : ''}` : `<p>${T('AI آپ کے غلط جواب پڑھ کر بتاتا ہے کہ غلطی کیوں ہوتی ہے اور آگے کیا کرنا ہے۔ ایک بار چلانے کے بعد یہ ہر جائزے پر خود نیا بنتا ہے۔', 'AI가 틀린 답을 읽고 왜 틀리는지, 다음에 무엇을 할지 알려 줘요. 한 번 쓰면 그 뒤로는 점검 때마다 새로 분석해요.')}</p>`}
      ${ui.err ? `<p class="fb">${mix(ui.err)}</p>` : ''}${cloud.sample ? `<button class="big ${rp ? 'alt' : ''}" data-a="analyze" ${ui.report || tot < 10 ? 'disabled' : ''}>${ui.report ? `<i class="spin"></i>${T('جواب پڑھے جا رہے ہیں', '답안을 읽고 있어요')}` : tot < 10 ? T(`${10 - tot} سوال اور حل کریں`, `${10 - tot}문제 더 풀면 분석할 수 있어요`) : rp ? T('ابھی دوبارہ تجزیہ کریں', '지금 기록으로 다시 분석') : T('AI سے تجزیہ کروائیں', 'AI로 내 오답 분석하기')}</button>` : `<p class="note">${window.LE ? T('AI کا تجزیہ چلانے کے لیے سیٹنگ میں اپنا AI اکاؤنٹ جوڑیں۔ اوپر والا جائزہ ہمیشہ دستیاب ہے۔', 'AI 분석을 쓰려면 설정에서 AI 계정을 연결해 주세요. 위의 분석은 언제나 볼 수 있어요.') : T('AI کا تجزیہ صرف Claude میں لاگ اِن ہو کر کھولنے پر چلتا ہے۔ اوپر والا جائزہ ہمیشہ دستیاب ہے۔', 'AI 분석은 Claude에 로그인해서 열었을 때만 돼요. 위의 분석은 언제나 볼 수 있어요.')}</p>`}</div></section>
    <section><div class="in stack"><h2>${T('دہرائی کے وقفوں کی جانچ', '복습 간격 점검')}</h2>${c ? `<p class="sub">${dateS(c.t)}${set.chk ? T('، اگلی جانچ: ', ', 다음은 ') + when(c.t + set.chk * C.DAY) : ''}</p>${c.nu ? `<div class="fb"><b>${T(`${c.nu} چیزیں اب زیادہ بار پوچھی جائیں گی`, `${c.nu}개를 더 자주 물어볼게요`)}</b><p>${names(c.up)}</p></div>` : ''}${c.nd ? `<div class="fb ok"><b>${T(`${c.nd} کا وقفہ بڑھا دیا گیا`, `${c.nd}개는 간격을 늘렸어요`)}</b><p>${names(c.down)}</p></div>` : ''}${c.nu || c.nd ? '' : `<p>${T('پچھلی جانچ کے بعد کوئی بڑی تبدیلی نہیں۔', '지난 점검 뒤로 간격을 바꿀 만큼 달라진 것이 없어요.')}</p>`}${c.gap?.length ? `<div class="note"><b>${T('"آتا ہے" کہا تھا مگر اکثر غلط', '안다고 했지만 자주 틀려요')}</b><p>${names(c.gap)}</p></div>` : ''}${c.under?.length ? `<div class="note"><b>${T('"نہیں آتا" کہا تھا مگر اکثر صحیح', '모른다고 했지만 잘 맞혀요')}</b><p>${names(c.under)}</p></div>` : ''}` : `<p>${T(`آپ کے صحیح اور غلط جوابوں سے وقفے دوبارہ طے ہوتے ہیں۔ 20 سوالوں کے بعد پہلی جانچ، پھر ہر ${set.chk || 3} دن بعد۔`, `맞힌 기록을 보고 복습 간격을 다시 정해요. 20문제를 풀면 첫 점검을 하고, 그 뒤로 ${set.chk || 3}일마다 새로 봐요.`)}</p>`}
      <button class="big alt" data-a="check" ${tot < 5 ? 'disabled' : ''}>${tot < 5 ? T('5 سوال حل کرنے کے بعد', '5문제를 풀면 점검할 수 있어요') : T('ابھی جانچ کریں', '지금 점검하기')}</button></div></section>
    <section><div class="in stack"><h2>${T('لکھنے کا ٹیسٹ', '단어 집중 테스트')}</h2>${tn0 ? `<p>${T(`${tn0} الفاظ کا آخری نتیجہ:`, `테스트한 단어 ${tn0}개의 마지막 결과예요.`)}</p><div class="bar" style="height:16px;border-radius:8px">${Ts.map(([c, a]) => `<i style="width:${a.length / tn0 * 100}%;background:var(--${{ o: 'ok', s: 'am', r: 'bl', n: 'no' }[c]})"></i>`).join('')}</div>
      <div class="chips">${Ts.map(([c, a]) => `<button data-a="ui" data-k="tc" data-v="${c}" class="${tc === c ? 'on' : ''}" ${a.length ? '' : 'disabled'}>${T(...TC[c][0])} <bdi>${a.length}</bdi></button>`).join('')}</div>
      <p class="sub">${{ o: T('یہ الفاظ فوراً یاد آئے۔', '바로 떠올려 쓴 단어예요.'), s: T('مطلب اور لفظ جڑ چکے ہیں۔ ہاتھ سے لکھنے کی مشق کریں۔', '뜻과 단어는 이어져 있어요. 손으로 써 보는 연습이 맞아요.'), r: T('دیکھ کر پہچانتے ہیں مگر خود یاد نہیں آتا۔ مطلب دیکھ کر اونچی آواز میں بولیں۔', '보면 알지만 스스로 떠올리지 못해요. 뜻을 보고 소리 내어 말하는 연습이 맞아요.'), n: T('انہیں شروع سے دوبارہ سیکھنا بہتر ہے۔', '처음부터 다시 배우는 편이 빨라요.') }[tc]}</p>
      <div>${tl.slice(0, 8).map(w => { const x = data.test[w.id]; return wRow(w, tc !== 'o' && x.a ? `<small>${T('میرا جواب: ', '내가 쓴 답 ')}${K(x.a)}</small>` : ''); }).join('')}</div>${tl.length > 8 ? `<p class="sub">${T(`مزید ${tl.length - 8} الفاظ ہیں۔`, `이 밖에 ${tl.length - 8}개가 더 있어요.`)}</p>` : ''}${tc === 'o' ? '' : `<button class="big alt" data-a="testCat" data-v="${tc}">${T('ان الفاظ کا دوبارہ ٹیسٹ', '이 단어들 다시 테스트')}</button>`}` : `<p>${T('مطلب دیکھ کر لکھنے سے پتا چلتا ہے کہ صرف ہجے نہیں آتے یا لفظ ہی یاد نہیں۔', '뜻만 보고 써 보면 철자만 모르는지, 아예 기억이 안 나는지 나눠서 보여 줘요.')}</p>`}
      <button class="big" data-a="view" data-k="test">${T('ٹیسٹ دیں', '테스트 하러 가기')}</button></div></section>
    <section><div class="in"><h2>${T(`${words.length} الفاظ کی حالت`, `단어 ${words.length}개의 상태`)}</h2><div class="bar" style="height:16px;border-radius:8px">${[3, 2, 1].map(i => `<i style="width:${n[i] / words.length * 100}%;background:var(--${['', 'no', 'am', 'ok'][i]})"></i>`).join('')}</div><div class="chips" style="margin-top:10px">${[3, 2, 1, 0].map(i => `<span class="bd b${i}">${T(...LV[i])} <bdi>${n[i]}</bdi></span>`).join('')}</div></div></section>
    <section><div class="in"><h2>${T('ہر حصے میں صحیح جواب', '영역별 정답률')}</h2>${Object.entries(SK).filter(([k]) => k !== 'k' || HAS_TK).map(([k, x]) => { const a = sum(k + 'n'), o = sum(k + 'o'); return `<div class="st"><span><h3>${T(...x)}</h3><span class="bar"><i style="width:${pct(o, a)}%"></i></span></span><b><bdi>${a ? pct(o, a) + '%' : '—'}</bdi></b></div>`; }).join('')}<p class="sub">${T('پچھلے 14 دنوں کے حساب سے', '학습한 최근 14일 기준')}</p>${weak.length ? `<h2 style="margin-top:16px">${T('کمزور سبق', '약한 수업')}</h2>${weak.map(k => row(k[0] === 'n' ? `data-a="numk" data-v="${k.slice(2)}"` : k[0] === 'h' ? `data-a="tab" data-v="han"` : `data-a="view" data-k="${k[0] === 'q' ? 'topic' : 'conf'}" data-v="${k.slice(2)}"`, mix(topName(k)), T(`${data.top[k].n} میں سے ${data.top[k].o} صحیح`, `${data.top[k].n}문제 중 ${data.top[k].o}문제 맞힘`), scoreBd(k))).join('')}` : ''}
      ${hard.length ? `<h2 style="margin-top:16px">${T('اکثر غلط ہونے والے الفاظ', '자주 틀리는 단어')}</h2>${hard.map(w => wRow(w)).join('')}<button class="big alt" style="margin-top:12px" data-a="hard">${T('صرف غلط والے دوبارہ', '틀린 것만 다시 풀기')}</button>` : ''}</div></section>`;
  },
  topik() {
    const dd = dday(), pool = tkPool(), last = data.ks.slice(-3).reverse(), tv = themes.filter(t => FOCUS.tk.test(t.id));
    const typeRow = t => { const l = pool.filter(it => it.type === t), done = l.filter(it => data.w[it.qs[0].id]).length; return l.length ? row(`data-a="tkType" data-v="${t}"`, T(...TK[t][1]), K(TK[t][0]), scoreBd('k:' + t), pct(done, l.length)) : ''; };
    const sec = (c, t, ko) => `<section><div class="in"><h2>${t} <small>${K(ko)}</small></h2><button class="big" style="margin:2px 0 6px" data-a="tkMix" data-v="${c}">${T('ملے جلے 10 سوال', '섞어서 10문제')}</button>${TKO.filter(t => t[0] === c.toLowerCase()).map(typeRow).join('')}</div></section>`;
    if (!topik.length) return `<section><div class="in"><p>${T('TOPIK کے سوال ابھی موجود نہیں۔', 'TOPIK 문제가 아직 없어요.')}</p></div></section>`;
    return `<section><div class="in stack"><div class="tkh">${ART.symbol('topik')}<div><h1>TOPIK I</h1><small>${T('1 اور 2 درجے کی تیاری: سننا اور پڑھنا', '1급·2급 대비: 듣기와 읽기')}</small></div></div>
      ${dd !== null ? `<div class="dday"><b>${ddTxt(dd)}</b><span class="sp">${T('امتحان: ', '시험일 ')}${dateS(+new Date(set.tkd + 'T00:00'))}</span><button class="lk" data-a="view" data-k="tkset">${T('بدلیں', '바꾸기')}</button></div>` : `<button class="big alt" data-a="view" data-k="tkset">${T('امتحان کی تاریخ اور ہدف مقرر کریں', '시험 날짜와 목표 정하기')}</button>`}
      <div class="seg" role="group">${[[1, T('ہدف: 1 درجہ', '목표 1급')], [2, T('ہدف: 2 درجہ', '목표 2급')]].map(([v, n]) => `<button data-a="set" data-k="tkl" data-v="${v}" class="${set.tkl === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="sub">${set.tkl === 1 ? T('صرف 1 درجے کے سوال آئیں گے۔', '1급 수준 문제만 나와요.') : T('1 اور 2 درجے کے سوال ملا کر آئیں گے۔', '1급과 2급 수준 문제가 함께 나와요.')}</p></div></section>
    ${sec('L', T('سننا', '듣기'), '듣기')}${sec('R', T('پڑھنا', '읽기'), '읽기')}
    <section><div class="in stack"><h2>${T('فرضی امتحان', '모의고사')}</h2><p class="sub">${T('وقت کے ساتھ اور وضاحت کے بغیر حل کریں۔ آخر میں نمبر اور اندازاً درجہ ملتا ہے۔', '시간을 재고 해설 없이 풀어요. 끝나면 점수와 예상 등급이 나와요.')}</p><button class="big" data-a="tkMock" data-v="mini">${T('چھوٹا: 20 سوال، 25 منٹ', '미니: 20문제 25분')}</button><button class="big alt" data-a="tkMock" data-v="full">${T('پورا: 70 سوال، 100 منٹ', '실전: 70문제 100분')}</button>${last.length ? `<div>${last.map(ksRow).join('')}</div>` : ''}</div></section>
    ${tv.length ? `<section><div class="in stack"><h2>${T('امتحان کے الفاظ', '시험 어휘')}</h2><div class="grid">${tv.map(wTile).join('')}</div><button class="big alt" data-a="tkWords">${T('TOPIK الفاظ کا لکھنے کا ٹیسٹ', 'TOPIK 어휘 집중 테스트')}</button></div></section>` : ''}
    <section><div class="in stack"><h2>${T('امتحان کے بارے میں', '시험 안내')}</h2>${table([[{ ur: '', ko: '' }, { ur: 'سوال', ko: '문항' }, { ur: 'وقت', ko: '시간' }], [{ ur: 'سننا 듣기', ko: '듣기' }, { ur: '30', ko: '30' }, { ur: '40 منٹ', ko: '40분' }], [{ ur: 'پڑھنا 읽기', ko: '읽기' }, { ur: '40', ko: '40' }, { ur: '60 منٹ', ko: '60분' }]])}<p>${T('کل 200 نمبر۔ 80 یا زیادہ پر 1 درجہ، 140 یا زیادہ پر 2 درجہ ملتا ہے۔ لکھنے کا حصہ نہیں ہوتا۔', '200점 만점이에요. 80점 이상이면 1급, 140점 이상이면 2급이에요. 쓰기 영역은 없어요.')}</p>
      <p class="note">${T('یہاں کے سوال اصل امتحان کی طرز پر نئے بنائے گئے مشقی سوال ہیں۔ تصویر والے سوال شامل نہیں۔ اصل پرانے پرچے TOPIK کی سرکاری ویب سائٹ پر دیکھے جا سکتے ہیں۔', '이 문제들은 실제 시험 유형에 맞춰 새로 만든 연습 문제예요. 그림 문제는 없어요. 실제 기출문제는 TOPIK 공식 누리집에서 볼 수 있어요.')}</p><a class="big alt" href="https://www.topik.go.kr" target="_blank" rel="noopener">${T('TOPIK کی سرکاری ویب سائٹ', 'TOPIK 공식 누리집 열기')}</a></div></section>`;
  },
  tkset() {
    const dd = dday();
    return `<section><div class="in stack">${back('TOPIK')}<h1>${T('امتحان کی تیاری', '시험 집중 대비')}</h1><h3>${T('امتحان کی تاریخ', '시험 날짜')}</h3><input id="tkd" type="date" dir="ltr" value="${esc(set.tkd || '')}">${dd !== null ? `<div class="dday"><b>${ddTxt(dd)}</b><span class="sp">${dateS(+new Date(set.tkd + 'T00:00'))}</span><button class="lk" data-a="set" data-k="tkd" data-v="">${T('مٹائیں', '지우기')}</button></div>` : `<p class="sub">${T('تاریخ ڈالیں تو ہوم پر باقی دن نظر آئیں گے۔', '날짜를 넣으면 홈에 남은 날이 나와요.')}</p>`}
      <h3>${T('ہدف', '목표 등급')}</h3><div class="chips">${[[1, T('1 درجہ (80 نمبر)', '1급 (80점 이상)')], [2, T('2 درجہ (140 نمبر)', '2급 (140점 이상)')]].map(([v, n]) => `<button data-a="set" data-k="tkl" data-v="${v}" class="${set.tkl === v ? 'on' : ''}">${n}</button>`).join('')}</div>
      <h3>${T('امتحان پر توجہ', '시험 집중 모드')}</h3><div class="chips">${[['tk', T('چالو', '켜기')], ['gen', T('بند', '끄기')]].map(([v, n]) => `<button data-a="set" data-k="focus" data-v="${v}" class="${(set.focus === 'tk') === (v === 'tk') ? 'on' : ''}">${n}</button>`).join('')}</div>
      <p class="sub">${T('چالو ہو تو "آج کی پڑھائی" میں TOPIK کے الفاظ پہلے آتے ہیں اور روز TOPIK کے 3 سوال شامل ہوتے ہیں۔', '켜면 오늘의 학습에 TOPIK 어휘가 먼저 나오고, 매일 TOPIK 문제 3개가 함께 나와요.')}</p></div></section>`;
  },
  miss() {
    const rows = errRows(), n = Math.min(10, new Set(rows.filter(r => r.retry).map(r => r.e.id)).size);
    const entry = ({ e, i, prompt, retry }) => `<article class="miss-entry"><div class="row"><small>${T(...(AREA[e.k] || AREA.v).slice(0, 2))} · ${dateS(e.t)}</small>${retry ? `<button data-a="redo" data-v="${i}">${T('دوبارہ', '다시 풀기')} ${ic('go')}</button>` : ''}</div><h3>${prompt}</h3>${e.a && e.a !== e.c ? `<p><small>${T('میرا جواب', '내 답')}</small><span class="miss-answer">${K(e.a)}</span></p>` : ''}${e.c ? `<p><small>${T('صحیح', '정답')}</small><span class="correct-answer">${K(e.c)}</span></p>` : ''}${TAGS[e.tag] || /^[jvc]+$/.test(e.tag) ? `<small>${[...(TAGS[e.tag] ? [e.tag] : e.tag)].map(tagName).join(' · ')}</small>` : ''}</article>`;
    return `<section><div class="in stack">${back(tabName())}${subject('miss', T('غلطیوں کی کاپی', '오답노트'), T('حالیہ غلط جواب اور صحیح جواب', '최근에 틀린 답과 정답'))}${n ? `<button class="big" data-a="redo">${T(`حالیہ ${n} غلطیاں دوبارہ حل کریں`, `최근 오답 ${n}문제 다시 풀기`)}</button>` : ''}${rows.length ? rows.slice(0, 40).map(entry).join('') : `<div class="quiet">${ART.langsy('great')}<b>${T('ابھی کوئی غلطی نہیں', '아직 틀린 문제가 없어요')}</b></div>`}</div></section>`;
  },
  set() {
    const opt = (k, l, v = set[k]) => `<div class="chips">${l.map(([x, n]) => `<button data-a="set" data-k="${k}" data-v="${x}" class="${String(v) === String(x) ? 'on' : ''}">${n}</button>`).join('')}</div>`, gk = Object.keys(C.PLAN).find(k => String(C.PLAN[k]) === String(set.gaps)) || 'own', vs = voices(), pick = set.voice || 'auto';
    return `<section><div class="in stack"><div class="settings-title"><button class="ic" data-a="close" aria-label="${T('واپس', '뒤로')}">${ic('back')}</button><h1>${T('سیٹنگ', '설정')}</h1></div><h2>${T('زبان', '화면 언어')} <small>Language</small></h2>${opt('ui', [['ur', 'اردو'], ['ru', 'Roman Urdu (aap ka naam)'], ['ko', '한국어 (검토용)']])}${ur() ? `<p class="sub">${T('رومن اردو میں مینو اور وضاحت انگریزی حروف میں نظر آتی ہے۔', '')}</p>` : ''}${ru() ? '' : `<h2>${T('اردو فونٹ', '우르두 글꼴')}</h2>${opt('font', [['sans', T('سادہ', '깔끔한 고딕')], ['naskh', T('نسخ', '나스흐')], ['nasta', T('نستعلیق', '나스탈리크')]])}<p class="ub" style="color:var(--ink)">آپ کا نام کیا ہے؟ میں کورین سیکھ رہا ہوں۔</p>`}${ur() ? '' : '<p class="sub">한국어 화면은 내용을 검토하기 위한 것이에요. 설명 아래에 우르두어 원문이 함께 나와요.</p>'}
      <h2>${T('تلفظ کیسے لکھا جائے', '발음 표기')}</h2>${opt('pr', [['ro', T('رومن (انگریزی حروف)', '로마자')], ['ur', T('اردو حروف میں', '우르두 문자')]])}<p class="sub">${K('한국말')} → ${pron('한국말')} ${T('(لکھائی نہیں، اصل آواز کے مطابق)', '(철자가 아니라 실제 소리대로)')}</p></div></section>
    <section><div class="in stack"><h2>${T('رنگ', '색 테마')}</h2><div class="sw">${HUES.map(([k, u, n, h, c]) => `<button data-a="set" data-k="hue" data-v="${k}" class="${set.hue === k ? 'on' : ''}" aria-pressed="${set.hue === k}"><i style="--h:${h};--c:${c}"></i>${T(u, n)}</button>`).join('')}</div>${opt('dark', [['auto', T('فون کے مطابق', '기기 설정 따라')], ['light', T('روشن', '밝게')], ['dark', T('تاریک', '어둡게')]])}</div></section>
    <section><div class="in stack"><h2>${T('دہرائی کا وقفہ', '복습 간격')}</h2><p class="sub">${T('ہر صحیح جواب پر اگلا وقفہ لمبا ہوتا ہے۔ پہلے صحیح جواب کے 10 منٹ بعد، غلط ہو تو 5 منٹ بعد دوبارہ پوچھا جاتا ہے۔', '맞힐 때마다 다음 단계로 넘어가요. 첫 정답 뒤에는 10분, 틀리면 5분 뒤에 다시 물어봐요.')}</p>${opt('gaps', [['tight', T('جلدی جلدی', '촘촘하게')], ['std', T('عام', '표준')], ['loose', T('آہستہ', '느슨하게')], ...(gk === 'own' ? [['own', T('اپنی مرضی', '직접 설정')]] : [])], gk)}
      <div class="row" dir="ltr">${set.gaps.map((g, i) => `<label style="flex:1;text-align:center"><small>${i + 2}</small><input id="gap${i}" type="number" inputmode="numeric" min="1" max="365" value="${g}" style="padding:0;text-align:center"></label>`).join('')}</div><p class="sub">${T('اوپر: دوسری سے چھٹی بار کے وقفے (دنوں میں)۔ "نہیں آتا" والے لفظ آدھے وقفے پر، "آتا ہے" والے دگنے وقفے پر آتے ہیں۔', '위: 두 번째부터 여섯 번째까지의 간격(일). "모르겠어요"로 표시한 단어는 절반 간격, "알아요"는 두 배 간격으로 나와요.')}</p>
      <h3>${T('خودکار جائزہ اور AI تجزیہ', '자동 점검과 AI 분석 주기')}</h3>${opt('chk', [[3, T('ہر 3 دن', '3일마다')], [5, T('ہر 5 دن', '5일마다')], [7, T('ہر 7 دن', '7일마다')], [0, T('بند', '끄기')]])}</div></section>
    <section><div class="in stack"><h2>${T('کورین آواز', '한국어 목소리')}</h2><div>${[['auto', T('خودکار (پہلے خاتون کی آواز)', '자동 (여자 목소리 먼저)'), T('اس فون میں موجود آوازوں میں سے', '이 기기에 있는 음성에서 골라요')], ...vs.map(v => ['s:' + v.name, v.name, LADY.test(v.name) ? T('خاتون کی آواز', '여자 목소리로 알려진 음성') : T('فون کی آواز', '기기 음성')]), ...(cloud.tts ? Object.keys(CV).map(k => ['c:' + k, T(`Claude کی آواز ${CV[k]}`, `Claude 목소리 ${CV[k]}`), T('انٹرنیٹ سے چلتی ہے', '인터넷으로 재생')]) : [])].map(([v, n, d]) => `<div class="w" style="margin:0;grid-template-columns:minmax(0,1fr) 44px"><button style="padding:5px 0" data-a="voice" data-v="${esc(v)}" aria-pressed="${pick === v}"><b style="${pick === v ? 'color:var(--link)' : 'font-weight:500'}">${mix(n)}${pick === v ? T(' (چل رہی ہے)', ' (사용 중)') : ''}</b><br><small>${d}</small></button><button class="ic" data-a="try" data-v="${esc(v)}" aria-label="${T('سن کر دیکھیں', '미리 듣기')}">${ic('say')}</button></div>`).join('')}</div>
      <p class="sub">${T('اینڈرائیڈ: فون کی سیٹنگ میں "Text-to-speech" ڈھونڈیں اور Google کی کورین آواز بدلیں تو یہاں بھی بدل جائے گی۔', '안드로이드는 휴대폰 설정에서 "텍스트 음성 변환"을 찾아 Google 음성의 한국어 목소리를 바꾸면 여기에도 적용돼요.')}</p><h3>${T('آواز کی رفتار', '소리 속도')}</h3>${opt('rate', [[1, T('عام', '보통')], [.85, T('تھوڑی آہستہ', '조금 느리게')], [.7, T('آہستہ', '느리게')]])}</div></section>
    <section><div class="in stack"><h2>${T('پڑھائی', '학습')}</h2><h3>${T('روز کا ہدف', '하루 목표')}</h3>${opt('goal', [10, 20, 30, 50].map(n => [n, T(`${n} سوال`, `${n}문제`)]))}<h3>${T('نئے الفاظ کی ترتیب', '새 단어 순서')}</h3>${opt('focus', [['gen', T('عام زندگی', '일반 생활')], ['kids', T('بچے اور اسکول', '육아·학교')], ...(HAS_TK ? [['tk', T('TOPIK کی تیاری', 'TOPIK 대비')]] : [])])}<p class="sub">${T('چنے ہوئے مقصد کے الفاظ "آج کی پڑھائی" میں پہلے آتے ہیں۔', '고른 목적에 맞는 단어가 오늘의 학습에 먼저 나와요.')}</p><h3>${T('لفظ کا جواب کیسے دیں', '단어 답하는 방식')}</h3>${opt('mode', [['auto', T('پہلے چنیں، پھر لکھیں', '처음엔 고르고, 익으면 직접 쓰기')], ['write', T('ہمیشہ لکھیں', '항상 직접 쓰기')]])}<h3>${T('کورین کی بورڈ', '한글 입력')}</h3>${opt('kb', [[true, T('ایپ کا کی بورڈ', '앱 안의 입력판')], [false, T('فون کا کی بورڈ', '휴대폰 자판')]])}</div></section>
    ${window.LE ? `<section><div class="in stack">${LE.settings()}</div></section>` : ''}<section><div class="in stack"><h2>${T('ریکارڈ کہاں محفوظ ہے', '기록 저장')}</h2><p>${{ ok: T('آپ کا ریکارڈ آپ کے Claude اکاؤنٹ میں محفوظ ہو رہا ہے۔ دوسرے لوگ اسے نہیں دیکھ سکتے۔', '학습 기록이 내 Claude 계정에 저장되고 있어요. 다른 사람은 볼 수 없어요.'), local: T('ابھی ریکارڈ صرف اسی فون کے اسی براؤزر میں محفوظ ہے۔ فون بدلنے سے پہلے نیچے سے کاپی بنا لیں۔', '지금은 이 기기의 이 브라우저에만 저장돼요. 기기를 바꾸기 전에 아래에서 백업해 두세요.'), fail: T('اکاؤنٹ میں محفوظ نہیں ہو سکا۔ اس فون میں محفوظ ہے۔', '계정에 저장하지 못했어요. 이 기기에는 저장돼 있어요.'), wait: T('اکاؤنٹ سے رابطہ ہو رہا ہے۔', '계정 저장소에 연결하는 중이에요.') }[cloud.state]}</p>
      <button class="big alt" data-a="backup">${T('ریکارڈ کی کاپی بنائیں', '기록 백업 코드 만들기')}</button>${ui.bk ? `<textarea id="bk" readonly dir="ltr" style="width:100%;height:90px;border:1px solid var(--line);border-radius:12px;background:var(--card);color:inherit;font:12px monospace;padding:8px">${esc(ui.bk)}</textarea><button class="big" data-a="copybk">${T('کاپی کریں', '복사하기')}</button><p class="sub">${T('یہ کوڈ اپنے پاس محفوظ کریں (مثلاً خود کو میسج کر دیں)۔ نئے فون میں نیچے پیسٹ کریں۔', '이 코드를 보관해 두세요(예: 나에게 메시지 보내기). 새 기기에서 아래에 붙여 넣으면 돼요.')}</p>` : ''}
      <form data-f="restore" class="row"><input id="rs" dir="ltr" autocomplete="off" placeholder="${T('کاپی کیا ہوا کوڈ یہاں پیسٹ کریں', '백업 코드를 여기에 붙여 넣기')}"><button class="big" style="flex:none;width:auto">${T('واپس لائیں', '불러오기')}</button></form></div></section>`;
  }
};
const WG = [['بنیادی الفاظ', '기초 단어', 'greet people family ask country food place thing ride verb adj time link body where weather colors days months'.split(' ')], ['کوریا میں زندگی', '한국 생활', 'job house money mobile health office study sos cloth fruitveg feel verb2 faith'.split(' ')], ['بچے، اسکول اور خریداری', '아이·학교·장보기', 'baby kidtalk daycare kinderevent school2 childhealth play mart chores lab'.split(' ')], [HAS_TK ? 'TOPIK کے الفاظ' : 'مزید الفاظ', HAS_TK ? 'TOPIK 어휘' : '더 배우는 어휘', 't1verb t1adj t1noun t1adv t2verb t2adj t2noun t2adv testword'.split(' ')]];
const wTile = t => `<button class="th" data-a="view" data-k="theme" data-v="${t.id}">${ART.scene(t.id)}<b>${mix(L(t.name))}</b><span class="kk">${K(t.items.slice(0, 3).map(w => w.head).join(', '))}</span><span class="ft"><span class="bar"><i style="width:${pct(seen(t.items), t.items.length)}%"></i></span><small>${seen(t.items)}/${t.items.length}</small></span></button>`;
const TG = { life: 'greet shop eat ride work home bank phone clinic visa school sos'.split(' '), kids: 'kidhome kidplay daycare kcounsel kevent kidclinic kidscafe scounsel schoollife schoolnote parents'.split(' '), more: 'mart cvs lab'.split(' ') };
const ksRow = r => `<div class="st"><span><h3>${dateS(r.t)} · ${r.kind === 'full' ? T('پورا', '실전') : T('چھوٹا', '미니')}</h3><small>${T('سننا', '듣기')} ${r.l[1]}/${r.l[0]} · ${T('پڑھنا', '읽기')} ${r.r[1]}/${r.r[0]}</small></span><b>${tkScore(r.o, r.n)}</b></div>`;
const romJ = j => { const r = H.pron(j.ex).ro; return VOW.includes(j) ? r : r.slice(0, -1) || 'ng'; };
const testPool = v => (v === 'x' ? tested('x') : v === 'seen' ? words.filter(w => data.w[w.id]) : words).filter(w => !long(w));
const tsRow = r => `<div class="st"><span><h3>${dateS(r.t)} · <bdi>${r.n}</bdi></h3><small>${T(`ہجے ${r.s}، دیکھ کر ${r.r}، یاد نہیں ${r.x}`, `철자 ${r.s}, 보기 보면 앎 ${r.r}, 기억 안 남 ${r.x}`)}</small></span><b><bdi>${pct(r.o, r.n)}%</bdi></b></div>`;
/* 숫자 읽기 */
const ND = { num: '10000', time: '15:30', money: '15000', age: '28', date: '10/9', tel: '010-1234-5678', count: '3 개', floor: '3 층' }, nval = k => ui.nv?.[k] ?? ND[k];
function numRes(k) {
  const t = nval(k), n = +t.replace(/\D/g, ''), has = /\d/.test(t); let v = null, no = T('نمبر لکھیں تو پڑھنے کا طریقہ نظر آئے گا۔', '숫자를 넣으면 읽는 법이 나와요.');
  if (k === 'num' && has) n < 1e12 ? v = n : no = T('نمبر بہت بڑا ہے۔', '수가 너무 커요.');
  if (k === 'money' && has) n > 0 && n < 1e12 ? v = n : 0;
  if (k === 'age' && n) n < 100 ? v = n : no = T('عمر دوبارہ دیکھیں۔', '나이를 다시 확인해 주세요.');
  if (k === 'time' && /^\d\d?:\d\d/.test(t)) v = t.split(':').slice(0, 2).map(Number);
  if (k === 'date') { const [m, d] = t.split('/').map(Number); m > 0 && m < 13 && d > 0 && d <= [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m - 1] ? v = [m, d] : no = T('صحیح تاریخ لکھیں۔', '있는 날짜를 넣어 주세요.'); }
  if (k === 'tel' && t.replace(/\D/g, '').length > 2) v = t.replace(/[^\d-]/g, '').slice(0, 15);
  if (k === 'count' || k === 'floor') { const [a, ...u] = t.split(' '); +a > 0 && +a < 1e4 ? v = [+a, u.join(' ')] : 0; }
  if (v === null) return `<p class="sub">${no}</p>`;
  const x = NUM.make[k](v);
  return `<div class="note">${sayRow(x.s, '', '')}<p>${B(x.why)}</p>${x.alt ? `<p class="sub">${mix(L(x.alt[0]))}</p>${sayRow(x.alt[1], '')}` : ''}</div>`;
}
function gramPage(t, k) {
  if (!t) { ui.view = null; return V[ui.tab](); }
  const cmp = k === 'conf';
  return `<section><div class="in stack">${back(cmp ? T('ملتے جلتے الفاظ', '헷갈리는 말') : t.k === 'p' ? T('ہنگل', '한글') : T('قواعد', '문법'))}<h1>${cmp ? K(t.name.ur) : mix(L(t.name))}</h1><p class="sub">${mix(L(t.sub))}</p>${t.body.map(b => `<p>${B(b)}</p>`).join('')}${t.tb.length ? table(t.tb) : ''}${t.cmp.map(c => `<div class="cmp"><h3>${K(c.h)} &nbsp;${B(c.mean)}</h3><p>${B(c.d)}</p>${sayRow(c.s, c.ur)}</div>`).join('')}</div></section>
    <section><div class="in">${t.ex.length ? `<h2>${T('سنیں اور ساتھ بولیں', '듣고 따라 하기')}</h2>${t.ex.map(e => sayRow(e.s, e.ur)).join('')}` : ''}<button class="big" style="margin-top:10px" data-a="topicQ" data-k="${k}">${T(`کوئز: ${t.qs.length} سوال`, `퀴즈 ${t.qs.length}문제 풀기`)}</button><p class="sub" style="margin-top:6px">${T('مثال میں جو لفظ سمجھ نہ آئے اسے دبائیں۔', '예문에서 모르는 단어를 누르면 뜻이 나와요.')}</p></div></section>`;
}

/* 한글 입력판 */
const KB = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ'], SH = { ㅂ: 'ㅃ', ㅈ: 'ㅉ', ㄷ: 'ㄸ', ㄱ: 'ㄲ', ㅅ: 'ㅆ', ㅐ: 'ㅒ', ㅔ: 'ㅖ' };
const kbd = () => { const sh = ui.sess.shift; return `<div class="kbd" lang="ko">${KB.map((r, i) => `<div>${i === 2 ? `<button class="fn ${sh ? 'on' : ''}" data-a="kshift" aria-label="${T('دوہرا حرف', '쌍자음')}" aria-pressed="${!!sh}">ㄲ ㅆ</button>` : ''}${[...r].map(k => { const c = sh && SH[k] || k; return `<button data-a="key" data-v="${c}">${c}</button>`; }).join('')}${i === 2 ? `<button class="fn" data-a="kdel" aria-label="${T('مٹائیں', '지우기')}">${ic('del')}</button>` : ''}</div>`).join('')}<div><button class="sys" data-a="ksys">${T('فون کا کی بورڈ', '휴대폰 자판')}</button><button class="spc" data-a="key" data-v=" ">${T('فاصلہ', '띄어쓰기')}</button><button class="sys" data-a="kclr">${T('سب مٹائیں', '모두 지우기')}</button></div></div>`; };
const field = () => set.kb ? `<div id="ans" class="ansf" lang="ko" data-ph="${T('کورین میں لکھیں', '한국어로 쓰기')}" aria-live="polite">${esc(ui.sess.input)}</div>` : `<input id="answer" class="ansf" lang="ko" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${T('کورین میں لکھیں', '한국어로 쓰기')}" value="${esc(ui.sess.input)}">`;
const difBox = (m, hide) => m ? `<div class="dif"><span>${m.mine.map(x => `<i class="${x.k ? 'bad' : ''}">${esc(x.ch)}</i>`).join('')}</span>${hide ? '' : `<small>→</small><span>${m.right.map(x => `<i class="${x.k ? 'fix' : ''}">${esc(x.ch)}</i>`).join('')}</span>`}</div>${hide ? '' : difWhy(m)}` : '';
const difWhy = m => { const out = []; for (const x of m.right) { if (!x.k || x.k === 'x' || !x.was || !H.isSyl(x.was)) continue; const a = H.split(x.was), b = H.split(x.ch); if (a[0] !== b[0]) out.push(`${T('پہلا حرف', '첫소리')} ${K(a[0] + ' → ' + b[0])}`); if (a[1] !== b[1]) out.push(`${T('حرفِ علت', '모음')} ${K(a[1] + ' → ' + b[1])}`); if (a[2] !== b[2]) out.push(`${T('نیچے کا حرف', '받침')} ${K((a[2] || '∅') + ' → ' + (b[2] || '∅'))}`); } return out.length ? `<p style="text-align:center;font-size:13.5px">${out.join(' · ')}</p>` : ''; };

function play() {
  const s = ui.sess, q = cur(), top = `<div class="in top"><button class="ic" data-a="quit" aria-label="${T('ختم کریں', '학습 끝내기')}">${ic('x')}</button><div class="bar"><i style="width:${pct(s.i, s.q.length)}%"></i></div><span>${Math.min(s.i + 1, s.q.length)}/${s.q.length}</span>${s.mock && q ? `<i class="timer" id="tm" style="font-style:normal">${clock(s.end - Date.now())}</i>` : ''}</div>`;
  if (!q && s.mock) {
    tkSave(s); const sc = tkScore(s.right, s.total), g = tkGrade(sc), bad = s.q.filter(x => s.ans[x.id] !== x.ans), byT = {}; for (const x of s.q) { const o = byT[x.top] ||= [0, 0, x.tn]; o[0]++; if (s.ans[x.id] === x.ans) o[1]++; }
    return `<div class="play">${top}<div class="mid in stack">${ART.langsy(g === 2 ? 'bravo' : g ? 'great' : 'rest', 'end')}<h1>${T('فرضی امتحان کا نتیجہ', '모의고사 결과')}</h1><div class="q stack"><p class="score">${sc}<small> / 200</small></p><p style="text-align:center"><b>${g ? T(`اندازہ: TOPIK ${g} درجہ`, `예상 등급: TOPIK ${g}급`) : T('اندازہ: ابھی 1 درجے (80 نمبر) سے کم', '예상: 아직 1급 기준(80점)에 못 미쳐요')}</b></p><div class="row"><span class="sp">${T('سننا', '듣기')}</span><b>${s.sec.L[1]} / ${s.sec.L[0]}</b></div><div class="row"><span class="sp">${T('پڑھنا', '읽기')}</span><b>${s.sec.R[1]} / ${s.sec.R[0]}</b></div><p class="sub">${T('یہ نمبر مشقی سوالوں سے لگایا گیا اندازہ ہے۔ اصل امتحان کا نتیجہ مختلف ہو سکتا ہے۔', '연습 문제로 계산한 예상 점수예요. 실제 시험 결과와 다를 수 있어요.')}</p></div>
      <div class="q"><h2>${T('سوال کی قسم کے حساب سے', '유형별 정답')}</h2>${Object.values(byT).map(([n, o, t]) => `<div class="st"><span><h3>${esc(t)}</h3><span class="bar"><i style="width:${pct(o, n)}%"></i></span></span><b>${o}/${n}</b></div>`).join('')}</div></div>
      <div class="act"><div class="in stack">${bad.length ? `<button class="big" data-a="tkReview">${T(`غلط ${bad.length} سوال وضاحت کے ساتھ دوبارہ`, `틀린 ${bad.length}문제 해설과 함께 다시 풀기`)}</button>` : ''}<button class="big ${bad.length ? 'alt' : ''}" data-a="quit">${T('ختم', '마치기')}</button></div></div>${sheet()}</div>`;
  }
  if (!q && s.test) {
    const byc = c => Object.keys(s.res).filter(id => s.res[id] === c).map(find).filter(Boolean), bad = [...byc('n'), ...byc('r'), ...byc('s')];
    return `<div class="play">${top}<div class="in mid stack">${ART.langsy(s.right === s.total ? 'bravo' : s.right * 2 >= s.total ? 'great' : 'rest', 'end')}<div class="q stack"><h1>${T('ٹیسٹ کا نتیجہ', '테스트 결과')}</h1><div class="bar" style="height:16px;border-radius:8px">${['o', 's', 'r', 'n'].map(c => `<i style="width:${byc(c).length / s.total * 100}%;background:var(--${{ o: 'ok', s: 'am', r: 'bl', n: 'no' }[c]})"></i>`).join('')}</div>${['o', 's', 'r', 'n'].map(c => `<div class="row">${tBd(c)}<b><bdi>${byc(c).length}</bdi></b></div>`).join('')}</div>
      ${bad.length ? `<div class="q"><h2>${T('دوبارہ دیکھنے والے الفاظ', '다시 볼 단어')}</h2>${bad.slice(0, 30).map(w => wRow(w, data.test[w.id]?.a ? `<small>${T('میرا جواب: ', '내가 쓴 답 ')}${K(data.test[w.id].a)}</small>` : '').replace(badge(w.id), tBd(s.res[w.id]))).join('')}</div>` : ''}</div>
      <div class="act"><div class="in stack">${bad.length ? `<button class="big" data-a="testAgain">${T(`غلط ${bad.length} الفاظ کا دوبارہ ٹیسٹ`, `틀린 ${bad.length}개 다시 테스트`)}</button>` : ''}<button class="big ${bad.length ? 'alt' : ''}" data-a="quit">${T('ختم', '마치기')}</button></div></div>${sheet()}</div>`;
  }
  if (!q) return `<div class="play">${top}<div class="in mid">${ART.langsy(s.right === s.total ? 'bravo' : s.right * 2 >= s.total ? 'great' : 'rest', 'end')}<div class="q stack" style="text-align:center;width:100%"><h1>${T('شاباش!', '잘했어요!')}</h1><p style="font:700 40px 'Pretendard Variable'" dir="ltr">${s.right} / ${s.total}</p><p>${s.lid ? T(`اس سبق میں ${pct(s.right, s.total)}% صحیح`, `이 수업 정답률 ${pct(s.right, s.total)}%`) : T('غلط ہونے والے سوال تھوڑی دیر بعد دوبارہ پوچھے جائیں گے۔', '틀린 문제는 잠시 뒤에 다시 물어볼게요.')}</p></div></div><div class="act"><div class="in"><button class="big" data-a="quit">${T('ختم', '마치기')}</button></div></div></div>`;
  const it = itOf(q), title = /[가-힣]/.test(s.title) && !/[\u0600-\u06ff]/.test(s.title) ? K(s.title) : mix(s.title), tag = q.again ? `<div class="tag"><span>${T('دوبارہ', '다시 풀기')}</span></div>` : '', nextB = `<button class="big" data-a="next">${s.i + 1 >= s.q.length ? T('نتیجہ دیکھیں', '결과 보기') : T('اگلا', '다음')}</button>`;
  let card = '', act = '';
  const fbOk = (msg) => `<div class="fb ok"><b>${T('صحیح!', '맞았어요!')}</b>${msg ? `<p>${mix(msg)}</p>` : ''}</div>`, ansCard = () => `<div class="row" style="margin-top:8px">${sound(it.head)}<div class="sp"><b class="kb" style="font-size:22px">${esc(it.head)}</b>${pron(it.head, it.own)}</div><button class="bd b0" style="color:var(--link)" data-a="card" data-v="${esc(it.id)}">${T('کارڈ', '카드')}</button></div>`;
  if (q.mode === 'intro') { card = `<div class="q">${tag}<p class="sub">${T('نیا لفظ', '새 단어')}</p>${wordCard(it)}</div>`; act = `<button class="big" data-a="next">${T('سمجھ گیا، آگے', '알겠어요, 다음')}</button>`; }
  else if (q.mode === 'pick' || q.mode === 'pickk') {
    const kk = q.mode === 'pickk';
    card = `<div class="q">${tag}${kk ? `<p class="sub">${T('کورین میں کیا کہتے ہیں؟', '한국어로 무엇일까요?')}</p><p class="ask">${mix(L(it.mean))}</p>` : `<p class="sub">${T('اس کا مطلب کیا ہے؟', '무슨 뜻일까요?')}</p><div class="row"><div class="sp"><p class="kq kb" lang="ko">${esc(it.head)}</p>${pron(it.head, it.own)}</div>${sound(it.head)}</div>`}${s.done ? (s.ok ? fbOk() : `<div class="fb"><b>${T('صحیح جواب:', '정답:')}</b></div>`) + ansCard() + (kk ? '' : `<p style="font-weight:600">${mix(L(it.mean))}</p>`) : ''}</div>`;
    const right = kk ? it.head : L(it.mean);
    act = `<div class="opts ${kk ? 'kk' : ''}">${q.opts.map(o => `<button data-a="opt" data-v="${esc(o)}" ${s.done ? 'disabled' : ''} class="${s.done && o === right ? 'ok' : s.done && o === s.pk ? 'no' : ''}">${kk ? esc(o) : mix(o)}</button>`).join('')}</div>${s.done ? `<div style="margin-top:8px">${nextB}</div>` : ''}`;
  } else if (q.mode === 'write' || q.mode === 'test') {
    const t = q.mode === 'test';
    card = `<div class="q">${tag}<p class="sub">${T('کورین میں لکھیں', '한국어로 쓰세요')}</p><p class="ask">${mix(L(it.mean))}</p>${!s.done && s.hint ? `<p class="sub">${T('اشارہ: ', '힌트: ')}${K([...it.head].slice(0, s.hint).join('') + ' …')} ${T(`(${C.key(it.head).length} حرف)`, `(${C.key(it.head).length}글자)`)}</p>` : ''}
      ${s.done ? (s.ok ? fbOk(s.msg) : `<div class="fb ${s.code === 's' ? 'am' : ''}">${t ? tBd(s.code) : `<b>${T('صحیح جواب:', '정답:')}</b>`}${s.msg ? `<p>${mix(s.msg)}</p>` : ''}</div>`) + (s.m && !s.ok ? difBox(s.m) : '') + ansCard() : s.look ? `<div class="fb">${mix(s.bad)}<p>${T('نیچے سے صحیح لفظ چنیں۔', '아래에서 맞는 단어를 고르세요.')}</p></div>` : `${field()}${s.bad ? `<div class="fb am">${mix(s.bad)}${difBox(s.m, s.hideRight)}</div>` : ''}`}</div>`;
    act = s.done ? nextB : s.look ? `<div class="opts kk">${q.opts.map(o => `<button data-a="look" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>` : `${set.kb ? kbd() : `<button class="row" style="color:var(--link);font-size:13px" data-a="kapp">${T('ایپ کا کورین کی بورڈ کھولیں', '앱 안의 한글 입력판 열기')}</button>`}<div class="row"><button class="big alt" style="flex:none;width:auto" data-a="${t ? 'giveup' : 'hint'}">${t ? T('یاد نہیں', '모르겠어요') : ic('hint') + T('اشارہ', '힌트')}</button><button class="big" data-a="submit">${T('جانچیں', '확인')}</button></div>`;
  } else if (q.mode === 'build') {
    const used = s.picks, built = used.map(i => q.tiles[i]).join(' ');
    card = `<div class="q">${tag}<p class="sub">${T('لفظ ترتیب سے لگا کر جملہ بنائیں', '낱말을 순서대로 눌러 문장을 만드세요')}</p><p class="ask">${tr(it.ur).replace('class="ub"', '')}</p>${s.done ? (s.ok ? fbOk() : `<div class="fb"><b>${T('صحیح جملہ:', '바른 문장:')}</b><p>${K(built)}</p></div>`) + sayRow(it.s, '') : `<div class="tiles" lang="ko">${used.map((i, n) => `<button data-a="unpick" data-v="${n}">${esc(q.tiles[i])}</button>`).join('')}</div>`}</div>`;
    act = s.done ? nextB : `<div class="tiles" lang="ko" style="margin-bottom:10px">${q.order.filter(i => !used.includes(i)).map(i => `<button data-a="pickt" data-v="${i}">${esc(q.tiles[i])}</button>`).join('')}</div><div class="row"><button class="big alt" style="flex:none;width:auto" data-a="say" data-v="${esc(it.s)}">${ic('say')}${T('سنیں', '듣기')}</button><button class="big" data-a="buildOk" ${used.length === q.tiles.length ? '' : 'disabled'}>${T('جانچیں', '확인')}</button></div>`;
  } else if (q.mode === 'tk') {
    const x = tkBy.get(q.id), t0 = x.it, hear = t0.s === 'L', show = s.done && !q.mock, whole = t0.lines.map(l => l.t).join(' ');
    const lines = tapOn => t0.lines.map(l => `<p>${l.who && l.who !== '안내' ? `<b class="who">${esc(l.who)}</b>` : ''}${tapOn ? tapI(l.t, whole) : esc(l.t)}</p>`).join('');
    card = `<div class="q">${tag}${hear ? `<div class="lsn"><button class="ic" data-a="tkPlay" aria-label="${T('سنیں', '듣기')}">${ic('say')}</button><div><b>${T('سن کر جواب دیں', '듣고 답하세요')}</b><small>${T('دوبارہ سننے کے لیے بٹن دبائیں', '다시 들으려면 단추를 누르세요')}</small></div></div>` : `<div class="psg" lang="ko">${lines(!q.mock)}</div>`}
      <p class="stem" lang="ko" style="margin-top:10px">${esc(x.stem || TK[t0.type][0])}</p><small>${esc(q.tn)}<span class="lvl">${t0.lv}</span></small>
      ${show ? `<div class="fb ${s.ok ? 'ok' : ''}"><b>${s.ok ? T('صحیح!', '맞았어요!') : T('صحیح جواب: ', '정답: ') + K(x.ans)}</b><p>${B(x.why)}</p></div>${hear ? `<div class="psg" lang="ko">${lines(true)}</div>` : ''}${t0.ur ? det('tkur', T('اردو ترجمہ', '우르두어 번역'), tr(t0.ur)) : ''}` : ''}</div>`;
    act = `<div class="opts kk">${q.opts.map(o => `<button data-a="opt" data-v="${esc(o)}" ${show ? 'disabled' : ''} class="${show && o === x.ans ? 'ok' : show && o === s.pk ? 'no' : ''}">${esc(o)}</button>`).join('')}</div>${show ? `<div style="margin-top:8px">${nextB}</div>` : q.mock ? `<button class="row" style="color:var(--sub);font-size:14px;margin:6px auto 0" data-a="tkSkip">${T('چھوڑ کر آگے', '건너뛰기')}</button>` : ''}`;
  } else {
    const isK = !q.plain || q.pr;
    card = `<div class="q">${tag}<p class="sub">${mix(q.ask || '')}</p>${q.hear ? `<button class="big alt" data-a="say" data-v="${esc(q.say)}" style="margin-top:8px">${ic('say')}${T('دوبارہ سنیں', '다시 듣기')}</button>` : `<p class="kq kb" lang="ko">${esc(q.q).replace('___', `<em style="border-bottom:2.5px solid var(--main);padding:0 14px">${s.done ? esc(q.ans) : '&nbsp;'}</em>`)}</p>`}
      ${s.done ? `<div class="fb ${s.ok ? 'ok' : ''}"><b>${s.ok ? T('صحیح!', '맞았어요!') : T('صحیح جواب: ', '정답: ')}${s.ok ? '' : q.pr && set.pr === 'ur' ? `<span class="u">${esc(q.ans)}</span>` : K(q.ans)}</b><p>${B(q.why)}</p></div>${q.say ? sayRow(q.say, '') : ''}` : ''}</div>`;
    act = `<div class="opts ${q.pr && set.pr === 'ur' ? '' : 'kk'}">${q.opts.map(o => `<button data-a="opt" data-v="${esc(o)}" ${s.done ? 'disabled' : ''} class="${s.done && o === q.ans ? 'ok' : s.done && o === s.pk ? 'no' : ''}">${q.pr && set.pr === 'ur' ? `<span class="u" style="font-size:16px">${esc(o)}</span>` : /[\u0600-\u06ff]/.test(o) ? mixU(o) : esc(o)}</button>`).join('')}</div>${s.done ? `<div style="margin-top:8px">${nextB}</div>` : ''}`;
    if (/[\u0600-\u06ff]/.test(q.opts.join(''))) act = act.replace('opts kk', 'opts');
  }
  const fin = s.done && !q.mock, helped = fin && !s.ok && (s.hint || s.tries || ['s', 'r'].includes(s.code)), mood = fin ? (s.ok ? 'great' : helped ? 'hint' : 'oh') : s.look || s.hint ? 'hint' : s.bad ? 'oh' : 'hello', res = fin ? (s.ok ? 'right' : helped ? 'assisted' : 'wrong') : '';
  const status = fin ? ic(s.ok ? 'check' : helped ? 'hint' : 'x') + (s.ok ? T('صحیح', '정답') : q.mode === 'test' && TC[s.code] ? T(...TC[s.code][0]) : T('غلط', '오답')) : title;
  return `<div class="play ${res}" data-mode="${q.mode}">${top}<div class="in mid"><div class="coach">${ART.langsy(mood, 'tp')}<span role="status">${status}</span></div>${card}</div><div class="act"><div class="in">${act}</div></div>${sheet()}</div>`;
}

function draw() {
  const R = document.documentElement; R.dataset.ui = set.ui; R.dataset.font = set.font; R.lang = ru() ? 'ur-Latn' : set.ui; R.dir = 'ltr'; if (set.hue === 'auto' || !set.hue) delete R.dataset.hue; else R.dataset.hue = set.hue; if (set.dark === 'auto') delete R.dataset.mode; else R.dataset.mode = set.dark;
  const keep = {}; document.querySelectorAll('[data-keep]').forEach(e => keep[e.dataset.keep] = e.scrollLeft); const sh = $('.sheet>div')?.scrollTop;
  store.set('ui', { ...ui, sess: null, sheet: null, bk: '', at: Date.now() });
  if (ui.sess) app.innerHTML = play();
  else {
    const page = ui.view || ui.tab, tabs = [['home', 'home'], ['han', 'han'], ['word', 'word'], ['gram', 'book'], ['talk', 'talk'], ...(HAS_TK ? [['topik', 'tk']] : [])], on = k => ui.tab === k && !/stat|set|test|miss/.test(ui.view || '');
    app.innerHTML = `<header class="${page === 'home' ? 'sky' : ''}"><div class="in"><button class="nm" data-a="tab" data-v="home" aria-label="Langeasy Urdu">${ART.appIcon()}<b>Langeasy Urdu</b></button><button class="prt" data-a="prt" aria-label="Roman Urdu / اردو" aria-pressed="${ru()}"><span class="${ru() ? 'on' : ''}">abc</span><span class="u ${set.ui === 'ur' ? 'on' : ''}">اب</span></button><button class="ic" data-a="view" data-k="set" aria-label="${T('سیٹنگ', '설정')}">${ic('gear')}</button></div></header><main data-page="${esc(page)}">${!ui.view && /word|gram|talk|han/.test(ui.tab) ? `<h1 class="page-title in">${tabName()}</h1>` : ''}${(V[ui.view] || V[ui.tab] || V.home)()}</main><nav aria-label="menu"><div>${tabs.map(([k, i]) => `<button data-a="tab" data-v="${k}" class="${on(k) ? 'on' : ''}" ${on(k) ? 'aria-current="page"' : ''}>${ic(i)}${T(...TABN[k])}</button>`).join('')}</div></nav>${sheet()}`;
  }
  document.querySelectorAll('[data-keep]').forEach(e => { if (keep[e.dataset.keep]) e.scrollLeft = keep[e.dataset.keep]; }); if (sh && $('.sheet>div')) $('.sheet>div').scrollTop = sh;
  if (ui.sess && !set.kb) $('#answer')?.focus();
}
const go = (view, id) => { ui.view = view; ui.id = id; ui.sheet = null; draw(); scrollTo(0, 0); };
const typeKey = k => { const s = ui.sess; if (k === 'del') s.keys.pop(); else if (k === 'clr') s.keys = []; else s.keys.push(k); s.input = H.compose(s.keys); const f = $('#ans'); if (f) f.textContent = s.input; if (s.shift && k !== 'del') { s.shift = false; redrawKb(); } };
const redrawKb = () => { const e = $('.kbd'); if (e) e.outerHTML = kbd(); };

const A = {
  tab: v => { ui.tab = v; ui.view = null; ui.sheet = null; draw(); scrollTo(0, 0); },
  hs: v => { ui.tab = 'han'; ui.hs = v; ui.view = null; draw(); scrollTo(0, 0); }, kids: () => { ui.tab = 'talk'; ui.tg = 'kids'; ui.view = null; draw(); scrollTo(0, 0); },
  dayInfo: v => open({ k: 'day', v }),
  redo: v => { const rows = errRows().filter(r => r.retry), seenId = new Set(), l = v == null ? rows.filter(r => !seenId.has(r.e.id) && seenId.add(r.e.id)).slice(0, 10) : rows.filter(r => r.i === +v); start(l.map(r => r.retry()), T('غلطیوں کی کاپی', '오답노트')); },
  tkType: v => tkRun(tkPick(tkPool().filter(it => it.type === v), 8), T(...TK[v][1])), tkMix: v => tkRun(tkPick(tkPool().filter(it => it.s === v), 10), v === 'L' ? T('TOPIK سننا', 'TOPIK 듣기') : T('TOPIK پڑھنا', 'TOPIK 읽기')),
  tkMock: v => tkMock(v), tkPlay: () => sayLines(tkBy.get(cur().id).it.lines), tkSkip: () => A.opt(''),
  tkReview: () => { const s = ui.sess; start(s.q.filter(x => s.ans[x.id] !== x.ans).map(x => tkQ(tkBy.get(x.id))), T('غلط سوال', '틀린 문제')); },
  tkWords: () => testRun(C.shuffle(words.filter(w => FOCUS.tk.test(w.theme) && !long(w))).slice(0, 20), T('TOPIK الفاظ', 'TOPIK 어휘')),
  view: (v, k) => go(k, v), close: () => { const m = { theme: null, nums: null, topic: null, conf: null, sit: null, stat: null, set: null, test: null }; ui.view = null; draw(); scrollTo(0, 0); },
  ui: (v, k) => { ui[k] = v; draw(); }, say: v => say(v), card: v => open({ k: 'w', v }), vf: v => open({ k: 'vf', v }), jamo: v => { open({ k: 'j', v }); say(v); }, gl: (v, k) => open({ k: 'gl', v, s: k }),
  shut: () => { ui.sheet = null; draw(); }, pop: () => { ui.sheet = ui.sheet.slice(0, -1); draw(); }, redraw: () => draw(),
  star: v => { data.star[v] = { on: !data.star[v]?.on, t: Date.now() }; save(); draw(); },
  fam: (v, k) => { data.fam[k] = { v: famOf(k) === +v ? 0 : +v, t: Date.now() }; save(); draw(); },
  explain: v => explain(v), glAI: (v, k) => glAI(v, k), analyze: () => analyze(), check: () => { checkup(true); toast(T('جانچ مکمل ہو گئی۔', '점검을 마쳤어요.')); },
  mk: (v, k) => { ui.mk[k] = v; draw(); say(H.join(ui.mk.c, ui.mk.v, ui.mk.j)); },
  today: () => { const p = plan(); start([...p.old.flatMap(it => [prep(it, modeOf(it))]), ...p.fresh.flatMap(wordQ), ...(set.focus === 'tk' ? tkPick(tkPool(), 3).flatMap(it => it.qs.map(x => tkQ(x))) : [])], T('آج کی پڑھائی', '오늘의 학습')); },
  studyTheme: () => { const t = themes.find(x => x.id === ui.id), fr = t.items.filter(w => !data.w[w.id]).slice(0, 8), rest = t.items.filter(w => data.w[w.id]).sort((a, b) => dueAt(a.id) - dueAt(b.id)).slice(0, 10 - fr.length); start([...rest.map(it => prep(it, modeOf(it))), ...fr.flatMap(wordQ)], L(t.name)); },
  testTheme: () => { const t = themes.find(x => x.id === ui.id); testRun(C.shuffle(t.items.filter(w => !long(w))).slice(0, 20), L(t.name)); },
  studyList: () => { const l = ui.w === 'star' ? words.filter(w => data.star[w.id]?.on) : words.filter(w => level(w.id) === 1 || data.w[w.id]?.x > 1); start(C.shuffle(l).slice(0, 15).flatMap(wordQ), T('دہرائی', '복습')); },
  hard: () => start(words.filter(w => data.w[w.id]?.x).sort((a, b) => data.w[b.id].x - data.w[a.id].x).slice(0, 12).map(it => prep(it, modeOf(it))), T('غلط والے دوبارہ', '틀린 것 다시')),
  testGo: () => testRun(C.shuffle(testPool(ui.tr || 'all')).slice(0, +(ui.tn || 20))), testCat: v => testRun(C.shuffle(tested(v).filter(w => !long(w))).slice(0, 30)), testAgain: () => { const s = ui.sess; testRun(C.shuffle(Object.keys(s.res).filter(id => s.res[id] !== 'o').map(find))); },
  ear: () => start([...Array(10)].map(earQ), T('سن کر چنیں', '듣고 고르기')), read: () => start([...Array(10)].map(readQ), T('حرف پڑھیں', '글자 읽기')),
  typing: () => start(C.shuffle(words.filter(w => C.key(w.head).length <= 2 && w.pos === 'n')).slice(0, 8).flatMap(it => [{ id: it.id, mode: 'intro' }, { id: it.id, mode: 'write' }]), T('لکھنے کی مشق', '쓰기 연습')),
  nquiz: v => { const k = NUM.KINDS.some(x => x[0] === ui.nk) ? ui.nk : 'num'; start([...Array(8)].map(() => numQ(k, v === 'hear', +ui.nh || 100)), T('گنتی کا کوئز', '숫자 퀴즈')); },
  nset: v => { ui.nv = { ...ui.nv, num: v }; draw(); }, numk: v => { ui.nk = v; ui.tab = 'word'; go('nums'); },
  gram8: () => { const g = topics.filter(t => t.k === 'g').flatMap(t => t.qs), d = g.filter(q => data.w[q.id] && dueAt(q.id) <= Date.now()), nw = C.shuffle(g.filter(q => !data.w[q.id])); start([...d.slice(0, 5), ...nw, ...C.shuffle(g)].slice(0, 8).map(gramQ), T('قواعد کا کوئز', '문법 퀴즈')); },
  confmix: () => start(C.shuffle(confs.flatMap(t => t.qs)).slice(0, 10).map(gramQ), T('ملتے جلتے الفاظ', '헷갈리는 말')),
  topicQ: (v, k) => { const t = (k === 'conf' ? confs : topics).find(x => x.id === ui.id); start(t.qs.map(gramQ), L(t.name), { lid: (k === 'conf' ? 'c:' : 'q:') + t.id }); },
  pat: v => { const s = talks.find(x => x.id === ui.id), p = s.pats[+v]; start(p.items.map(it => prep(it, 'build')), p.t); },
  quit: () => { endTest(ui.sess); clearInterval(tmr); ui.sess = null; window.speechSynthesis?.cancel(); draw(); },
  next: () => step(), submit: () => cur().mode === 'test' ? submitTest() : submit(),
  hint: () => { const s = ui.sess; s.hint = Math.min((s.hint || 0) + 1, [...find(cur().id).head].length); draw(); },
  giveup: () => { const s = ui.sess; s.first = s.input; s.look = true; s.bad = T('کوئی بات نہیں۔', '괜찮아요.'); draw(); },
  look: v => { const it = itOf(cur()); v === it.head ? finishTest('r', T('دیکھ کر پہچان لیا۔ اگلی بار خود لکھنے کی کوشش کریں۔', '보고는 알아봤어요. 다음에는 직접 써 보세요.')) : finishTest('n', ''); },
  opt: v => { const s = ui.sess, q = cur(), it = itOf(q); if (s.done) return; if (q.mock) { if (v) s.ans[q.id] = v; window.speechSynthesis?.cancel(); s.i++; if (s.i >= s.q.length) { clearInterval(tmr); tkSave(s); } draw(); intro(); scrollTo(0, 0); return; } s.pk = v; const right = it ? (q.mode === 'pickk' ? it.head : L(it.mean)) : q.ans; finish(v === right, v); },
  pickt: v => { ui.sess.picks.push(+v); draw(); say(cur().tiles[+v]); }, unpick: v => { ui.sess.picks.splice(+v, 1); draw(); },
  buildOk: () => { const s = ui.sess, q = cur(), it = itOf(q); finish(s.picks.map(i => q.tiles[i]).join(' ') === it.s, s.picks.map(i => q.tiles[i]).join(' ')); },
  key: v => typeKey(v), kdel: () => typeKey('del'), kclr: () => typeKey('clr'), kshift: () => { ui.sess.shift = !ui.sess.shift; redrawKb(); }, prt: () => { set.ui = ru() ? 'ur' : 'ru'; saveSet(); draw(); },
  ksys: () => { set.kb = false; saveSet(); draw(); }, kapp: () => { set.kb = true; saveSet(); draw(); },
  set: (v, k) => { const num = ['goal', 'rate', 'chk', 'tkl'].includes(k); if (k === 'gaps') { if (C.PLAN[v]) set.gaps = [...C.PLAN[v]]; } else set[k] = k === 'kb' ? v === 'true' : num ? +v : v; saveSet(); draw(); },
  voice: v => { set.voice = v; saveSet(false); draw(); say('안녕하세요. 만나서 반갑습니다.'); }, try: v => say('안녕하세요. 만나서 반갑습니다.', false, v),
  backup: () => { ui.bk = btoa(unescape(encodeURIComponent(JSON.stringify({ v: 1, data, set: Object.fromEntries(SYNC.map(k => [k, set[k]])) })))); draw(); },
  copybk: async () => { try { await navigator.clipboard.writeText(ui.bk); toast(T('کاپی ہو گیا۔', '복사했어요.')); } catch { $('#bk')?.select(); toast(T('کوڈ کو دیر تک دبا کر خود کاپی کریں۔', '코드를 길게 눌러 직접 복사해 주세요.')); } }
};
addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const f = A[b.dataset.a]; if (f) f(b.dataset.v, b.dataset.k, b); });
addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'answer') A.submit(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches?.('.t,.blk')) { e.preventDefault(); e.target.click(); } });
addEventListener('toggle', e => { const k = e.target.dataset?.k; if (k) ui.open[k] = e.target.open; }, true);
addEventListener('submit', e => {
  e.preventDefault(); if (e.target.dataset.f !== 'restore') return;
  try { const o = JSON.parse(decodeURIComponent(escape(atob($('#rs').value.trim())))); if (!o?.data?.w) throw 0; data = C.merge(data, o.data); Object.assign(set, o.set || {}); save(); saveSet(); ui.bk = ''; draw(); toast(T('ریکارڈ واپس آ گیا۔', '기록을 불러왔어요.')); }
  catch { toast(T('یہ کوڈ صحیح نہیں ہے۔', '백업 코드가 올바르지 않아요.')); }
});
addEventListener('input', e => {
  const t = e.target, id = t.id;
  if (id === 'answer') { ui.sess.input = t.value; ui.sess.keys = H.keysOf(t.value); }
  else if (id === 'find' || id === 'vfind') { ui[id] = t.value; clearTimeout(A.ft); A.ft = setTimeout(() => { const p = t.selectionStart; draw(); const n = $('#' + id); n?.focus(); n?.setSelectionRange(p, p); }, 250); }
  else if (/^n[vmdcu]$/.test(id)) { const k = NUM.KINDS.some(x => x[0] === ui.nk) ? ui.nk : 'num'; ui.nv = { ...ui.nv, [k]: k === 'date' ? `${$('#nm').value}/${$('#nd').value}` : k === 'count' || k === 'floor' ? `${$('#nc').value} ${$('#nu').value}` : t.value }; $('#nres').innerHTML = numRes(k); }
  else if (id === 'tkd') { set.tkd = t.value; saveSet(); }
  else if (/^gap\d$/.test(id)) { const v = Math.max(1, Math.min(365, +t.value || 1)); set.gaps = set.gaps.map((g, i) => i === +id[3] ? v : g); saveSet(); }
});
addEventListener('change', e => { if (e.target.id === 'tkd') draw(); if (e.target.id === 'nu') e.target.dispatchEvent(new Event('input', { bubbles: true })); });
window.MM = { draw: () => draw(), T: (u, k) => T(u, k), mix: t => mix(t), ai: () => { if (window.LE) cloud.sample = LE.on() ? LE.sample : null; } };
try { if ('serviceWorker' in navigator && !window.HangeoreumNative && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}
const boot = d => { if (d?.ui) ui = { ...ui, ...d.ui, sess: null, sheet: null }; window.MM.ai(); draw(); connect(); };
try { window.claude?.hot?.snapshot?.(() => JSON.parse(JSON.stringify({ ui: { ...ui, sess: null, sheet: null, bk: '' } }))); } catch {}
if (window.claude?.hot?.ready) claude.hot.ready(boot); else boot(window.claude?.hot?.data ?? {});
}
