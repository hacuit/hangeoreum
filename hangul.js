// 한글 처리: 자모 분해·조합, 입력판 조합, 소리 변화(발음), 우르두 문자·로마자 표기, 활용, 조사
window.HG = (() => {
  const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'], JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'], JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
  const isSyl = c => c >= '가' && c <= '힣', isJamo = c => c >= 'ㄱ' && c <= 'ㅣ', isHan = c => isSyl(c) || isJamo(c);
  // 음절 → [초, 중, 종]
  const split = c => { const n = c.charCodeAt(0) - 0xac00; return [CHO[n / 588 | 0], JUNG[(n % 588) / 28 | 0], JONG[n % 28]]; };
  const join = (c, v, j = '') => String.fromCharCode(0xac00 + CHO.indexOf(c) * 588 + JUNG.indexOf(v) * 28 + JONG.indexOf(j));
  const hasJong = w => { const c = [...w].filter(isSyl).at(-1); return !!c && !!split(c)[2]; };
  const lastJong = w => { const c = [...w].filter(isSyl).at(-1); return c ? split(c)[2] : ''; };

  /* 입력판: 누른 자모 열을 글자로 조합 */
  const VV = { ㅗㅏ: 'ㅘ', ㅗㅐ: 'ㅙ', ㅗㅣ: 'ㅚ', ㅜㅓ: 'ㅝ', ㅜㅔ: 'ㅞ', ㅜㅣ: 'ㅟ', ㅡㅣ: 'ㅢ' };
  const JJ = { ㄱㅅ: 'ㄳ', ㄴㅈ: 'ㄵ', ㄴㅎ: 'ㄶ', ㄹㄱ: 'ㄺ', ㄹㅁ: 'ㄻ', ㄹㅂ: 'ㄼ', ㄹㅅ: 'ㄽ', ㄹㅌ: 'ㄾ', ㄹㅍ: 'ㄿ', ㄹㅎ: 'ㅀ', ㅂㅅ: 'ㅄ' };
  const JS = Object.fromEntries(Object.entries(JJ).map(([k, v]) => [v, [k[0], k[1]]]));
  const isV = c => JUNG.includes(c), isC = c => CHO.includes(c);
  function compose(keys) {
    let out = '', c = '', v = '', j = '';
    const flush = () => { out += c && v ? join(c, v, j) : c + v; c = v = j = ''; };
    for (const k of keys) {
      if (isC(k)) {
        if (c && v && !j && JONG.includes(k)) j = k;
        else if (j && JJ[j + k]) j = JJ[j + k];
        else { flush(); c = k; }
      } else if (isV(k)) {
        if (j) { const [a, b] = JS[j] || ['', j]; j = a; flush(); c = b; v = k; }
        else if (v && VV[v + k]) v = VV[v + k];
        else if (c && !v) v = k;
        else { flush(); v = k; }
      } else { flush(); out += k; }
    }
    flush(); return out;
  }
  // 글자열을 자모 열로(시스템 자판으로 친 글자를 입력판 상태로 되돌릴 때)
  const VS = Object.fromEntries(Object.entries(VV).map(([k, v]) => [v, [k[0], k[1]]]));
  const keysOf = s => [...s].flatMap(ch => isSyl(ch) ? (([c, v, j]) => [c, ...(VS[v] || [v]), ...(j ? JS[j] || [j] : [])])(split(ch)) : VS[ch] || JS[ch] || [ch]);

  /* 소리 변화: 글자 → 실제 소리(한글로 적은 발음) */
  const REP = { ㄱ: 'ㄱ', ㄲ: 'ㄱ', ㅋ: 'ㄱ', ㄳ: 'ㄱ', ㄺ: 'ㄱ', ㄴ: 'ㄴ', ㄵ: 'ㄴ', ㄶ: 'ㄴ', ㄷ: 'ㄷ', ㅅ: 'ㄷ', ㅆ: 'ㄷ', ㅈ: 'ㄷ', ㅊ: 'ㄷ', ㅌ: 'ㄷ', ㅎ: 'ㄷ', ㄹ: 'ㄹ', ㄼ: 'ㄹ', ㄽ: 'ㄹ', ㄾ: 'ㄹ', ㅀ: 'ㄹ', ㅁ: 'ㅁ', ㄻ: 'ㅁ', ㅂ: 'ㅂ', ㅍ: 'ㅂ', ㅄ: 'ㅂ', ㄿ: 'ㅂ', ㅇ: 'ㅇ' };
  const ASP = { ㄱ: 'ㅋ', ㄷ: 'ㅌ', ㅂ: 'ㅍ', ㅈ: 'ㅊ' }, TEN = { ㄱ: 'ㄲ', ㄷ: 'ㄸ', ㅂ: 'ㅃ', ㅅ: 'ㅆ', ㅈ: 'ㅉ' };
  // 규칙으로 알 수 없는 발음은 미리 소리대로 바꿔 둔다
  const FIX = [[/([가-힣]) (거예요|거야|겁니다|게요|수 (있|없))/g, (m, a, b) => split(a)[2] === 'ㄹ' ? a + ' ' + ({ 거: '꺼', 게: '께', 수: '쑤' }[b[0]]) + b.slice(1) : m], [/못 해/g, '모 태'], [/못 했/g, '모 탰'], [/못 하/g, '모 타'], [/십육/g, '심뉵'], [/열여/g, '열려'], [/여덟/g, '여덜'], [/맛없/g, '마덥'], [/첫인/g, '처딘'], [/몇 월/g, '며 둴'], [/몇 인/g, '며 딘'], [/무슨 일/g, '무슨 닐'], [/할 일/g, '할 릴'], [/한국 음식/g, '한구 금식'], [/한국말/g, '한궁말']];
  function sound(text, own) {
    let t = own || text; if (!own) for (const [a, b] of FIX) t = t.replace(a, b);
    const ch = [...t].map(c => isSyl(c) ? split(c) : c), syl = i => Array.isArray(ch[i]) ? ch[i] : null;
    const nextI = i => { let k = i + 1; if (ch[k] === ' ') k++; return syl(k) ? k : -1; };
    for (let i = 0; i < ch.length; i++) {
      const a = syl(i); if (!a) continue;
      if (a[1] === 'ㅢ' && a[0] !== 'ㅇ') a[1] = 'ㅣ'; else if (a[1] === 'ㅢ' && syl(i - 1)) a[1] = 'ㅣ';
      const k = nextI(i), b = k < 0 ? null : ch[k], gap = k > i + 1; let j = a[2];
      if (!b) { a[2] = REP[j] || ''; continue; }
      if (j && !gap) {
        // ㅎ 받침: 거센소리로 합치거나 사라진다
        if ('ㅎㄶㅀ'.includes(j)) {
          const rest = { ㅎ: '', ㄶ: 'ㄴ', ㅀ: 'ㄹ' }[j];
          if (ASP[b[0]]) { b[0] = ASP[b[0]]; j = a[2] = rest; }
          else if (b[0] === 'ㅅ') { b[0] = 'ㅆ'; j = a[2] = rest; }
          else if (b[0] === 'ㅇ' || b[0] === 'ㄴ') { j = a[2] = rest; if (j === '' && b[0] === 'ㄴ') j = a[2] = 'ㄴ'; }
        }
        // 연음과 구개음화
        if (j && j !== 'ㅇ' && b[0] === 'ㅇ') {
          const [p, q] = JS[j] || ['', j]; let on = q;
          if (b[1] === 'ㅣ' && (q === 'ㄷ' || q === 'ㅌ')) on = q === 'ㄷ' ? 'ㅈ' : 'ㅊ';
          b[0] = on; j = a[2] = p;
        }
      }
      if (j && b[0] === 'ㅎ' && !gap) { const r = j === 'ㅈ' ? 'ㅈ' : REP[j]; if (ASP[r] && !JS[j]) { b[0] = ASP[r]; j = a[2] = ''; } else if (JS[j] && ASP[JS[j][1]]) { b[0] = ASP[JS[j][1]]; j = a[2] = JS[j][0]; } }
      const stemT = 'ㄵㄻㄼㄾ'.includes(j) && TEN[b[0]] && b[0] !== 'ㅂ';
      j = a[2] = REP[j] || '';
      if (!j) continue;
      if (stemT) { b[0] = TEN[b[0]]; continue; }
      // 비음화, 유음화, 된소리되기
      if ('ㄱㄷㅂ'.includes(j) && 'ㄴㅁ'.includes(b[0])) a[2] = { ㄱ: 'ㅇ', ㄷ: 'ㄴ', ㅂ: 'ㅁ' }[j];
      else if ('ㄱㅂ'.includes(j) && b[0] === 'ㄹ') { a[2] = { ㄱ: 'ㅇ', ㅂ: 'ㅁ' }[j]; b[0] = 'ㄴ'; }
      else if ('ㅁㅇ'.includes(j) && b[0] === 'ㄹ') b[0] = 'ㄴ';
      else if (j === 'ㄴ' && b[0] === 'ㄹ') a[2] = 'ㄹ';
      else if (j === 'ㄹ' && b[0] === 'ㄴ') b[0] = 'ㄹ';
      else if ('ㄱㄷㅂ'.includes(j) && TEN[b[0]]) b[0] = TEN[b[0]];
    }
    return ch.map(c => Array.isArray(c) ? join(...c) : c).join('');
  }
  /* 소리(한글) → 우르두 문자 */
  const UO = { ㄱ: 'گ', ㄲ: 'ک', ㅋ: 'کھ', ㄷ: 'د', ㄸ: 'ت', ㅌ: 'تھ', ㅂ: 'ب', ㅃ: 'پ', ㅍ: 'پھ', ㅈ: 'ج', ㅉ: 'چ', ㅊ: 'چھ', ㅅ: 'س', ㅆ: 'سّ', ㄴ: 'ن', ㅁ: 'م', ㄹ: 'ر', ㅎ: 'ہ', ㅇ: '' };
  const UF = { ㄱ: 'ک', ㄴ: 'ن', ㄷ: 'ت', ㄹ: 'ل', ㅁ: 'م', ㅂ: 'پ', ㅇ: 'نگ' };
  // [받침 없을 때, 받침 있을 때, 첫소리가 없을 때 앞에 붙는 글자(받침 없음), (받침 있음)]
  const UV = { ㅏ: ['ا', 'ا', 'آ', 'آ'], ㅓ: ['َو', 'َو', 'اَو', 'اَو'], ㅗ: ['و', 'و', 'او', 'او'], ㅜ: ['ُو', 'ُو', 'اُو', 'اُو'], ㅡ: ['ُ', 'ُ', 'اُ', 'اُ'], ㅣ: ['ِی', 'ِ', 'اِی', 'اِ'], ㅐ: ['ے', 'َی', 'اے', 'اَی'], ㅔ: ['ے', 'َی', 'اے', 'اَی'], ㅑ: ['یا', 'یا', 'یا', 'یا'], ㅕ: ['یَو', 'یَو', 'یَو', 'یَو'], ㅛ: ['یو', 'یو', 'یو', 'یو'], ㅠ: ['یُو', 'یُو', 'یُو', 'یُو'], ㅒ: ['یے', 'یَی', 'یے', 'یَی'], ㅖ: ['یے', 'یَی', 'یے', 'یَی'], ㅘ: ['وا', 'وا', 'وا', 'وا'], ㅝ: ['وَو', 'وَو', 'وَو', 'وَو'], ㅙ: ['وے', 'وَی', 'وے', 'وَی'], ㅚ: ['وے', 'وَی', 'وے', 'وَی'], ㅞ: ['وے', 'وَی', 'وے', 'وَی'], ㅟ: ['وِی', 'وِ', 'وِی', 'وِ'], ㅢ: ['ُئی', 'ُئی', 'اُئی', 'اُئی'] };
  const SH = 'ㅣㅑㅕㅛㅠㅒㅖㅟ';
  function urdu(snd) {
    let prev = '';
    return [...snd].map((c, i, all) => {
      if (!isSyl(c)) { prev = ''; return isJamo(c) ? c : c === ' ' ? ' ' : c === '?' ? '؟' : c === ',' ? '،' : c === '.' ? '' : c; }
      const [o, v, j] = split(c); let on = UO[o];
      if (o === 'ㄹ' && prev === 'ㄹ') on = 'ل';
      if ((o === 'ㅅ' || o === 'ㅆ') && SH.includes(v)) on = o === 'ㅅ' ? 'ش' : 'شّ';
      const s = on + UV[v][(o === 'ㅇ' ? 2 : 0) + (j ? 1 : 0)] + (UF[j] || ''); prev = j;
      return s + (isSyl(all[i + 1] || '') ? '\u200c' : '');
    }).join('').replace(/\s+/g, ' ').trim();
  }
  /* 소리(한글) → 로마자 */
  const RO = { ㄱ: 'g', ㄲ: 'kk', ㅋ: 'k', ㄷ: 'd', ㄸ: 'tt', ㅌ: 't', ㅂ: 'b', ㅃ: 'pp', ㅍ: 'p', ㅈ: 'j', ㅉ: 'jj', ㅊ: 'ch', ㅅ: 's', ㅆ: 'ss', ㄴ: 'n', ㅁ: 'm', ㄹ: 'r', ㅎ: 'h', ㅇ: '' };
  const RV = { ㅏ: 'a', ㅐ: 'ae', ㅑ: 'ya', ㅒ: 'yae', ㅓ: 'eo', ㅔ: 'e', ㅕ: 'yeo', ㅖ: 'ye', ㅗ: 'o', ㅘ: 'wa', ㅙ: 'wae', ㅚ: 'oe', ㅛ: 'yo', ㅜ: 'u', ㅝ: 'wo', ㅞ: 'we', ㅟ: 'wi', ㅠ: 'yu', ㅡ: 'eu', ㅢ: 'ui', ㅣ: 'i' };
  const RF = { ㄱ: 'k', ㄴ: 'n', ㄷ: 't', ㄹ: 'l', ㅁ: 'm', ㅂ: 'p', ㅇ: 'ng' };
  function roman(snd) {
    let prev = '';
    return [...snd].map((c, i, all) => {
      if (!isSyl(c)) { prev = ''; return c === '.' ? '' : c; }
      const [o, v, j] = split(c), s = (o === 'ㄹ' && prev === 'ㄹ' ? 'l' : RO[o]) + RV[v] + (RF[j] || ''); prev = j;
      return s + (isSyl(all[i + 1] || '') ? '-' : '');
    }).join('').replace(/\s+/g, ' ').trim();
  }
  const pron = (text, own) => { const s = sound(text, own); return { s, ur: urdu(s), ro: roman(s), diff: s.replace(/[\s.?!,]/g, '') !== (own ? '' : text).replace(/[\s.?!,]/g, '') }; };

  /* 활용: 사전형 → 여러 모양 */
  const BO = '돕곱';  // ㅂ 불규칙 가운데 "와"가 되는 말
  function stemOf(w) { return w.replace(/다$/, ''); }
  // 아/어 형 (해요체에서 "요"를 뺀 모양)
  function aeo(w, irr) {
    const st = stemOf(w); if (st === '이') return '이에'; if (st === '아니') return '아니에';
    const head = st.slice(0, -1), [c, v, j] = split(st.at(-1));
    if (st.endsWith('하')) return head + '해';
    if (irr === 'b') return head + join(c, v) + (BO.includes(st.at(-1)) && head === '' ? '와' : '워');
    if (irr === 'd') return head + join(c, v, 'ㄹ') + ('ㅏㅗ'.includes(v) ? '아' : '어');
    if (irr === 's') return head + join(c, v) + ('ㅏㅗ'.includes(v) ? '아' : '어');
    if (irr === 'h') return head + join(c, v === 'ㅑ' ? 'ㅒ' : 'ㅐ');
    if (!j && v === 'ㅡ') {
      const pv = head ? split(head.at(-1))[1] : '';
      if (c === 'ㄹ' && irr !== 'eu' && head) { const [pc, pvv] = split(head.at(-1)); return head.slice(0, -1) + join(pc, pvv, 'ㄹ') + ('ㅏㅗ'.includes(pvv) ? '라' : '러'); }
      return head + join(c, pv && 'ㅏㅗ'.includes(pv) ? 'ㅏ' : 'ㅓ');
    }
    if (j) return st + ('ㅏㅗㅑ'.includes(v) ? '아' : '어');
    const m = { ㅏ: 'ㅏ', ㅓ: 'ㅓ', ㅗ: 'ㅘ', ㅜ: 'ㅝ', ㅣ: 'ㅕ', ㅐ: 'ㅐ', ㅔ: 'ㅔ', ㅕ: 'ㅕ', ㅚ: 'ㅙ' }[v];
    return m ? head + join(c, m) : st + '어';
  }
  // (으)로 시작하는 어미 앞의 줄기: [줄기, 받침이 있는 것처럼 "으"를 넣는가]
  function eu(w, irr) {
    const st = stemOf(w), head = st.slice(0, -1), [c, v, j] = split(st.at(-1));
    if (irr === 'b') return [head + join(c, v) + '우', false];
    if (irr === 'd') return [head + join(c, v, 'ㄹ'), true];
    if (irr === 's') return [head + join(c, v), true];
    if (irr === 'h') return [head + join(c, v), false];
    return [st, !!j && j !== 'ㄹ'];
  }
  const addJ = (s, j) => { const [c, v, o] = split(s.at(-1)); return o && o !== 'ㄹ' ? null : s.slice(0, -1) + join(c, v, j); };
  function forms(w, pos, irr) {
    const st = stemOf(w), A = aeo(w, irr), [E, u] = eu(w, irr), lj = lastJong(st), isAdj = pos === 'a', cop = st === '이' || st === '아니';
    const withJ = j => u ? E + join('ㅇ', 'ㅡ', j) : addJ(E, j);
    const noL = lj === 'ㄹ' ? st.slice(0, -1) + join(split(st.at(-1))[0], split(st.at(-1))[1]) : null;  // ㄹ 탈락 줄기
    const past = cop ? (st === '이' ? '이었어' : '아니었어') : A.slice(0, -1) + join(split(A.at(-1))[0], split(A.at(-1))[1], 'ㅆ') + '어';
    const hada = st.endsWith('하') && st.length > 1 && !isAdj, neg = hada && pos === 'v' && !/^(좋아|싫어|말|이해|시작|전화|필요|피곤|따뜻|시원|깨끗)하$/.test(st) ? st.slice(0, -1) + ' 안 해요' : '안 ' + A + '요';
    return {
      yo: A + '요', past: past + '요', fut: withJ('ㄹ') + ' 거예요', neg: cop || st === '없' || st === '모르' ? '' : st === '있' ? '없어요' : st === '알' ? '몰라요' : neg, negl: cop ? '' : st + '지 않아요',
      nida: lj === 'ㄹ' ? addJ(noL, 'ㅂ') + '니다' : lj ? st + '습니다' : addJ(st, 'ㅂ') + '니다',
      ban: cop ? (st === '이' ? '이야' : '아니야') : A, seyo: cop ? '' : (lj === 'ㄹ' ? noL : u ? E + '으' : E) + '세요',
      go: st + '고', jiman: st + '지만', seo: cop ? (st === '이' ? '이라서' : '아니라서') : A + '서', myeon: (u ? E + '으' : E) + '면',
      adn: isAdj || cop ? (lj === 'ㄹ' ? addJ(noL, 'ㄴ') : /있$|없$/.test(st) ? st + '는' : withJ('ㄴ')) : (lj === 'ㄹ' ? noL : st) + '는', A, st, fs: withJ('ㄹ')
    };
  }
  /* 조사: 받침에 따라 고른다 */
  const PT = [['은', '는'], ['이', '가'], ['을', '를'], ['에', '에'], ['에서', '에서'], ['도', '도'], ['하고', '하고'], ['으로', '로'], ['이에요', '예요']];
  const particles = w => { const j = lastJong(w); return PT.map(([a, b], i) => w + (i === 7 ? (j && j !== 'ㄹ' ? a : b) : j ? a : b)); };

  /* 쓰는 순서: 100x100 칸 안의 획 */
  const O = (x, y, r) => `M${x + r},${y} A${r},${r} 0 1 0 ${x + r - .1},${y + 1}`;
  const STROKE = {
    ㄱ: ['M22,26 H78 V84'], ㄴ: ['M24,18 V78 H82'], ㄷ: ['M22,24 H80', 'M22,24 V78 H82'], ㄹ: ['M22,20 H78 V48', 'M78,48 H22', 'M22,48 V80 H82'], ㅁ: ['M24,22 V80', 'M24,22 H78 V80', 'M24,80 H78'], ㅂ: ['M26,18 V82', 'M76,18 V82', 'M26,48 H76', 'M26,82 H76'], ㅅ: ['M50,18 Q46,56 16,84', 'M51,42 Q62,68 86,84'], ㅇ: [O(50, 50, 30)], ㅈ: ['M20,24 H80 Q62,62 18,86', 'M54,50 Q66,72 86,86'], ㅊ: ['M38,12 H62', 'M20,32 H80 Q62,66 18,88', 'M54,56 Q66,76 86,88'], ㅋ: ['M22,24 H78 V86', 'M22,52 H78'], ㅌ: ['M22,20 H80', 'M22,50 H78', 'M22,20 V80 H82'], ㅍ: ['M18,22 H82', 'M36,22 V78', 'M64,22 V78', 'M16,80 H84'], ㅎ: ['M38,12 H62', 'M20,32 H80', O(50, 64, 19)],
    ㅏ: ['M46,10 V90', 'M46,50 H80'], ㅑ: ['M44,10 V90', 'M44,36 H78', 'M44,64 H78'], ㅓ: ['M22,50 H58', 'M58,10 V90'], ㅕ: ['M22,36 H58', 'M22,64 H58', 'M58,10 V90'], ㅗ: ['M50,24 V62', 'M12,62 H88'], ㅛ: ['M34,24 V62', 'M66,24 V62', 'M12,62 H88'], ㅜ: ['M12,38 H88', 'M50,38 V86'], ㅠ: ['M12,38 H88', 'M34,38 V84', 'M66,38 V84'], ㅡ: ['M10,50 H90'], ㅣ: ['M50,10 V90']
  };
  return { CHO, JUNG, JONG, isSyl, isHan, split, join, hasJong, lastJong, compose, keysOf, sound, urdu, roman, pron, aeo, forms, particles, STROKE, JS, REP };
})();
