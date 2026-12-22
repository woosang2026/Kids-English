# ✨ 후아유 잉글리시 — 우리 가족 영어 단어장

**후(Hoo) · 아(Lia) · 유(CU)** 세 아이 이름 끝 글자를 딴 가족 영어 단어장 PWA입니다.
모르는 영어 단어에 동그라미 치고 사진을 찍어 보내면 → **3번 발음 · 맞춤 영어 동화 · A4 공부지(PDF)** 가
자동으로 쌓이는 나만의 단어장. iPhone/iPad 홈 화면에 추가해 앱처럼 씁니다.

- 라이브: https://woosang2026.github.io/Kids-English/ (`main` · `gh-pages` 동일 커밋 · GitHub Pages 경로는 저장소 이름 대소문자를 구분합니다)
- 저장소: `woosang2026/Kids-English` (Public)
- 디자인: 디즈니 동화책 60-30-10 — 60% 따뜻한 크림(`#FAF8F2`) · 30% 로열 미드나잇 블루(`#19234D` / `#26346B`) · 10% 매직 골드(`#D4A017` / `#F59E0B`)
- 기준 화면: iPhone 390×844 (`viewport-fit=cover`, `env(safe-area-inset-*)`), iPad는 520px 중앙 정렬

## 프로필 · 가족 PIN

| 프로필 | 나이 | 테마 | 초기 데이터 | 기록 변경 PIN |
|---|---|---|---|---|
| **Hoo** (후) | 초2→3 | 🔮 그래비트랙스 · 평화로운 이야기 | 1회차 41단어 (`data/hoo.json`) + MP3 + 동화 + PDF | `1111` (우상님·아내) |
| **CU** (씨유) | 초2→3 | 🤖 로보트 | 빈 상태 (Firestore에 올라오면 바로 표시) | `2222` (동생네) |
| **Lia** (리아) | 중1→2 · 중등 | ⚡ 해리포터 | 빈 상태 (Firestore에 올라오면 바로 표시) | `2222` (동생네) |

- **누구나 자유롭게 구경**: 아이디 없이 상단 프로필 칩(또는 첫 화면 카드)으로 Hoo / CU / Lia를 오가며
  단어장·3번 발음·단어 동화·PDF 저장을 모두 볼 수 있습니다.
- **기록 변경만 잠금**: 암기 완료 체크(`mastered`) · 🙈 숨기기/복원(`hiddenWords`) · ✍️ 영작 저장(`writingNotes`) · 퀴즈 결과 저장은 해당 가족의 4자리 PIN을 한 번 풀면
  기기 `localStorage`(`kidsEnglish.unlock.<id>`)에 기억되어 매번 입력하지 않습니다. 잠금 전에는
  `👀 구경 모드 (보기·듣기 가능, 기록 변경은 비번 필요)` 배지가 표시됩니다.
- 마지막으로 본 아이는 `localStorage`(`kidsEnglish.profile`)에 기억되어 다음부터 바로 열립니다.

## 파일 구성

| 경로 | 내용 |
|---|---|
| `index.html` | 앱 전체 (HTML + CSS + JS, 외부 라이브러리 없음) — 프로필 선택·단어장·💬 예문·✍️ 한 줄 영작·단어 동화·퀴즈·PIN·PDF/인쇄 |
| `manifest.json` | PWA 매니페스트 (`name`/`short_name`: 후아유 잉글리시, `display: standalone`) |
| `sw.js` | 서비스 워커 `kids-english-v4` (앱 셸·`data/*.json`·`audio/*.mp3`·`pdf/*.pdf` 오프라인 캐시, 미리 받은 MP3/PDF는 `Range` 요청에 `206 Partial Content`로 응답해 ✈️ 비행기 모드에서도 재생) |
| `apple-touch-icon.png` · `icon-192.png` · `icon-512.png` | 마법 성이 피어오르는 동화책 앱 아이콘 (180/192/512) |
| `data/hoo.json` | Hoo 1회차(2026-12-21) 데이터 — 41단어, 세션(MP3·PDF), 단어 동화(2분 43초, 스크립트) |
| `audio/hoo-vocab-2026-12-21.mp3` | 전체 3번 듣기 단어 복습 오디오 (242초 · 4:02) |
| `audio/hoo-story-2026-12-21.mp3` | 단어 동화 오디오 — 바닷가 오두막의 그래비트랙스 (163초 · 2:43) |
| `pdf/hoo-2026-12-21.pdf` | 미리 만든 A4 공부지 PDF (`downloads/english-vocab-a4-2026-12-21.pdf`와 동일, SHA-256 일치) |
| `fonts/PretendardVariable.woff2` | Pretendard 가변 폰트 (SIL OFL 1.1, `fonts/LICENSE.txt`) |
| `tools/flow_test.py` | 390×844 Playwright E2E 테스트 + 390px/iPad 스크린샷 (`tools/`는 배포 제외) |

