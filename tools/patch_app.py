# app.js를 새 화면 구성(Langeasy식 홈, TOPIK, 오답노트)으로 고친다. 한 번만 쓰는 도구.
import io, re
p = 'app/app.js'
s = io.open(p, encoding='utf-8').read()

def rep(old, new, n=1):
    global s
    assert s.count(old) == n, (s.count(old), old[:70])
    s = s.replace(old, new)

def cut(start, end, new):
    global s
    a = s.index(start); b = s.index(end, a)
    s = s[:a] + new + s[b:]

# 아이콘
rep("redo: 'M4 12a8 8 0 108-8H7M10 1L7 4l3 3' };", "redo: 'M4 12a8 8 0 108-8H7M10 1L7 4l3 3', arrow: 'M5 12h14M13 6l6 6-6 6', check: 'M5 12l5 5L20 6', search: 'M11 4a7 7 0 100 14 7 7 0 000-14zM16 16l5 5', tk: 'M6 3h9l4 4v14H6zM9 12l2 2 4-4M9 18h6' };")
rep("const HUES = [['sea',", "const HUES = [['auto', 'بنیادی', '기본', 172, .11], ['sea',")
rep("'ui', 'pr', 'kb'];", "'ui', 'pr', 'kb', 'tkl', 'tkd', 'focus'];")
rep("hue: 'sea', dark: 'auto',", "hue: 'auto', dark: 'auto', tkl: 2, tkd: '', focus: 'gen',")
rep("const fresh2 = () => { if (set.v !== 3) { set.pr = 'ro'; set.ui = 'ru'; set.v = 3; return true; } return false; };",
    "const fresh2 = () => { if (set.v === 4) return false; if (set.v !== 3) { set.pr = 'ro'; set.ui = 'ru'; } set.hue = 'auto'; set.v = 4; return true; };")

# TOPIK 자료
rep("t: ['لکھنے کا ٹیسٹ', '집중 테스트'] };", r"""t: ['لکھنے کا ٹیسٹ', '집중 테스트'], k: ['TOPIK', 'TOPIK'] };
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
const topik = parseTopik(window.TOPIK || ''), tkq = topik.flatMap(it => it.qs), tkBy = new Map(tkq.map(x => [x.id, x]));""")

# 새 단어 수 세기
rep("d.n = (d.n || 0) + 1; d[k + 'n'] = (d[k + 'n'] || 0) + 1; if (ok) d[k + 'o'] = (d[k + 'o'] || 0) + 1;",
    "d.n = (d.n || 0) + 1; d[k + 'n'] = (d[k + 'n'] || 0) + 1; if (ok) d[k + 'o'] = (d[k + 'o'] || 0) + 1; if (it?.kind === 'w' && !data.w[q.id]) d.nw = (d.nw || 0) + 1;")
rep("id: it ? q.id : q.eid || q.q,", "id: it || q.mode === 'tk' ? q.id : q.eid || q.q,")
rep("else if (ok || code === 's') data.w[id] = { b: ok ? 3 : 2, due: now, t: now, n: 1, x: 0, h: '1' };", "else if (ok || code === 's') { data.w[id] = { b: ok ? 3 : 2, due: now, t: now, n: 1, x: 0, h: '1' }; d.nw = (d.nw || 0) + 1; }")

# 새 단어 순서: 학습 목적에 맞는 테마 먼저
rep("const fresh = () => words.filter(w => !data.w[w.id]);",
    r"""const FOCUS = { kids: /^(baby|kidtalk|daycare|kinderevent|school2|childhealth|play|mart|chores)$/, tk: /^(t1|t2|testword)/ };
const fresh = () => { const l = words.filter(w => !data.w[w.id]), re = FOCUS[set.focus]; if (!re) return l; const a = l.filter(w => /^(greet|people)$/.test(w.theme)), b = l.filter(w => re.test(w.theme) && (set.focus !== 'tk' || set.tkl >= 2 || !/^t2/.test(w.theme))), got = new Set([...a, ...b]); return [...a, ...b, ...l.filter(w => !got.has(w))]; };""")
rep("const intro = () => { const q = cur(); if (!q) return; if (q.mode === 'intro' || q.mode === 'pick') say(find(q.id).head); if (q.hear) say(q.say); };",
    "const intro = () => { const q = cur(); if (!q) return; if (q.mode === 'intro' || q.mode === 'pick') say(find(q.id).head); if (q.hear) say(q.say); if (q.mode === 'tk' && tkBy.get(q.id).it.s === 'L') sayLines(tkBy.get(q.id).it.lines); };")

