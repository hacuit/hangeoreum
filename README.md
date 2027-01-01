# 한걸음 (Hangeoreum)

우르두어 사용자를 위한 한국어 학습 모바일 웹앱.

- 한글 · 발음 · 단어 700개(32개 주제) · 문법 · 숫자 · 상황별 회화 12개
- 화면 언어: Roman Urdu(기본) / 우르두 문자 / 한국어(검토용)
- 간격 복습, 회상 시험(한글 자판 내장), 오답 분석

## 실행

`app/` 폴더를 정적 서버로 열면 됨 (예: `npx serve app`). 빌드 과정 없음.
claude.ai 아티팩트로 게시하면 사용자별 저장·AI 분석·음성이 추가로 동작하고, 그 밖의 환경에서는 브라우저 저장소만 사용함.

## 구성

- `app/` 앱 본체 (index.html, app.js, 내용 파일)
- `build_ru.py`, `ru/` Roman Urdu 사전 생성
- `smoke.js`, `smoke2.js`, `shot3.js`, `shot4.js` 360px 자동 점검 (playwright-core)
- `원어민_확인_목록.md` 원어민 확인이 필요한 우르두어 표현 목록

우르두어와 Roman Urdu 표기는 원어민 검수를 받지 않았음.
