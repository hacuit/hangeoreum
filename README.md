# Langeasy Urdu (한걸음)

우르두어 사용자를 위한 한국어 학습 앱. 한국에 살면서 아이를 키우는 부모와 연구원·유학생을 주 대상으로 함.
화면 구성과 그림은 [Langeasy](https://github.com/hacuit/langeasy)의 테마를 바탕으로 함.

## 들어 있는 것

| 영역 | 내용 |
|---|---|
| 한글 | 자음·모음 40자(쓰는 순서), 글자 조합, 발음 수업 6개, 듣고 고르기, 글자 읽기 |
| 어휘 | 단어 1,235개, 51개 주제: 기초, 한국 생활, 아이·학교·장보기, TOPIK 1급·2급 |
| 문법 | 수업 15개와 퀴즈, 헷갈리는 말 비교 6개, 동사·형용사 활용표 |
| 회화 | 26개 상황, 패턴 문장 654개와 실제 대화: 생활 12개, 아이·학교 11개, 마트·편의점·연구실 3개 |
| TOPIK I | 새로 만든 연습 문제 146문항(듣기 68, 읽기 78), 유형별 연습, 시간제 모의고사(20문항·70문항), 예상 점수, 시험일 D-day, 시험 집중 모드 |
| 그 밖에 | 숫자 읽기, 뜻만 보고 쓰는 집중 테스트(한글 입력판), 간격 복습, 오답노트, 최근 7일 그래프, 기록만으로 만드는 약점 분석 |

- 화면 언어: Roman Urdu(기본) / 우르두 문자 / 한국어(검토용). 색 테마와 밝게·어둡게 선택 가능.
- TOPIK 문제는 실제 시험 유형에 맞춰 새로 쓴 연습 문제임. 실제 기출문제는 저작권이 있어 넣지 않았고, 그림 문제는 없음.
- 듣기는 기기의 한국어 음성(TTS)으로 읽어 줌. 대화문은 남녀 목소리를 나눠 읽으려 하지만, 기기에 한국어 음성이 하나뿐이면 높낮이만 달라짐.
- AI 설명·오답 분석은 선택 사항. 웹/APK에서는 설정 → "AI 계정 연결"에 본인 API 키를 넣어야 동작하고, 키는 기기 안에만 저장됨.

## 실행과 배포

빌드 과정이 없는 정적 웹앱임.

- **웹**: `app/` 폴더를 그대로 정적 호스팅(GitHub Pages 등)에 올리면 됨. `manifest.webmanifest`와 `sw.js`가 있어 홈 화면에 설치할 수 있고, 한 번 연 뒤에는 오프라인에서도 열림. 로컬 확인은 `npx serve app`.
- **Android**: `sh build-apk.sh`로 두 가지를 만듦. 둘 다 릴리스 서명, 대상 API 36, 백업 제외임.
  - 배포용(`store`): `dist/LangeasyUrdu-store.aab`(Play 스토어 등록용), `dist/LangeasyUrdu-store.apk`(같은 내용 직접 설치용). 패키지 `com.langeasy.urdu`. TOPIK 문제 파일과 TOPIK 탭·바로가기·설정이 빠짐.
  - 개인용(`full`): `dist/LangeasyUrdu-full.apk`. 패키지 `com.langeasy.urdu.full`, 앱 이름 `Langeasy Urdu+`. TOPIK 포함. 배포용과 나란히 설치됨.
  - JDK 17, Android SDK(platform 36), Gradle 8.7 필요. 서명 정보는 저장소에 넣지 않고 `LANGEASY_URDU_KEYSTORE_PROPS`가 가리키는 파일(`storeFile`, `storePassword`, `keyAlias`, `keyPassword`)에서 읽으며, 그 파일이 없으면 디버그 APK만 만듦. 새 버전을 낼 때는 `android/app/build.gradle`의 `versionCode`/`versionName`을 올림.
  - TOPIK 유무는 `topik-l.js`, `topik-r.js`가 실렸는지로 정해짐. 두 파일이 없으면 앱이 TOPIK 관련 화면을 스스로 감춤. 점검은 `node shot-store.js`.
- **스토어 등록 자료의 재료**: `store/` 폴더. 배포용 화면 1080×1920 스크린샷(`screenshot-ru-*` Roman Urdu, `screenshot-ur-*` 우르두 문자), 아이콘(`icon-512.png`, `app-icon.svg`), 마스코트(`mascot-*.svg`), 배경 그림(`vista.svg`, 색은 앱의 CSS 변수를 쓰므로 단독으로 열면 일부 색이 빠짐). 다시 만들 때는 `node tools/store_assets.js`.
- **웹 공개판**: `gh-pages` 브랜치(배포용과 같은 내용, TOPIK 없음). `sh tools/pages.sh`로 갱신함.
- **개인정보처리방침**: `app/privacy.html`(영어·한국어). 웹 공개판과 함께 게시됨.
- **claude.ai 아티팩트**: `app/`의 파일을 그대로 게시하면 계정별 저장과 Claude AI·음성이 추가로 동작함.

글꼴(Pretendard, Noto Sans Arabic 등)은 인터넷에서 받아 오므로, 오프라인 첫 실행에서는 기기 글꼴로 보임.

## 구성

- `app/` 앱 본체. `index.html`(스타일 포함), `app.js`(화면), `core.js`(복습·채점), `hangul.js`(한글·발음·활용), `art.js`(그림), `native.js`(APK 음성·AI 키), 내용 파일(`words-*`, `talk-*`, `topik-*`, `lessons.js`, `numbers.js`, `gloss.js`), Roman Urdu 사전(`roman-dict.js`)
- `app/SPEC.md`, `app/SPEC2.md` 내용 파일 형식과 우르두어 문체 기준
- `android/` WebView 래퍼, `build-apk.sh`
- `tools/` 화면·그림 생성 스크립트, `ru/`와 `build_ru.py` Roman Urdu 사전 자료
- `shot5.js` 360px 화면 전체 자동 점검(playwright-core, 설치된 Chrome 사용): `node shot5.js`
- `원어민_확인_목록.md` 원어민 확인이 필요한 우르두어 표현 목록

## 확인하지 못한 것

우르두어와 Roman Urdu 표기는 원어민 검수를 받지 않았음. 내용 속 생활 정보(예방 접종, 신고 전화, 제도 등)는 기억에 의존해 쓴 것이라 확인이 필요함. 실제 안드로이드 기기에서의 APK 동작과 음성은 확인하지 못했음.