# 소리: 대화문은 남녀 목소리를 나눠서
rep("voices(); window.speechSynthesis?.addEventListener?.(", r"""function sayLines(lines) {
  const syn = window.speechSynthesis, vs = voices(), clean = t => t.replace(/\( ?[㉠-㉣] ?\)/g, ' ');
  if (!syn || (!vs.length && cloud.tts)) return say(lines.map(l => clean(l.t)).join(' '));
  syn.cancel(); const lady = vs.find(v => 's:' + v.name === set.voice) || vs.find(v => LADY.test(v.name)) || vs[0], man = vs.find(v => v !== lady && !LADY.test(v.name)) || lady;
  for (const l of lines) { const u = new SpeechSynthesisUtterance(clean(l.t)), m = l.who === '남', v = m ? man : lady; u.lang = 'ko-KR'; u.rate = set.rate; u.pitch = m ? (man === lady ? .55 : .9) : l.who === '여' ? 1.12 : 1; if (v) u.voice = v; syn.speak(u); }
}
voices(); window.speechSynthesis?.addEventListener?.(""")
rep("if (!cloud.sample) throw { m: T('AI کی سہولت صرف Claude میں لاگ اِن ہو کر کھولنے پر ملتی ہے۔', 'AI 기능은 Claude에 로그인한 상태로 열었을 때 쓸 수 있어요.') };",
    "if (!cloud.sample) throw { m: window.LE ? T('AI کے لیے سیٹنگ میں اپنا AI اکاؤنٹ جوڑیں۔', 'AI 기능을 쓰려면 설정에서 AI 계정을 연결해 주세요.') : T('AI کی سہولت صرف Claude میں لاگ اِن ہو کر کھولنے پر ملتی ہے۔', 'AI 기능은 Claude에 로그인한 상태로 열었을 때 쓸 수 있어요.') };")
rep("catch (e) { throw { m: {", "catch (e) { if (e?.le) throw { m: e.le }; throw { m: {")

# 단어 줄: 그림이 있으면 그림을 누르면 소리
rep("const wRow = (w, extra = '') => `<div class=\"w\">${sound(w.head)}<button",
    "const pic = w => { const a = ART.word(w); return a ? `<button class=\"pb\" data-a=\"say\" data-v=\"${esc(w.head)}\" aria-label=\"${esc(T('سنیں', '듣기'))}: ${esc(w.head)}\"><span class=\"pw\" style=\"background:${ART.bg(w.theme)}\">${a}</span><i>${ic('say')}</i></button>` : sound(w.head); };\nconst wRow = (w, extra = '') => `<div class=\"w\">${pic(w)}<button")
rep("const back = t => `<button class=\"row\" data-a=\"close\" style=\"color:var(--link)\">${ic('back', 1)}${t}</button>`;",
    "const back = t => `<button class=\"row back\" data-a=\"close\">${ic('back')}${t}</button>`;\nconst TABN = { home: ['ہوم', '홈'], han: ['ہنگل', '한글'], word: ['الفاظ', '어휘'], gram: ['قواعد', '문법'], talk: ['گفتگو', '회화'], topik: ['TOPIK', 'TOPIK'] }, tabName = () => T(...(TABN[ui.tab] || TABN.home));\nconst subject = (k, h, sub) => `<div class=\"subject\">${ART.scene(k)}<div><h1>${h}</h1>${sub ? `<small>${sub}</small>` : ''}</div></div>`;")

# 주간 기록
rep("/* 아래에서 올라오는 판 */", r"""/* 최근 7일: 막대는 영역별 문제 수, 선은 그날 처음 배운 단어 수 */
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
/* 아래에서 올라오는 판 */""")

# 판: 날짜별 기록
rep("  gl: ({ v, s }) => {", r"""  day: ({ v }) => { const d = weekData().find(x => x.key === v); return d ? `<div class="day-report"><h2>${esc(d.label)} · ${d.n} ${T('سوال', '문제')}</h2>${d.parts.map(({ k, n }) => `<p>${legend(k)}<b>${n}</b></p>`).join('')}<p><i class="trace"></i>${T('نئے سیکھے ہوئے الفاظ', '새로 학습한 어휘')}<b>${d.added}</b></p></div>` : ''; },
  gl: ({ v, s }) => {""")