## 기능

### 📚 단어장
- 상단 날짜 필터 칩: `📅 전체` · `12/21 (1회차)` · `12/22 (2회차)`… (세션이 1개여도 `📅 전체`와 `12/21 (1회차)`가 보임)
  - 날짜를 고르면 히어로 카드·단어 목록·`🎧 전체 3번 듣기` MP3·단어 동화 탭·📄 PDF가 그 날짜 것만 보여줍니다
  - `📅 전체`는 여러 날 누적 단어 수·⭐ 반복 단어를 보여주고, 모든 단어 카드에 작은 날짜 배지(`12/21`)가 붙습니다
- 요약 카드: 회차·제목, 총 단어 수 / ⭐ 반복 단어 / 암기 수, `⭐ fossils ×5` · `⭐ yipped ×2` 배지, 암기 진행 바
- 🎧 **전체 3번 듣기** MP3 플레이어: 재생/일시정지, 이동 바, `1.0x ↔ 0.85x` 속도, `⤓ 저장`(파일 앱에 바로 저장)
- 단어 카드: 영어 단어 · 날짜 배지(`12/21`) · 한글 발음 힌트 · 뜻 · ⭐ 반복 배지 · 고유명사 태그 · 예문 토글
- 🔊 **1탭 3번 읽기** (Web Speech API `en-US`, 천천히 3번) + 말하는 동안 버튼 표시
- ✓ 암기 완료 체크(`mastered`) — PIN 잠금 해제 후 Firestore에 자동 저장
- 🙈 **숨기기** — 완벽히 아는 단어는 카드의 `🙈 숨기기`로 목록에서 숨김(`hiddenWords`, PIN 보호 · `localStorage` · Firestore 동기화).
  필터 줄의 `🙈 숨긴 단어 N` 칩을 누르면 숨겨둔 카드만 모아 보고 `↩️ 다시 살리기`로 언제든 복원합니다.
- 필터: `전체` / `⭐ 반복 단어` / `고유명사` / `🙈 숨긴 단어`

### 💬 예문
- 하단 5탭: `📚 단어장` · `💬 예문` · `✍️ 영작` · `🎧 동화` · `✏️ 퀴즈` (390px에서 5칸 균등)
- 현재 날짜 필터에 맞춰 단어별 **영어 예문(해당 단어 하이라이트 `mark.ex-hl`) + 한국어 뜻 + 🔊 예문 듣기** 카드
- 예문 탭에도 날짜 필터 칩(`📅 전체` / `12/21 (1회차)` …)이 있어 바로 날짜를 바꿀 수 있고,
  숨긴 단어는 예문·영작 탭에서도 제외됩니다

### ✍️ 한 줄 영작
- 아이 레벨에 맞는 패턴 힌트: `Hoo`/`CU`(초2→3)는 아주 쉬운 4~6단어 한 줄 문장, `Lia`(중1→2)는 중등 기본 문장
  (예: `I found some ____ today.` / `나는 오늘 ____을 좀 찾았어요.` · `Scientists study ____ to learn about ancient life.`)
- 단어 선택 칩(41개) + `‹`/`›` 이전·다음 + **예시 문장 1줄**(기본 흐릿하게 가림, `👀 예시 보기` 토글)
- 한 줄 입력창 + `💾 저장하기` → 해당 단어 포함 여부(활용형 허용) · 대문자 시작 · 문장 끝 마침표 · 단어 수를
  칭찬/힌트 배지로 피드백 (`✨ fossils 단어가 잘 들어갔어요!` … 모두 통과 시 `🌟 완벽한 한 줄 문장이에요!`)
- 내가 쓴 한 줄 문장을 단어별로 `writingNotes`에 저장(PIN 보호 · `localStorage` · Firestore 동기화) +
  `🔊 내 문장 들어보기` TTS 재생

