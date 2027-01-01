// 우르두 문자로 쓴 글을 로마자 우르두어("aap ka naam kya hai" 식)로 바꾼다. 낱말 사전은 roman-dict.js
window.ROM = (() => {
  const D = window.RU_DICT || {}, memo = new Map();
  // 사전에 없는 낱말은 글자 단위로 옮긴다(짧은 모음이 빠져 거칠다)
  const CH = { ا: 'a', آ: 'aa', ب: 'b', پ: 'p', ت: 't', ٹ: 't', ث: 's', ج: 'j', چ: 'ch', ح: 'h', خ: 'kh', د: 'd', ڈ: 'd', ذ: 'z', ر: 'r', ڑ: 'r', ز: 'z', ژ: 'zh', س: 's', ش: 'sh', ص: 's', ض: 'z', ط: 't', ظ: 'z', ع: 'a', غ: 'gh', ف: 'f', ق: 'q', ک: 'k', گ: 'g', ل: 'l', م: 'm', ن: 'n', ں: 'n', و: 'o', ہ: 'h', ھ: 'h', ء: '', ی: 'i', ے: 'e', ئ: 'i', ؤ: 'o', 'َ': 'a', 'ِ': 'i', 'ُ': 'u', 'ّ': '', 'ٰ': 'a', 'ً': 'an', '\u200c': '-' };
  const rough = w => [...w].map(c => CH[c] ?? '').join('') || w;
  const P = { '۔': '.', '،': ',', '؟': '?', '؛': ';', '٪': '%' };
  function rom(text) {
    text = String(text ?? ''); if (!/[\u0600-\u06ff]/.test(text)) return text;
    if (memo.has(text)) return memo.get(text);
    let out = text.replace(/[\u0600-\u06FF\u200c]+/g, (run, pos) => run.replace(/[^۔،؟؛٪]+|[۔،؟؛٪]/g, (w, i) => {
      if (P[w]) return P[w];
      const before = text.slice(0, pos + i).trimEnd(), after = text.slice(pos + i + w.length).trimStart(), start = !before || /[۔؟!:"“(\n]$/.test(before);
      if (w === 'میں') return start || /،$/.test(before) && /^(نے|بھی|تو|آج|کل|ابھی)/.test(after) ? 'main' : 'mein';
      if (w === 'کیا') return !start && (!after || /^[۔)]/.test(after)) ? 'kiya' : 'kya';
      if (w === 'شکر') return /^گزار/.test(after) ? 'shukar' : 'shakar';
      return D[w] ?? rough(w);
    }));
    out = out.replace(/\s+([.,?;])/g, '$1').replace(/(^|[.?!]\s+|\n)([a-z])/g, (m, a, b) => a + b.toUpperCase());
    memo.set(text, out); return out;
  }
  return rom;
})();