rep("<div class=\"x\">${s.length > 1 ? `<button class=\"ic\" data-a=\"pop\" aria-label=\"${T('واپس', '뒤로')}\">${ic('back', 1)}</button>` : '<span></span>'}<button",
    "<div class=\"x\">${s.length > 1 ? `<button class=\"ic\" data-a=\"pop\" aria-label=\"${T('واپس', '뒤로')}\">${ic('back')}</button>` : ''}<button")

# 홈
cut("  home() {", "  han() {", r"""  home() {
    const p = plan(), n = data.d[C.day()]?.n || 0, prog = Math.min(100, pct(n, set.goal)), pool = words.filter(w => w.head.length <= 5 && !/ /.test(w.head)), day = pool[Math.floor(Date.now() / C.DAY) * 7 % pool.length] || words[0], dd = dday();
    const tile = (a, t, sym) => `<button class="shortcut" ${a}>${ART.symbol(sym)}<b>${t}</b></button>`;
    return `<div class="hero"><div class="in">${ART.vista()}<button class="plate" data-a="card" data-v="${esc(day.id)}"><small>${T('آج کا لفظ', '오늘의 단어')} ${ic('go')}</small><b class="kb ${day.head.length > 3 ? 'long' : ''}" lang="ko">${esc(day.head)}</b><i>${mix(L(day.mean).split(/[،,]/)[0])}</i></button></div></div>
    <div class="in launch"><button class="big go" data-a="today"><span class="ring ${n > 99 ? 'large' : ''}"><svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="23"/><circle cx="26" cy="26" r="23" pathLength="100" stroke-dasharray="${prog} 100"/></svg>${n}/${set.goal}</span><span>${n >= set.goal ? T('مزید پڑھیں', '더 학습하기') : n ? T('پڑھائی جاری رکھیں', '이어서 학습하기') : T('آج کی پڑھائی شروع کریں', '오늘의 학습 시작')}<small>${T(`نئے الفاظ ${p.fresh.length} · دہرائی ${p.old.length}`, `새 단어 ${p.fresh.length}개 · 복습 ${p.old.length}개`)}${dd !== null && dd >= 0 ? ` · TOPIK ${ddTxt(dd)}` : ''}</small></span>${ic('arrow')}</button></div>
    ${hanDone() < 30 && seen(words) < 30 ? `<div class="in" style="margin-top:12px"><button class="note row" style="width:100%;text-align:left" data-a="tab" data-v="han">${ART.symbol('hangul').replace('<svg', '<svg style="width:40px;height:40px;flex:none"')}<span class="sp"><b>${T('پہلے ہنگل کے حروف سیکھیں', '먼저 한글 글자를 익히세요')}</b><small style="display:block">${T('حروف، آواز اور لکھنے کی ترتیب', '글자, 소리, 쓰는 순서')}</small></span>${ic('go')}</button></div>` : ''}
    <section class="shortcuts"><div class="in"><h2>${T('فوری مشق', '바로 연습')}</h2><div class="quick">${tile('data-a="hs" data-v="snd"', T('تلفظ', '발음'), 'listen')}${tile('data-a="view" data-k="nums"', T('گنتی', '숫자'), 'nums')}${tile('data-a="kids"', T('بچے اور اسکول', '아이·학교 회화'), 'kids')}${tile('data-a="view" data-k="test"', T('لکھنے کا ٹیسٹ', '집중 테스트'), 'pen')}${tile('data-a="view" data-k="miss"', T('غلطیوں کی کاپی', '오답노트'), 'notebook')}${tile('data-a="tab" data-v="topik"', T('TOPIK تیاری', 'TOPIK 대비'), 'topik')}</div></div></section>${weekly()}`;
  },
""")