### 🎧 단어 동화
- `2026-12-21 · 바닷가 오두막의 그래비트랙스 (2분 43초)` 카드 + 오디오 플레이어(0.85x/1.0x) + `⤓ 저장` 버튼
- 단어장에서 고른 날짜 필터를 따라 해당 날짜 동화만 표시
- `📖 영어 본문 보기` 토글: 선생님/원어민 문단, `<short pause>` 제거, **동그라미 단어 하이라이트**
  → 초록(골드) 단어를 누르면 뜻·발음 정보 바 + 🔊 다시 듣기

### ✏️ 퀴즈
- **뜻 맞추기 4지선다** / **스펠링 빈칸**(글자 타일 + 지우기)
- `⭐ 반복 단어 먼저` 옵션(기본 켜짐 → fossils·yipped가 먼저 출제)
- 콤보 배지(🔥 2콤보~), 정답 칭찬 배지, 오답 시 정답 공개 → 결과 화면(점수·틀린 단어) → **틀린 단어만 다시 풀기**
- 퀴즈 기록(`totalCorrect`, `totalWrong`, `bestCombo`, `rounds`, `byWord`, `lastWrong`)을 Firestore에 자동 저장

### ❓ 사용법 · 👀 구경 모드 · 🔐 PIN
- 상단 `❓ 사용법`: 앱 소개(동그라미 → 사진 → 3번 발음·맞춤 동화·A4 공부지 자동 누적)와 ①②③ 사용법, 잠금 상태/다시 잠그기
- CU/Lia 빈 화면에도 같은 안내(무엇인지 + ①②③ 올리는 법)를 테마와 함께 기본 표시
- `mastered` 체크·`🙈 숨기기`/`↩️ 다시 살리기`·`✍️ 저장하기`·퀴즈 시작 시 잠겨 있으면 `🔐 수정 잠금 해제 (4자리 비번)` 모달 → 틀린 비번은 거부

### 📄 PDF 저장 · 인쇄
- 상단 `📄 PDF` → `🖨️ 인쇄 · PDF로 저장`(1탭 `window.print()`) 또는 `⤓ 저장된 PDF 바로 받기`
- 인쇄 직전 `document.title`을 `후아유잉글리시_Hoo_2026-12-21` / `후아유잉글리시_Hoo_전체`로 바꿨다가 인쇄 후 복구 → iOS/PC PDF 파일명에 닉네임·날짜 자동 반영
- `⤓ 저장된 PDF 바로 받기`의 `download` 이름: `후아유잉글리시_Hoo_2026-12-21.pdf`
- `@media print` A4 레이아웃: 맨 위와 각 페이지(단어 정리 장표 · 오늘의 영어 동화 · 빈칸 테스트지) 상단에
  **학생 닉네임 `Hoo (후 · 초2→3)` / `CU (씨유 · 초2→3)` / `Lia (리아 · 중1→2)` + 선택한 날짜**를 큰 헤더로 표시
- 🖨️ 인쇄물 ① 단어 정리 장표(41단어 표 + 고유명사) · ② 오늘의 영어 동화 본문(단어 하이라이트) ·
  ③ 빈칸 암기 테스트지(A. 뜻 쓰기 / B. 첫 글자 힌트 스펠링)
- 아이폰·아이패드: 인쇄 화면에서 두 손가락으로 벌리면 PDF로 저장 → 카톡·텔레그램·메일로 전송

### ✈️ 오프라인 (비행기 모드)
- 서비스 워커 `kids-english-v4`가 앱 셸 + `data/hoo.json` + 두 MP3 + PDF를 미리 캐시하고,
  새 MP3·PDF는 처음 재생/요청될 때 런타임 캐시에 저장
- iOS Safari `<audio>`의 `Range: bytes=…` 요청에 캐시된 전체 파일에서 `206 Partial Content`로 잘라 응답
- 오디오 카드의 `⤓ 저장` 버튼으로 파일 앱에 직접 저장 가능

## 클라우드 동기화 (Firebase Firestore REST)

`lotto-route`와 같은 Firebase 프로젝트(`our-kickers-2027-c7e88`)의 `appData/vocab_hoo`, `appData/vocab_cu`,
`appData/vocab_lia` 문서를 인증 없이 REST로 읽고 씁니다.

- **읽기 (콘텐츠 — 락교/업로더가 씀)**
  - `payload` (stringValue, JSON): `{ sessions, words, stories, meta }` — 문서에 없으면 번들 `data/hoo.json`만 사용
  - `updatedAt` (integerValue)
  - `words` 항목: `word, count, type('core'|'proper'), pronunciation_kr, meaning_kr, example_en, example_kr, note`
  - `stories` 항목: `id, date, title, subtitle, audio, script, durationText, durationSec`
  - `sessions` 항목: `id, date, session, title, book, vocabAudio, vocabAudioTitle, vocabDurationText, pdf`
  - 번들 데이터와 Firestore 콘텐츠는 합쳐집니다(단어는 `word` 키, 이야기/세션은 `id` 기준으로 Firestore가 우선)
