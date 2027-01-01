// 화면과 무관한 계산: 자료 읽기, 한국어 답 채점, 복습 간격, 기기 간 기록 합치기
window.CORE = (() => {
  const H = HG, MIN = 60e3, DAY = 864e5;
  const GAP = [0, 10 * MIN, DAY, 3 * DAY, 7 * DAY, 16 * DAY, 40 * DAY];
  // "우르두어^한국어" 두 말로 적힌 글
  const two = s => { const i = (s || '').indexOf('^'); return i < 0 ? { ur: s || '', ko: s || '' } : { ur: s.slice(0, i), ko: s.slice(i + 1) }; };
  function parseWords(txt) {
    const themes = []; let th;
    for (const ln of txt.split('\n')) {
      if (ln.startsWith('# ')) { const f = ln.slice(2).split('|'); themes.push(th = { id: f[0].trim(), name: two(f[1]), set: (f[2] || '').trim() === 'set', items: [] }); }
      else if (ln.trim() && th) {
        const f = ln.split('|'), [pos, irr] = (f[1] || 'n').trim().split(':');
        th.items.push({ id: f[0].trim(), kind: 'w', theme: th.id, head: f[0].trim().replace(/#\d+$/, ''), pos, irr: irr || '', mean: two(f[2]), ex: (f[3] || '').trim(), exu: (f[4] || '').trim(), note: two(f[5] || ''), own: (f[6] || '').trim() });
      }
    }
    return themes;
  }
  function parseTalk(txt) {
    const out = []; let s, p;
    for (const ln of txt.split('\n')) {
      if (!ln.trim()) continue; const f = ln.replace(/^[#>@] ?/, '').split('|');
      if (ln[0] === '#') out.push(s = { id: f[0].trim(), name: two(f[1]), sub: two(f[2] || ''), pats: [], dia: [] });
      else if (ln[0] === '>') s.pats.push(p = { t: f[0].trim(), mean: two(f[1]), tip: two(f[2] || ''), items: [] });
      else if (ln[0] === '@') s.dia.push({ me: f[0].trim() === '나', who: two(f[0].trim()), s: f[1].trim(), ur: (f[2] || '').trim() });
      else if (p) p.items.push({ id: 's:' + f[0].trim(), kind: 's', s: f[0].trim(), ur: (f[1] || '').trim(), pat: p.t, sit: s.id });
    }
    return out;
  }
  // 수업과 비교: # 머리, ! 본문, = 표, + 예문, - 비교 항목, ? 문제
  function parseGram(txt, pre) {
    const out = []; let t;
    for (const ln of txt.split('\n')) {
      if (!ln.trim()) continue; const f = ln.slice(1).trim().split('|');
      if (ln[0] === '#') out.push(t = { id: f[0], k: f[1], name: two(f[2]), sub: two(f[3] || ''), body: [], tb: [], ex: [], cmp: [], qs: [] });
      else if (ln[0] === '!') t.body.push(two(ln.slice(1).trim())); else if (ln[0] === '=') t.tb.push(f.map(two)); else if (ln[0] === '+') t.ex.push({ s: f[0], ur: f[1] || '' }); else if (ln[0] === '-') t.cmp.push({ h: f[0], mean: two(f[1]), d: two(f[2]), s: f[3], ur: f[4] });
      else if (ln[0] === '?') { const id = `${pre}:${t.id}:${t.qs.length}`; t.qs.push({ id, kind: 'q', top: `${pre}:${t.id}`, tn: t.name, q: f[0], ur: f[1], ans: f[2], c: f.slice(2, -1), why: two(f.at(-1)), say: f[0].includes('___') ? f[0].replace('___', f[2].split(' / ')[0]) : /^[가-힣 ]+$/.test(f[0]) ? f[0] : '' }); }
    }
    return out;
  }
  /* 채점: 띄어쓰기와 문장부호는 보지 않는다 */
  const key = s => [...(s || '').normalize('NFC')].filter(c => H.isHan(c) || /\d/.test(c)).join('');
  const SERIES = ['ㄱㅋㄲ', 'ㄷㅌㄸ', 'ㅂㅍㅃ', 'ㅈㅊㅉ', 'ㅅㅆ'], NEARV = ['ㅐㅔ', 'ㅒㅖ', 'ㅙㅚㅞ', 'ㅓㅗ', 'ㅡㅜ', 'ㅓㅡ', 'ㅢㅣ', 'ㅕㅛ', 'ㅐㅒ', 'ㅔㅖ'];
  const pair = (l, a, b) => l.some(g => g.includes(a) && g.includes(b));
  // 한 글자씩 견주어 무엇이 다른지: j 받침, v 비슷한 모음, c 같은 계열 자음, x 다른 글자
  function sylDiff(a, b) {
    if (a === b) return ''; if (!H.isSyl(a) || !H.isSyl(b)) return 'x';
    const [c1, v1, j1] = H.split(a), [c2, v2, j2] = H.split(b); let k = '';
    if (c1 !== c2) { if (!pair(SERIES, c1, c2)) return 'x'; k += 'c'; }
    if (v1 !== v2) { if (!pair(NEARV, v1, v2)) return 'x'; k += 'v'; }
    if (j1 !== j2) k += 'j';
    return k;
  }
  function dist(a, b) {
    let r = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = n; }
    return r[b.length];
  }
  // 바른 답과 쓴 답을 맞대어, 다른 글자에 표시를 단다
  function marks(typed, ans) {
    const a = [...key(typed)], c = [...key(ans)];
    if (a.length === c.length) return { mine: a.map((ch, i) => ({ ch, k: sylDiff(ch, c[i]) })), right: c.map((ch, i) => ({ ch, k: sylDiff(a[i], ch), was: a[i] })) };
    const m = a.length, n = c.length, L = [...Array(m + 1)].map(() => Array(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) for (let j = n - 1; j >= 0; j--) L[i][j] = a[i] === c[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const mine = a.map(ch => ({ ch, k: 'x' })), right = c.map(ch => ({ ch, k: 'x' })); let i = 0, j = 0;
    while (i < m && j < n) { if (a[i] === c[j]) { mine[i].k = right[j].k = ''; i++; j++; } else if (L[i + 1][j] >= L[i][j + 1]) i++; else j++; }
    return { mine, right };
  }
  function near(typed, ans) {
    const a = key(typed), c = key(ans); if (!a || a.length < 1) return null;
    if (H.sound(a) === H.sound(c)) return { why: 'sound' };
    if (a.length === c.length) {
      const d = [...a].map((ch, i) => sylDiff(ch, c[i])), bad = d.filter(Boolean);
      if (!d.includes('x') && bad.length <= Math.max(1, Math.ceil(c.length / 2))) return { why: bad.join('') };
    }
    const ja = H.keysOf(a), jc = H.keysOf(c);
    if (c.length >= 2 && dist(ja, jc) <= (jc.length >= 9 ? 2 : 1)) return { why: 'typo' };
    return null;
  }
  // 집중 테스트 채점. code: o 맞음, s 철자만 다름, a 같은 뜻의 다른 단어, x 다름
  function test(it, typed, all) {
    if (!key(typed)) return null; const same = w => key(w.head) === key(typed);
    const twins = all.filter(w => w.id !== it.id && w.mean.ur === it.mean.ur);
    if (same(it)) return { code: 'o' };
    const tw = twins.find(same); if (tw) return { code: 'o', twin: tw.head };
    const other = all.find(w => w.id !== it.id && same(w));
    if (other) return { code: 'x', mix: other };
    const n = near(typed, it.head); if (n) return { code: 's', ...n, m: marks(typed, it.head) };
    return { code: 'x' };
  }
  const testF = h => !h ? 1 : { n: .5, r: .5, s: .75 }[h.at(-1)] || 1;
  // 간격(일): 두 번째 성공부터 다섯 단계. 첫 성공 뒤는 10분, 틀리면 5분
  const PLAN = { std: [1, 3, 7, 16, 40], tight: [1, 2, 4, 9, 21], loose: [2, 5, 12, 28, 70] };
  function wait(rec, fam, obj = 1, gaps = PLAN.std) {
    if (!rec.b) return 5 * MIN; if (rec.b === 1) return 10 * MIN;
    const f = fam === 1 ? .5 : fam === 3 && obj >= 1 ? 2 : 1;
    return Math.max(gaps[rec.b - 2] * f * obj, .5) * DAY;
  }
  function next(rec, ok, now) {
    const o = rec?.b || 0, b = ok ? Math.min(o + 1, 6) : o >= 4 ? 1 : 0;
    return { b, due: now + (ok ? GAP[b] : 5 * MIN), t: now, n: (rec?.n || 0) + 1, x: (rec?.x || 0) + (ok ? 0 : 1), h: ((rec?.h || '') + (ok ? 1 : 0)).slice(-8) };
  }
  // 최근 답안만 보고 정하는 배율: 틀릴수록 작아져 더 자주 나온다
  function factor(r) {
    const h = r.h || '', n = h.length || r.n || 0; if (n < 2) return 1;
    let a = 0, w = 0; if (h) [...h].forEach((c, i) => { const k = i + 1; w += k; a += c === '1' ? k : 0; }); else { w = r.n; a = r.n - r.x; }
    const p = a / w; return p < .55 ? .5 : p < .8 ? .75 : p === 1 && n >= 5 ? 1.3 : 1;
  }
  const blank = () => ({ w: {}, d: {}, e: [], l: {}, star: {}, rep: null, fam: {}, top: {}, chk: null, test: {}, ts: [], ks: [] });
  function merge(a, b) {
    const o = blank(); a = { ...blank(), ...a }; b = { ...blank(), ...b };
    for (const k of ['w', 'l', 'star', 'fam', 'top', 'test']) for (const id of new Set([...Object.keys(a[k]), ...Object.keys(b[k])])) {
      const x = a[k][id], y = b[k][id]; o[k][id] = !y || (x && (x.t || 0) >= (y.t || 0)) ? x : y;
    }
    for (const k of new Set([...Object.keys(a.d), ...Object.keys(b.d)])) {
      const x = a.d[k] || {}, y = b.d[k] || {}; o.d[k] = {};
      for (const f of new Set([...Object.keys(x), ...Object.keys(y)])) o.d[k][f] = Math.max(x[f] || 0, y[f] || 0);
    }
    const uniq = (l, f) => [...new Map(l.map(v => [f(v), v])).values()];
    o.e = uniq([...a.e, ...b.e], v => v.t + v.id).sort((p, q) => p.t - q.t).slice(-100);
    o.ts = uniq([...a.ts, ...b.ts], v => v.t).sort((p, q) => p.t - q.t).slice(-30);
    o.ks = uniq([...a.ks, ...b.ks], v => v.t).sort((p, q) => p.t - q.t).slice(-30);
    o.chk = (a.chk?.t || 0) >= (b.chk?.t || 0) ? a.chk : b.chk;
    o.rep = (a.rep?.t || 0) >= (b.rep?.t || 0) ? a.rep : b.rep;
    return o;
  }
  const day = (t = Date.now()) => { const d = new Date(t); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, 0)}-${String(d.getDate()).padStart(2, 0)}`; };
  const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
  return { PLAN, wait, factor, test, testF, near, marks, key, two, parseGram, parseWords, parseTalk, next, blank, merge, day, shuffle, DAY, sylDiff };
})();