# 어휘 탭
cut("  word() {", "  theme() {", r"""  word() {
    const f = ui.find.trim(), fl = f.toLowerCase();
    const list = f ? words.filter(w => w.head.includes(f) || w.mean.ur.includes(f) || ROM(w.mean.ur).toLowerCase().includes(fl) || w.mean.ko.includes(f) || H.pron(w.head).ro.replace(/-/g, '').includes(fl)) : ui.w === 'weak' ? words.filter(w => level(w.id) === 1 || data.w[w.id]?.x > 1) : ui.w === 'star' ? words.filter(w => data.star[w.id]?.on) : null;
    const got = new Set(WG.flatMap(g => g[2])), groups = [...WG.map(([u, k, ids]) => [T(u, k), ids.map(id => themes.find(t => t.id === id)).filter(Boolean)]), [T('دیگر', '그 밖의 단어'), themes.filter(t => !got.has(t.id))]].filter(g => g[1].length);
    return `<section><div class="in stack"><div class="field">${ic('search')}<input id="find" type="search" placeholder="${T(`${words.length} الفاظ میں تلاش کریں`, `단어 ${words.length}개에서 찾기`)}" value="${esc(ui.find)}"></div>${seg('w', [['theme', T('موضوع', '테마별')], ['weak', T('کمزور الفاظ', '서툰 단어')], ['star', T('ستارے والے', '북마크')]])}
      ${list ? `<div>${list.slice(0, 80).map(w => wRow(w)).join('') || `<p class="sub" style="padding:12px 0">${f ? T('یہ لفظ نہیں ملا۔', '찾는 단어가 없어요.') : ui.w === 'star' ? T('لفظ کے کارڈ میں ستارہ دبائیں تو وہ یہاں جمع ہوں گے۔', '단어 카드에서 별표를 누르면 여기에 모여요.') : T('ابھی کوئی کمزور لفظ نہیں۔', '지금은 서툰 단어가 없어요.')}</p>`}</div>${list.length && !f ? `<button class="big" data-a="studyList">${T('ان الفاظ کی دہرائی کریں', '이 단어들 복습하기')}</button>` : ''}`
      : `<div class="pair"><button data-a="view" data-k="nums">${ART.symbol('clock')}${T('گنتی', '숫자')}${ic('go')}</button><button data-a="view" data-k="test">${ART.symbol('pen')}${T('ٹیسٹ', '집중 테스트')}${ic('go')}</button></div>${groups.map(([g, ts]) => `<h2 class="grp">${g}</h2><div class="grid">${ts.map(wTile).join('')}</div>`).join('')}`}</div></section>`;
  },
""")
rep("const romJ = j =>", r"""const WG = [['بنیادی الفاظ', '기초 단어', 'greet people family ask country food place thing ride verb adj time link body where weather colors days months'.split(' ')], ['کوریا میں زندگی', '한국 생활', 'job house money mobile health office study sos cloth fruitveg feel verb2 faith'.split(' ')], ['بچے، اسکول اور خریداری', '아이·학교·장보기', 'baby kidtalk daycare kinderevent school2 childhealth play mart chores lab'.split(' ')], ['TOPIK کے الفاظ', 'TOPIK 어휘', 't1verb t1adj t1noun t1adv t2verb t2adj t2noun t2adv testword'.split(' ')]];
const wTile = t => `<button class="th" data-a="view" data-k="theme" data-v="${t.id}">${ART.scene(t.id)}<b>${mix(L(t.name))}</b><span class="kk">${K(t.items.slice(0, 3).map(w => w.head).join(', '))}</span><span class="ft"><span class="bar"><i style="width:${pct(seen(t.items), t.items.length)}%"></i></span><small>${seen(t.items)}/${t.items.length}</small></span></button>`;
const TG = { life: 'greet shop eat ride work home bank phone clinic visa school sos'.split(' '), kids: 'kidhome kidplay daycare kcounsel kevent kidclinic kidscafe scounsel schoollife schoolnote parents'.split(' '), more: 'mart cvs lab'.split(' ') };
const ksRow = r => `<div class="st"><span><h3>${dateS(r.t)} · ${r.kind === 'full' ? T('پورا', '실전') : T('چھوٹا', '미니')}</h3><small>${T('سننا', '듣기')} ${r.l[1]}/${r.l[0]} · ${T('پڑھنا', '읽기')} ${r.r[1]}/${r.r[0]}</small></span><b>${tkScore(r.o, r.n)}</b></div>`;
const romJ = j =>""")

# 테마·회화·수업 머리
rep("${back(T('الفاظ', '단어장'))}<div class=\"row\"><h1 class=\"sp\">${mix(L(t.name))}</h1><small>${T(`${seen(t.items)}/${t.items.length} سیکھے`, `${seen(t.items)}/${t.items.length} 배움`)}</small></div>",
    "${back(tabName())}${subject(t.id, mix(L(t.name)), T(`${seen(t.items)}/${t.items.length} سیکھے`, `${seen(t.items)}/${t.items.length} 배움`))}")
