# 한걸음 content spec, part 2 (read app/SPEC.md first; all its rules still apply)

## Who the learners are now
Urdu speakers from Pakistan living in Korea long-term: many are **mothers raising young children** (daycare 어린이집, kindergarten 유치원, elementary school 초등학교) and **researchers / graduate students** (연구실, 대학원). They are beginners who can read Hangul slowly. Content must be what such a person really has to say and understand: talking to their own child in Korean, talking with teachers, reading notices from school (알림장, 가정통신문), shopping at a mart or convenience store, a kids cafe, the pediatrician, other parents at the playground, the lab.

- When the speaker is the learner and Urdu forces gender, in parenting/school/shopping content use the **feminine** form (the speaker is a mother: میں آئی ہوں، میں چاہتی ہوں). In lab/research and TOPIK content use masculine default as in SPEC.md.
- Talking to one's own small child: Korean uses 반말 (밥 먹자, 손 씻어, 이리 와). Teach it as such and say so in the tip; to teachers and staff use 해요체/합니다체. Urdu to a child: تم forms.
- Child names: 유나, 하준 (Korean kids), 자라 (Zara), 아흐메드 (Ahmed) for the learner's children. Teacher: 선생님, 담임 선생님, 원장님.
- Do not duplicate existing words or sentences. Run `node tools/heads.js` (from the project root) to print existing theme ids, talk ids and word heads; `node tools/heads.js talk` also prints every existing sentence.

## TOPIK I practice file format
TOPIK I covers level 1 and 2: 듣기 (30 questions) and 읽기 (40 questions), four choices each. **Write original questions in the style of the real question types. Never copy or paraphrase actual past exam items** (they are copyrighted); invent new content. Korean must be natural, exam-register (합니다체 in notices and narration, 해요체 in dialogues), level 1–2 vocabulary and grammar only.

```js
window.TOPIK = (window.TOPIK || '') + `
# L|type|level
@여|Korean line spoken by the woman
@남|Korean line spoken by the man
? Korean question stem (optional; omit to use the default stem of the type)
* correct choice
- wrong choice
- wrong choice
- wrong choice
= explanation ur^ko
~ Urdu translation of the script or passage
# R|type|level
> passage line (Korean). Several > lines allowed. A blank is written ( ㉠ ).
* correct choice
- wrong choice
- wrong choice
- wrong choice
= explanation ur^ko
~ Urdu translation of the passage
`;
```
- `#` starts an item. Fields: `L` listening or `R` reading, the type code (below), level `1` or `2`.
- Listening script: `@여|…` woman, `@남|…` man, `@안내|…` announcement/narration (single voice). Reading passage: `>` lines.
- One item may hold **two questions on the same script/passage** (types `lg`, `rh`): after the first question's `=` line, write another `?` line (required for the second question) and its `*`/`-`/`=` lines.
- Exactly one `*` and three `-` per question. Write the correct one first or anywhere; the app shuffles. Choices must be unambiguous: exactly one defensible answer. Wrong choices must be plausible (same topic words) but clearly wrong from the text.
- `=` explanation `ur^ko`: 1–3 short sentences in easy Urdu saying why the answer is right (quote the key Korean words in Hangul), caret, faithful Korean mirror.
- `~` one line: natural Urdu translation of the whole script/passage (speakers separated by " / "). No Korean mirror.
- Do not use the characters | ^ ` inside text. No emoji.

### Listening types (code: what is asked, default stem)
- `la` 질문에 맞는 대답 (네/아니요 or short answer). Script is ONE line, a question. Choices are 4 possible replies. Level 1.
- `lb` 이어지는 말. Script is ONE line (greeting, thanks, apology, request, phone phrase). Choices are 4 replies. Level 1.
- `lc` 여기는 어디입니까? Two-line dialogue; choices are 4 places (one word each). Level 1.
- `ld` 무엇에 대해 말하고 있습니까? Two-line dialogue; choices are 4 topic words (가족, 날씨, 취미, 직업, 시간, 값, 맛, 교통, 계획, 고향, 주말, 건강 ...). Level 1.
- `le` 들은 내용과 같은 것을 고르십시오. Dialogue of 4 lines; choices are 4 statements, one true. Level 1 or 2.
- `lf` 여자(남자)의 중심 생각을 고르십시오. Dialogue of 3–4 lines; stem must name whose main idea. Level 2.
- `lg` Long dialogue or announcement of 5–7 lines with TWO questions (e.g. 왜 전화했는지/무엇에 대한 안내인지 + 들은 내용과 같은 것). Level 2.

### Reading types
- `ra` 무엇에 대한 내용입니까? Two short sentences; choices are 4 topic words. Level 1.
- `rb` ( ㉠ )에 들어갈 말. One or two sentences with a blank testing vocabulary or grammar (particle, verb, adjective, adverb, connective ending). Level 1 or 2.
- `rc` 안내문·광고·메시지를 보고 맞지 않는 것을 고르십시오. Passage is a short notice/ticket/sign/text message in several `>` lines; choices are 4 statements, the `*` one is the one that does NOT match. Stem default says "맞지 않는 것". Level 1.
- `rd` 글의 내용과 같은 것. Three-sentence passage; 4 statements, one true. Level 1 or 2.
- `re` 글의 중심 내용. Three-sentence passage; 4 statements. Level 2.
- `rf` 순서에 맞게 배열. Passage is four `>` lines starting with (가) (나) (다) (라) in scrambled order; choices are orders such as (나)-(가)-(라)-(다). Level 2.
- `rg` 문장이 들어갈 곳. Passage of 4–5 sentences with markers ( ㉠ ) ( ㉡ ) ( ㉢ ) ( ㉣ ); the `?` stem must contain the sentence to insert; choices are ㉠ ㉡ ㉢ ㉣. Level 2.
- `rh` Longer passage (5–7 sentences) with TWO questions (blank + same content, or purpose + same content). Level 2.

Everyday themes fit the learners: family and children, school and kindergarten notices, shopping, weather, transport, hospital, hobbies, work, Korean life as a foreigner. Vary topics; no two items on the same scenario.
