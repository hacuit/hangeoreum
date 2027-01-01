// claude.ai 밖에서 열었을 때(설치형 APK, 일반 웹 주소)만 켜진다: 안드로이드 음성 연결, 뒤로 가기, 개인 AI 계정(API 키) 연결.
// claude.ai 아티팩트 안에서는 아무 일도 하지 않는다.
(() => {
  const N = window.HangeoreumNative; if (!N && window.claude) return;
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = (u, k) => window.MM ? window.MM.T(u, k) : k;
  const KEY = 'hangeoreum-ai', load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  let cfg = { use: '', keys: {}, models: {}, ...load() }; const keep = () => localStorage.setItem(KEY, JSON.stringify(cfg));
  if (N) {
    /* 읽어 주기: 브라우저 음성 대신 안드로이드 음성 */
    class Utter { constructor(t) { this.text = t; this.lang = ''; this.rate = 1; this.pitch = 1; this.voice = null; this.onerror = null; } }
    const tts = {
      getVoices() { try { return JSON.parse(N.voices() || '[]'); } catch { return []; } },
      speak(u) { N.speak(String(u.text || ''), u.lang || 'ko-KR', +u.rate || 1, u.voice?.name || '', +u.pitch || 1); },
      cancel() { N.stop(); }, addEventListener() {}, removeEventListener() {}
    };
    try { Object.defineProperty(window, 'speechSynthesis', { value: tts, configurable: true }); } catch { window.speechSynthesis = tts; }
    window.SpeechSynthesisUtterance = Utter;
  }
  const PV = {
    anthropic: { name: 'Claude', by: 'Anthropic', model: 'claude-opus-5-6', how: [['platform.claude.com پر اکاؤنٹ بنائیں (یہ claude.ai کی سبسکرپشن سے الگ ہے)۔', 'platform.claude.com 에 가입해요 (claude.ai 구독과는 별개의 계정이에요).'], ['Billing میں ادائیگی کا طریقہ ڈال کر کریڈٹ خریدیں۔', 'Billing에서 결제 수단을 등록하고 크레딧을 충전해요.'], ['API Keys میں Create Key دبائیں اور sk-ant- سے شروع ہونے والی key کاپی کریں۔', 'API Keys에서 Create Key를 눌러 sk-ant- 로 시작하는 키를 복사해요.']] },
    openai: { name: 'ChatGPT', by: 'OpenAI', model: 'gpt-4o-mini', how: [['platform.openai.com پر اکاؤنٹ بنائیں (یہ ChatGPT Plus سے الگ ہے)۔', 'platform.openai.com 에 가입해요 (ChatGPT Plus 구독과는 별개예요).'], ['Billing میں ادائیگی کا طریقہ ڈال کر کریڈٹ خریدیں۔', 'Billing에서 결제 수단을 등록하고 크레딧을 충전해요.'], ['API keys میں Create new secret key دبائیں اور sk- سے شروع ہونے والی key کاپی کریں۔', 'API keys에서 Create new secret key를 눌러 sk- 로 시작하는 키를 복사해요.']] },
    gemini: { name: 'Gemini', by: 'Google', model: 'gemini-2.5-flash', how: [['aistudio.google.com پر اپنے Google اکاؤنٹ سے جائیں۔', 'aistudio.google.com 에 Google 계정으로 들어가요.'], ['Get API key دبا کر key بنائیں۔ کچھ استعمال مفت ہے۔', 'Get API key를 눌러 키를 만들어요. 무료 사용량이 있어요.'], ['AIza سے شروع ہونے والی key کاپی کریں۔', 'AIza 로 시작하는 키를 복사해요.']] }
  };
  const fail = (le, code) => { const e = new Error(le); e.le = le; e.code = code; return e; };
  const msgs = p => typeof p === 'string' ? [{ role: 'user', content: p }] : p.map(m => ({ role: m.role === 'assistant' ? 'assistant' : 'user', content: String(m.content) }));
  /* 조각으로 오는 답을 한 줄씩 읽는다 */
  async function sse(res, pick, onText) {
    const rd = res.body.getReader(), dec = new TextDecoder(); let buf = '', text = '';
    for (;;) {
      const { done, value } = await rd.read(); if (done) break; buf += dec.decode(value, { stream: true });
      const lines = buf.split('\n'); buf = lines.pop();
      for (const ln of lines) { if (!ln.startsWith('data:')) continue; const d = ln.slice(5).trim(); if (!d || d === '[DONE]') continue; let j; try { j = JSON.parse(d); } catch { continue; } const t = pick(j); if (t) { text += t; onText?.({ text }); } }
    }
    return text;
  }
  const CALL = {
    async anthropic(key, model, m, onText) {
      // 빌드 과정이 없는 앱이라 SDK 대신 Messages API를 직접 부른다
      const res = await fetch('https://api.anthropic.com/v1/messages', { method: 'POST', headers: { 'content-type': 'application/json', 'x-api-key': key, 'anthropic-version': '2023-06-01', 'anthropic-dangerous-direct-browser-access': 'true' }, body: JSON.stringify({ model, max_tokens: 8000, stream: true, messages: m }) });
      if (!res.ok) throw await bad(res); let refused = false;
      const text = await sse(res, j => { if (j.type === 'message_delta' && j.delta?.stop_reason === 'refusal') refused = true; return j.type === 'content_block_delta' && j.delta?.type === 'text_delta' ? j.delta.text : ''; }, onText);
      if (refused && !text) throw fail(T('AI نے اس سوال کا جواب نہیں دیا۔', 'AI가 이 요청에는 답하지 않았어요.')); return text;
    },
    async openai(key, model, m, onText) {
      const res = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer ' + key }, body: JSON.stringify({ model, stream: true, messages: m }) });
      if (!res.ok) throw await bad(res); return sse(res, j => j.choices?.[0]?.delta?.content || '', onText);
    },
    async gemini(key, model, m, onText) {
      const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, { method: 'POST', headers: { 'content-type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: m.map(x => ({ role: x.role === 'assistant' ? 'model' : 'user', parts: [{ text: x.content }] })) }) });
      if (!res.ok) throw await bad(res); return sse(res, j => (j.candidates?.[0]?.content?.parts || []).map(p => p.text || '').join(''), onText);
    }
  };
  async function bad(res) {
    let why = ''; try { const j = await res.json(); why = j.error?.message || j.error?.status || ''; } catch {}
    if (res.status === 401 || res.status === 403) return fail(T('API key صحیح نہیں یا اجازت نہیں۔ سیٹنگ میں key دوبارہ دیکھیں۔', 'API 키가 맞지 않거나 권한이 없어요. 설정에서 키를 다시 확인해 주세요.'));
    if (res.status === 429) return fail(T('استعمال کی حد پوری ہو گئی یا کریڈٹ ختم ہے۔', '사용 한도에 닿았거나 충전한 금액이 없어요.'), 'rate_limited');
    if (res.status === 404) return fail(T('ماڈل کا نام نہیں ملا۔ سیٹنگ میں نام دیکھیں۔', '모델 이름을 찾지 못했어요. 설정에서 모델 이름을 확인해 주세요.'));
    return fail(T('AI سرور نے درخواست قبول نہیں کی۔', 'AI 서버가 요청을 받지 않았어요.') + ` (${res.status}) ${why.slice(0, 100)}`);
  }
  const active = () => PV[cfg.use] && cfg.keys[cfg.use] ? cfg.use : Object.keys(PV).find(p => cfg.keys[p]) || '';
  async function sample(prompt, opt = {}) {
    const p = active(); if (!p) throw fail(T('کوئی AI اکاؤنٹ جڑا ہوا نہیں۔ سیٹنگ میں API key ڈالیں۔', '연결된 AI 계정이 없어요. 설정의 "AI 계정 연결"에서 API 키를 넣어 주세요.'));
    let text; try { text = await CALL[p](cfg.keys[p], cfg.models[p] || PV[p].model, msgs(prompt), opt.onText); }
    catch (e) { throw e.le ? e : fail(T('AI سرور تک رسائی نہیں ہوئی۔ انٹرنیٹ دیکھیں۔', 'AI 서버에 닿지 못했어요. 인터넷 연결을 확인해 주세요.')); }
    if (!text) throw fail(T('AI نے خالی جواب بھیجا۔', 'AI가 빈 답을 보냈어요.')); return { text };
  }
  sample.json = async prompt => { const { text } = await sample(prompt), a = text.indexOf('{'), b = text.indexOf('['), i = a < 0 ? b : b < 0 ? a : Math.min(a, b), close = text[i] === '[' ? ']' : '}', j = text.lastIndexOf(close); const no = () => fail(T('AI کا جواب پڑھا نہیں جا سکا۔', 'AI 답을 읽지 못했어요.')); if (i < 0 || j < i) throw no(); try { return JSON.parse(text.slice(i, j + 1)); } catch { throw no(); } };
  if (!window.claude) window.claude = { use: n => n === 'sample' && active() ? Promise.resolve(sample) : Promise.reject(new Error('unavailable')) };
  /* 설정 화면 조각 */
  let open = '', note = '';
  function settings() {
    const on = active();
    return `<h2>${T('AI اکاؤنٹ جوڑیں', 'AI 계정 연결')}</h2><p class="sub">${on ? T(`${PV[on].name} اکاؤنٹ سے AI کی وضاحت اور غلطیوں کا تجزیہ چلتا ہے۔`, `${PV[on].name} 계정으로 AI 설명과 오답 분석을 써요.`) : T('ابھی کوئی اکاؤنٹ جڑا نہیں، اس لیے AI بند ہے۔ باقی سب کچھ ویسے ہی چلتا ہے۔', '지금은 연결된 계정이 없어서 AI 기능이 꺼져 있어요. 나머지 학습은 그대로 돼요.')} ${T('key صرف اسی فون میں محفوظ رہتی ہے، اور جتنا استعمال ہو اتنا خرچ اس کمپنی کو دینا ہوتا ہے۔', '키는 이 기기 안에만 저장되고, 쓴 만큼 각 회사에서 요금이 나와요.')}</p>
      ${Object.entries(PV).map(([p, v]) => { const has = !!cfg.keys[p], show = open === p; return `<div class="cmp" style="margin-top:8px;padding-bottom:10px"><button class="row" style="width:100%;text-align:left" data-le="open" data-v="${p}"><b style="flex:1">${v.name} <small style="font-weight:500">${v.by}</small></b><span class="bd ${has ? (on === p ? 'b3' : 'b2') : 'b0'}">${has ? (on === p ? T('چل رہا ہے', '사용 중') : T('جڑا ہوا', '연결됨')) : T('خالی', '비어 있음')}</span></button>
        ${show ? `<ol style="margin:6px 0 8px">${v.how.map(h => `<li>${window.MM ? window.MM.mix(T(...h)) : esc(h[1])}</li>`).join('')}<li>${T('نیچے پیسٹ کر کے محفوظ کریں۔', '아래 칸에 붙여 넣고 저장을 눌러요.')}</li></ol>
          <input id="le-key-${p}" type="password" dir="ltr" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${has ? T('key محفوظ ہے۔ بدلنے کے لیے نئی ڈالیں', '저장된 키가 있어요. 바꾸려면 새 키를 넣으세요') : T('API key یہاں پیسٹ کریں', 'API 키 붙여 넣기')}" aria-label="${v.name} API key">
          <input id="le-model-${p}" dir="ltr" style="margin-top:6px" autocomplete="off" autocapitalize="off" spellcheck="false" value="${esc(cfg.models[p] || PV[p].model)}" aria-label="${v.name} model"><p class="sub" style="margin:4px 0 8px">${T('نیچے والا خانہ ماڈل کا نام ہے۔', '아래 칸은 모델 이름이에요. 모델이 바뀌면 여기만 고치면 돼요.')}</p>
          <div class="row"><button class="big" data-le="save" data-v="${p}">${T('محفوظ کریں', '저장')}</button>${has ? `<button class="big alt" data-le="test" data-v="${p}">${T('جانچیں', '연결 확인')}</button><button class="big alt" style="flex:none" data-le="clear" data-v="${p}">${T('مٹائیں', '지우기')}</button>` : ''}</div>${has && on !== p ? `<button class="big alt" style="margin-top:8px" data-le="pick" data-v="${p}">${T('یہ اکاؤنٹ استعمال کریں', '이 계정으로 쓰기')}</button>` : ''}${note ? `<p class="sub" style="margin-top:8px">${esc(note)}</p>` : ''}` : ''}</div>`; }).join('')}`;
  }
  const redraw = () => window.MM?.draw();
  document.addEventListener('click', async e => {
    const b = e.target.closest?.('[data-le]'); if (!b) return; const p = b.dataset.v, a = b.dataset.le; e.stopPropagation();
    if (a === 'open') { open = open === p ? '' : p; note = ''; }
    if (a === 'save') { const k = document.getElementById('le-key-' + p).value.trim(), m = document.getElementById('le-model-' + p).value.trim(); if (k) cfg.keys[p] = k; if (m) cfg.models[p] = m; if (!cfg.keys[p]) note = T('key ڈالیں۔', '키를 넣어 주세요.'); else { if (!active() || !cfg.use) cfg.use = p; note = T('محفوظ ہو گیا۔ اب "جانچیں" دبائیں۔', '저장했어요. "연결 확인"을 눌러 보세요.'); } keep(); window.MM?.ai(); }
    if (a === 'clear') { delete cfg.keys[p]; if (cfg.use === p) cfg.use = ''; note = T('key مٹا دی گئی۔', '키를 지웠어요.'); keep(); window.MM?.ai(); }
    if (a === 'pick') { cfg.use = p; note = ''; keep(); }
    if (a === 'test') { note = T('جانچ ہو رہی ہے۔', '확인하는 중이에요.'); redraw(); try { await CALL[p](cfg.keys[p], cfg.models[p] || PV[p].model, [{ role: 'user', content: '한국어로 "연결됐어요"라고만 답하세요.' }]); note = T('جڑ گیا۔ اب AI استعمال ہو سکتا ہے۔', '연결됐어요. AI 기능을 쓸 수 있어요.'); } catch (x) { note = x.le || T('سرور تک رسائی نہیں ہوئی۔', '서버에 닿지 못했어요.'); } }
    redraw();
  }, true);
  window.LE = {
    native: !!N, settings, sample, on: () => !!active(),
    // 안드로이드의 뒤로 가기 단추
    _back() { const q = s => document.querySelector(s), b = q('.sheet [data-a=pop]') || q('.sheet [data-a=shut]') || q('.play [data-a=quit]') || q('[data-a=close]'); if (b) { b.click(); return true; } const h = q('nav [data-v=home]'); if (h && !h.classList.contains('on')) { h.click(); return true; } return false; }
  };
})();