rep("${back(T('الفاظ', '단어장'))}<h1>${T('کورین گنتی', '숫자 읽기')}</h1>", "${back(tabName())}${subject('nums', T('کورین گنتی', '숫자 읽기'))}")
rep("${back(T('واپس', '돌아가기'))}<h1>${T('لکھنے کا ٹیسٹ', '단어 집중 테스트')}</h1>", "${back(tabName())}${subject('test', T('لکھنے کا ٹیسٹ', '단어 집중 테스트'))}")
cut("  talk() {", "  sit() {", r"""  talk() {
    const g = TG[ui.tg] ? ui.tg : 'all', list = g === 'all' ? talks : talks.filter(s => TG[g].includes(s.id));
    const tile = s => { const it = s.pats.flatMap(p => p.items); return `<button class="th" data-a="view" data-k="sit" data-v="${s.id}">${ART.scene(s.id)}<b>${mix(L(s.name))}</b><span class="ft"><span class="bar"><i style="width:${pct(seen(it), it.length)}%"></i></span><small>${seen(it)}/${it.length}</small></span></button>`; };
    return `<section><div class="in stack"><p class="sub">${T('ایک سانچہ یاد کریں اور صرف لفظ بدلتے جائیں۔ پہلے جملہ جوڑیں، پھر سن کر دہرائیں۔', '틀 하나를 외우고 단어만 갈아 끼우세요. 먼저 문장을 조립하고, 듣고 따라 해요.')}</p>${seg('tg', [['all', T('سب', '전체')], ['life', T('روزمرہ', '생활')], ['kids', T('بچے اور اسکول', '아이·학교')], ['more', T('خریداری، لیب', '장보기·연구실')]]).replace('class="on"', 'class="on"')}<div class="grid">${list.map(tile).join('')}</div></div></section>`;
  },
""")
rep("${back(T('گفتگو', '회화'))}<h1>${mix(L(s.name))}</h1><p class=\"sub\">${mix(L(s.sub))}</p></div></section>", "${back(T('گفتگو', '회화'))}${subject(s.id, mix(L(s.name)), mix(L(s.sub)))}</div></section>")

# TOPIK, 오답노트 화면
rep("  set() {\n", r"""  topik() {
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
""")

# 설정
rep("<h3>${T('لفظ کا جواب کیسے دیں', '단어 답하는 방식')}</h3>", "<h3>${T('نئے الفاظ کی ترتیب', '새 단어 순서')}</h3>${opt('focus', [['gen', T('عام زندگی', '일반 생활')], ['kids', T('بچے اور اسکول', '육아·학교')], ['tk', T('TOPIK کی تیاری', 'TOPIK 대비')]])}<p class=\"sub\">${T('چنے ہوئے مقصد کے الفاظ \"آج کی پڑھائی\" میں پہلے آتے ہیں۔', '고른 목적에 맞는 단어가 오늘의 학습에 먼저 나와요.')}</p><h3>${T('لفظ کا جواب کیسے دیں', '단어 답하는 방식')}</h3>")
rep("    <section><div class=\"in stack\"><h2>${T('ریکارڈ کہاں محفوظ ہے', '기록 저장')}</h2>", "    ${window.LE ? `<section><div class=\"in stack\">${LE.settings()}</div></section>` : ''}<section><div class=\"in stack\"><h2>${T('ریکارڈ کہاں محفوظ ہے', '기록 저장')}</h2>")
rep("<section><div class=\"in stack\">${back(T('واپس', '돌아가기'))}<h2>${T('زبان', '화면 언어')} <small>Language</small></h2>", "<section><div class=\"in stack\"><div class=\"settings-title\"><button class=\"ic\" data-a=\"close\" aria-label=\"${T('واپس', '뒤로')}\">${ic('back')}</button><h1>${T('سیٹنگ', '설정')}</h1></div><h2>${T('زبان', '화면 언어')} <small>Language</small></h2>")
rep("${back(T('واپس', '돌아가기'))}<h1>${T('تجزیہ', '분석')}</h1><h2>", "${back(tabName())}<h1>${T('تجزیہ', '분석')}</h1><h2>")

# 입력칸 이름(검색칸과 겹치지 않게)
rep('<div id="ans" class="field"', '<div id="ans" class="ansf"')
rep('<input id="answer" class="field"', '<input id="answer" class="ansf"')

