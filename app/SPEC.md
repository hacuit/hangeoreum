# 한걸음 (Hangeoreum) content spec

App: Korean for Urdu speakers (Pakistan), absolute beginners who will live 1–2+ years in Korea for work or study. They cannot read Hangul at first. The owner of the app is Korean and CANNOT read Urdu, so every Urdu UI/explanation string carries a Korean mirror for review.

## Urdu style (very important)
- Simple, everyday Pakistani Urdu a factory worker or student reads easily. Short sentences. No heavy Persian/Arabic literary vocabulary, no Hindi-only words, no English when a common Urdu word exists (but common loanwords like بس، ٹیکسی، کارڈ، فون، ہسپتال are fine).
- Polite آپ forms. Where Urdu forces grammatical gender on the speaker, use masculine default.
- Urdu punctuation: ۔ ، ؟  Use Western digits 0-9. Do not use emoji. Do not use the characters | or ^ inside any text (they are field separators).
- Korean words quoted inside Urdu text stay in Hangul (no transliteration needed; the app generates pronunciation automatically).
- Translations must be natural Urdu, not word-for-word. Meaning must match the Korean exactly (politeness level too).
- `ur^ko` means: Urdu text, a caret, then a faithful Korean translation of that Urdu text (plain 해요체 or noun phrase). Korean mirror is for the owner's review, so keep it literal.

## Korean style
- Teach 해요체 as default. Example sentences: short (3–8 words), natural, beginner vocabulary, correct spacing. Standard spelling only.
- People names: 알리, 하산, 아이샤, 파티마 (learners); 민수, 지은, 김 과장님 (Koreans).

## words file
```js
window.WORDS = (window.WORDS || '') + `
# themeId|theme name ur^ko|set
head|pos|meaning ur^ko|example|example ur|note ur^note ko|pron
`;
```
- One theme header line starting with `# `. Third header field is the literal word `set` when the theme is an ordered closed set (days, months, colors...), else omit.
- `head`: the Korean word exactly as the learner should type it (verbs/adjectives in dictionary form -다). Homonyms that appear twice get `#2` appended (e.g. `눈#2`).
- `pos`: n noun, v verb, a adjective, d adverb/conjunction/determiner, e fixed expression, q question word, p pronoun. Irregulars add a suffix: `:b` ㅂ irregular (덥다, 돕다), `:d` ㄷ irregular (듣다, 걷다, 묻다), `:s` ㅅ irregular (낫다), `:h` ㅎ irregular (그렇다, 빨갛다), `:eu` for 들르다/따르다. 르 irregular and 으 dropping are detected automatically; regular verbs get no suffix.
- `meaning`: short Urdu meaning (use ، between synonyms), caret, short Korean gloss.
- `example`: one 해요체 sentence containing the word (inflected is fine). `example ur`: its Urdu translation (no Korean mirror needed).
- `note` (optional, about 40% of words): 1–2 short sentences of usage help useful to a Pakistani learner (politeness, a contrast with a similar word, a cultural point, halal relevance, an irregular change). `ur^ko`. Leave empty when nothing useful.
- `pron` (optional): only when the real pronunciation is NOT predictable by regular rules (liaison, nasalization, tensing after ㄱㄷㅂ, ㅎ rules, palatalization are automatic). Give sound spelling in Hangul, e.g. 여권 → 여꿘, 일주일 → 일쭈일, 글자 → 글짜.
- Every line must have at least 5 fields; keep empty optional fields empty (trailing separators may be dropped).

## talk file
```js
window.TALK = (window.TALK || '') + `
# id|situation name ur^ko|short description ur^ko
> pattern|pattern meaning ur^ko|tip ur^ko
Korean sentence|Urdu translation
@나|Korean sentence|Urdu translation
@speaker ur^ko|Korean sentence|Urdu translation
`;
```
- Each situation: 5 patterns (`>` line; the frame with `...` for the slot, e.g. `... 주세요`), each followed by 4–5 sentences that reuse the frame with different words. Then one realistic dialogue of 7–10 lines (`@` lines). `@나` is the learner; other speakers are `@ur label^ko label` (e.g. `@دکاندار^가게 주인`).
- Learner lines in 해요체. Other speakers may use 합니다체 (staff) or, in the workplace, short commands a boss really says (tip must explain how to understand them).
- tip: 1–2 sentences: when to use, what to swap, politeness; `ur^ko`.
- Sentences must be unique across the file.

## review list
Also write a plain text file next to your output, `review-<name>.txt`, UTF-8: one line per Urdu expression you are NOT fully sure is natural/correct, as `Urdu | 한국어 뜻 | 불확실한 이유(한국어)`. Be honest; 5–25 lines is typical.

## Self-check before finishing
Re-read your file once as a native Urdu reader and fix unnatural phrases. Check every data line's field count, that no text contains | or ^ beyond separators, backticks are not used inside, and the file parses as JavaScript (run `node -e "global.window={};require('./<file>')"` from the app folder).