- **읽기/쓰기 (기록 — 이 앱이 씀, PIN 잠금 해제 시에만)**
  - `progress` (stringValue, JSON): `{ ts, mastered:{word:true}, hiddenWords:{word:true}, writingNotes:{word:{text,ts}}, quiz:{ totalCorrect, totalWrong, bestCombo, rounds, byWord:{word:{c,w,last}}, lastRound, lastWrong } }`
  - `progressUpdatedAt` (integerValue)
  - 저장은 `PATCH ...?updateMask.fieldPaths=progress&updateMask.fieldPaths=progressUpdatedAt`로 두 필드만 갱신하므로
    업로더가 쓴 `payload`를 건드리지 않습니다. 새 기기에서는 타임스탬프가 더 큰 쪽(로컬/클라우드)을 채택합니다.
- **읽기/쓰기 (가벼운 일별 사용 기록 — 이 앱이 씀, PIN 불필요)**
  - 프로필별로 따로 저장해 서로 덮어쓰지 않습니다: `appData/vocab_usage_hoo`, `appData/vocab_usage_cu`, `appData/vocab_usage_lia`
  - `lastSeenAt` (stringValue, ISO 타임스탬프)
  - `days` (mapValue): KST 날짜 `YYYY-MM-DD` 키 → `{ opens: N, lastAt: "HH:MM", lastTab: "vocab|examples|writing|story|quiz", edits: N }`
    (개인정보 없음 — 프로필 키·시각·카운트만. 최근 30일치만 유지)
  - 앱 열기/프로필 선택 시 1세션 1회만 `opens`+1. 탭 이동·PIN 해제·동화/단어 재생은 `lastTab`/`lastAt`만 갱신,
    암기 체크·숨기기·영작 저장·퀴즈 풀이는 `edits`+1 (디바운스 1.5초 · 30초 쿨다운).
  - 쓰기는 `GET → 병합(max) → PATCH ...?updateMask.fieldPaths=lastSeenAt&updateMask.fieldPaths=days`.
    오프라인/오류는 조용히 무시하고 로컬(`localStorage`)에 쌓아 두었다가 다음에 동기화합니다.

## 배포

```bash
cd kids-english
git push origin main
git push origin main:gh-pages
```

두 브랜치 모두 동일 커밋이며 GitHub Pages가 `https://woosang2026.github.io/Kids-English/`로 서빙합니다.
(소문자 경로 `.../kids-english/`는 GitHub Pages에서 404입니다 — 저장소 이름이 `Kids-English`이기 때문입니다.)

## 테스트

```bash
python3 kids-english/tools/flow_test.py
```

로컬 HTTP 서버 + Firestore REST 모의 서버로 390×844 iPhone 뷰포트 E2E를 돌리고
날짜 필터(`📅 전체` ↔ `12/21`), 단어 카드 날짜 배지, PDF 파일명(`document.title`·`download`·인쇄 헤더),
오디오 `⤓ 저장` 링크, 서비스 워커 오프라인 Range `206` 재생,
5탭 바 · 🙈 숨기기/다시 살리기(PIN·localStorage·Firestore) · 💬 예문 탭(하이라이트·🔊 예문 듣기) ·
✍️ 한 줄 영작(패턴 힌트·예시 가리기·저장/피드백·🔊 내 문장 듣기·Lia 중등 힌트),
`vocab_usage_hoo/cu/lia` 일별 사용 기록(세션당 1회 opens·탭 이동/재생/퀴즈/숨기기 edits·디바운스·프로필 분리·30일 정리·
Firestore 503 오프라인 무중단)까지 확인합니다.
`downloads/kids-english-390-*.png`(390px 스크린샷), `downloads/kids-english-ipad-768-01-hoo.png`,
`downloads/kids-english-print-preview.pdf`(인쇄 레이아웃 A4 PDF)를 생성합니다.
`python3 kids-english/tools/live_check.py`는 라이브 URL을 390px로 확인하며
`downloads/kids-english-live-date-390.png`(날짜 필터 라이브 화면),
`downloads/kids-english-live-v3-examples-390.png`(💬 예문), `downloads/kids-english-live-v3-writing-390.png`(✍️ 영작)를 남깁니다.