# 학습 화면
rep("<span>${Math.min(s.i + 1, s.q.length)}/${s.q.length}</span></div>`;", "<span>${Math.min(s.i + 1, s.q.length)}/${s.q.length}</span>${s.mock && q ? `<i class=\"timer\" id=\"tm\" style=\"font-style:normal\">${clock(s.end - Date.now())}</i>` : ''}</div>`;")
rep("  if (!q && s.test) {", r"""  if (!q && s.mock) {
    tkSave(s); const sc = tkScore(s.right, s.total), g = tkGrade(sc), bad = s.q.filter(x => s.ans[x.id] !== x.ans), byT = {}; for (const x of s.q) { const o = byT[x.top] ||= [0, 0, x.tn]; o[0]++; if (s.ans[x.id] === x.ans) o[1]++; }
    return `<div class="play">${top}<div class="mid in stack">${ART.langsy(g === 2 ? 'bravo' : g ? 'great' : 'rest', 'end')}<h1>${T('فرضی امتحان کا نتیجہ', '모의고사 결과')}</h1><div class="q stack"><p class="score">${sc}<small> / 200</small></p><p style="text-align:center"><b>${g ? T(`اندازہ: TOPIK ${g} درجہ`, `예상 등급: TOPIK ${g}급`) : T('اندازہ: ابھی 1 درجے (80 نمبر) سے کم', '예상: 아직 1급 기준(80점)에 못 미쳐요')}</b></p><div class="row"><span class="sp">${T('سننا', '듣기')}</span><b>${s.sec.L[1]} / ${s.sec.L[0]}</b></div><div class="row"><span class="sp">${T('پڑھنا', '읽기')}</span><b>${s.sec.R[1]} / ${s.sec.R[0]}</b></div><p class="sub">${T('یہ نمبر مشقی سوالوں سے لگایا گیا اندازہ ہے۔ اصل امتحان کا نتیجہ مختلف ہو سکتا ہے۔', '연습 문제로 계산한 예상 점수예요. 실제 시험 결과와 다를 수 있어요.')}</p></div>
      <div class="q"><h2>${T('سوال کی قسم کے حساب سے', '유형별 정답')}</h2>${Object.values(byT).map(([n, o, t]) => `<div class="st"><span><h3>${esc(t)}</h3><span class="bar"><i style="width:${pct(o, n)}%"></i></span></span><b>${o}/${n}</b></div>`).join('')}</div></div>
      <div class="act"><div class="in stack">${bad.length ? `<button class="big" data-a="tkReview">${T(`غلط ${bad.length} سوال وضاحت کے ساتھ دوبارہ`, `틀린 ${bad.length}문제 해설과 함께 다시 풀기`)}</button>` : ''}<button class="big ${bad.length ? 'alt' : ''}" data-a="quit">${T('ختم', '마치기')}</button></div></div>${sheet()}</div>`;
  }
  if (!q && s.test) {""")
rep("return `<div class=\"play\">${top}<div class=\"in mid stack\"><div class=\"q stack\"><h1>${T('ٹیسٹ کا نتیجہ', '테스트 결과')}</h1>",
    "return `<div class=\"play\">${top}<div class=\"in mid stack\">${ART.langsy(s.right === s.total ? 'bravo' : s.right * 2 >= s.total ? 'great' : 'rest', 'end')}<div class=\"q stack\"><h1>${T('ٹیسٹ کا نتیجہ', '테스트 결과')}</h1>")
rep("if (!q) return `<div class=\"play\">${top}<div class=\"in mid\" style=\"display:grid;place-items:center\"><div class=\"q stack\" style=\"text-align:center;width:100%\"><h1>${T('شاباش!', '잘했어요!')}</h1>",
    "if (!q) return `<div class=\"play\">${top}<div class=\"in mid\">${ART.langsy(s.right === s.total ? 'bravo' : s.right * 2 >= s.total ? 'great' : 'rest', 'end')}<div class=\"q stack\" style=\"text-align:center;width:100%\"><h1>${T('شاباش!', '잘했어요!')}</h1>")
rep("tag = `<div class=\"tag\"><span>${/[가-힣]/.test(s.title) && !/[\\u0600-\\u06ff]/.test(s.title) ? K(s.title) : mix(s.title)}</span><span>${q.again ? T('دوبارہ', '다시 풀기') : ''}</span></div>`",
    "title = /[가-힣]/.test(s.title) && !/[\\u0600-\\u06ff]/.test(s.title) ? K(s.title) : mix(s.title), tag = q.again ? `<div class=\"tag\"><span>${T('دوبارہ', '다시 풀기')}</span></div>` : ''")
rep("  } else {\n    const isK = !q.plain || q.pr;", r"""  } else if (q.mode === 'tk') {
    const x = tkBy.get(q.id), t0 = x.it, hear = t0.s === 'L', show = s.done && !q.mock, whole = t0.lines.map(l => l.t).join(' ');
    const lines = tapOn => t0.lines.map(l => `<p>${l.who && l.who !== '안내' ? `<b class="who">${esc(l.who)}</b>` : ''}${tapOn ? tapI(l.t, whole) : esc(l.t)}</p>`).join('');
    card = `<div class="q">${tag}${hear ? `<div class="lsn"><button class="ic" data-a="tkPlay" aria-label="${T('سنیں', '듣기')}">${ic('say')}</button><div><b>${T('سن کر جواب دیں', '듣고 답하세요')}</b><small>${T('دوبارہ سننے کے لیے بٹن دبائیں', '다시 들으려면 단추를 누르세요')}</small></div></div>` : `<div class="psg" lang="ko">${lines(!q.mock)}</div>`}
      <p class="stem" lang="ko" style="margin-top:10px">${esc(x.stem || TK[t0.type][0])}</p><small>${esc(q.tn)}<span class="lvl">${t0.lv}</span></small>
      ${show ? `<div class="fb ${s.ok ? 'ok' : ''}"><b>${s.ok ? T('صحیح!', '맞았어요!') : T('صحیح جواب: ', '정답: ') + K(x.ans)}</b><p>${B(x.why)}</p></div>${hear ? `<div class="psg" lang="ko">${lines(true)}</div>` : ''}${t0.ur ? det('tkur', T('اردو ترجمہ', '우르두어 번역'), tr(t0.ur)) : ''}` : ''}</div>`;
    act = `<div class="opts kk">${q.opts.map(o => `<button data-a="opt" data-v="${esc(o)}" ${show ? 'disabled' : ''} class="${show && o === x.ans ? 'ok' : show && o === s.pk ? 'no' : ''}">${esc(o)}</button>`).join('')}</div>${show ? `<div style="margin-top:8px">${nextB}</div>` : q.mock ? `<button class="row" style="color:var(--sub);font-size:14px;margin:6px auto 0" data-a="tkSkip">${T('چھوڑ کر آگے', '건너뛰기')}</button>` : ''}`;
  } else {
    const isK = !q.plain || q.pr;""")
rep("  return `<div class=\"play\">${top}<div class=\"in mid\">${card}</div><div class=\"act\"><div class=\"in\">${act}</div></div>${sheet()}</div>`;",
    r"""  const fin = s.done && !q.mock, helped = fin && !s.ok && (s.hint || s.tries || ['s', 'r'].includes(s.code)), mood = fin ? (s.ok ? 'great' : helped ? 'hint' : 'oh') : s.look || s.hint ? 'hint' : s.bad ? 'oh' : 'hello', res = fin ? (s.ok ? 'right' : helped ? 'assisted' : 'wrong') : '';
  const status = fin ? ic(s.ok ? 'check' : helped ? 'hint' : 'x') + (s.ok ? T('صحیح', '정답') : q.mode === 'test' && TC[s.code] ? T(...TC[s.code][0]) : T('غلط', '오답')) : title;
  return `<div class="play ${res}" data-mode="${q.mode}">${top}<div class="in mid"><div class="coach">${ART.langsy(mood, 'tp')}<span role="status">${status}</span></div>${card}</div><div class="act"><div class="in">${act}</div></div>${sheet()}</div>`;""")

# 그리기
rep("R.dir = rtl() ? 'rtl' : 'ltr'; R.dataset.hue = set.hue;", "R.dir = 'ltr'; if (set.hue === 'auto' || !set.hue) delete R.dataset.hue; else R.dataset.hue = set.hue;")
cut("    const tabs = [['home',", "  }\n  document.querySelectorAll('[data-keep]')", r"""    const page = ui.view || ui.tab, tabs = [['home', 'home'], ['han', 'han'], ['word', 'word'], ['gram', 'book'], ['talk', 'talk'], ['topik', 'tk']], on = k => ui.tab === k && !/stat|set|test|miss/.test(ui.view || '');
    app.innerHTML = `<header class="${page === 'home' ? 'sky' : ''}"><div class="in"><button class="nm" data-a="tab" data-v="home" aria-label="Langeasy Urdu">${ART.appIcon()}<b>Langeasy Urdu</b></button><button class="prt" data-a="prt" aria-label="Roman Urdu / اردو" aria-pressed="${ru()}"><span class="${ru() ? 'on' : ''}">abc</span><span class="u ${set.ui === 'ur' ? 'on' : ''}">اب</span></button><button class="ic" data-a="view" data-k="set" aria-label="${T('سیٹنگ', '설정')}">${ic('gear')}</button></div></header><main data-page="${esc(page)}">${!ui.view && /word|gram|talk|han/.test(ui.tab) ? `<h1 class="page-title in">${tabName()}</h1>` : ''}${(V[ui.view] || V[ui.tab] || V.home)()}</main><nav aria-label="menu"><div>${tabs.map(([k, i]) => `<button data-a="tab" data-v="${k}" class="${on(k) ? 'on' : ''}" ${on(k) ? 'aria-current="page"' : ''}>${ic(i)}${T(...TABN[k])}</button>`).join('')}</div></nav>${sheet()}`;
""")

# 동작
rep("  tab: v => { ui.tab = v; ui.view = null; ui.sheet = null; draw(); scrollTo(0, 0); },", r"""  tab: v => { ui.tab = v; ui.view = null; ui.sheet = null; draw(); scrollTo(0, 0); },
  hs: v => { ui.tab = 'han'; ui.hs = v; ui.view = null; draw(); scrollTo(0, 0); }, kids: () => { ui.tab = 'talk'; ui.tg = 'kids'; ui.view = null; draw(); scrollTo(0, 0); },
  dayInfo: v => open({ k: 'day', v }),
  redo: v => { const rows = errRows().filter(r => r.retry), seenId = new Set(), l = v == null ? rows.filter(r => !seenId.has(r.e.id) && seenId.add(r.e.id)).slice(0, 10) : rows.filter(r => r.i === +v); start(l.map(r => r.retry()), T('غلطیوں کی کاپی', '오답노트')); },
  tkType: v => tkRun(tkPick(tkPool().filter(it => it.type === v), 8), T(...TK[v][1])), tkMix: v => tkRun(tkPick(tkPool().filter(it => it.s === v), 10), v === 'L' ? T('TOPIK سننا', 'TOPIK 듣기') : T('TOPIK پڑھنا', 'TOPIK 읽기')),
  tkMock: v => tkMock(v), tkPlay: () => sayLines(tkBy.get(cur().id).it.lines), tkSkip: () => A.opt(''),
  tkReview: () => { const s = ui.sess; start(s.q.filter(x => s.ans[x.id] !== x.ans).map(x => tkQ(tkBy.get(x.id))), T('غلط سوال', '틀린 문제')); },
  tkWords: () => testRun(C.shuffle(words.filter(w => FOCUS.tk.test(w.theme) && !long(w))).slice(0, 20), T('TOPIK الفاظ', 'TOPIK 어휘')),""")
rep("ui.view = m[ui.view] ?? null; draw(); scrollTo(0, 0); },", "ui.view = null; draw(); scrollTo(0, 0); },")
rep("start([...p.old.flatMap(it => [prep(it, modeOf(it))]), ...p.fresh.flatMap(wordQ)], T('آج کی پڑھائی', '오늘의 학습')); },",
    "start([...p.old.flatMap(it => [prep(it, modeOf(it))]), ...p.fresh.flatMap(wordQ), ...(set.focus === 'tk' ? tkPick(tkPool(), 3).flatMap(it => it.qs.map(x => tkQ(x))) : [])], T('آج کی پڑھائی', '오늘의 학습')); },")
rep("  quit: () => { endTest(ui.sess); ui.sess = null;", "  quit: () => { endTest(ui.sess); clearInterval(tmr); ui.sess = null;")
rep("  opt: v => { const s = ui.sess, q = cur(), it = itOf(q); if (s.done) return; s.pk = v;",
    "  opt: v => { const s = ui.sess, q = cur(), it = itOf(q); if (s.done) return; if (q.mock) { if (v) s.ans[q.id] = v; window.speechSynthesis?.cancel(); s.i++; if (s.i >= s.q.length) { clearInterval(tmr); tkSave(s); } draw(); intro(); scrollTo(0, 0); return; } s.pk = v;")
rep("const num = ['goal', 'rate', 'chk'].includes(k);", "const num = ['goal', 'rate', 'chk', 'tkl'].includes(k);")
rep("else if (/^gap\\d$/.test(id))", "else if (id === 'tkd') { set.tkd = t.value; saveSet(); }\n  else if (/^gap\\d$/.test(id))")
rep("addEventListener('change', e => { if (e.target.id === 'nu')", "addEventListener('change', e => { if (e.target.id === 'tkd') draw(); if (e.target.id === 'nu')")
rep("const boot = d => {", "window.MM = { draw: () => draw(), T: (u, k) => T(u, k), mix: t => mix(t), ai: () => { if (window.LE) cloud.sample = LE.on() ? LE.sample : null; } };\ntry { if ('serviceWorker' in navigator && !window.HangeoreumNative && /^https?:$/.test(location.protocol) && !/claude/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch {}\nconst boot = d => {")
io.open(p, 'w', encoding='utf-8', newline='\n').write(s)
print('ok', len(s))
