# 클로드 코드 작업 지시서 — 「포켓 오피스 (Pocket Office)」 1단계(PWA) 만들기

> **사용법**: 이 문서 전체를 복사해서 클로드 코드에 붙여넣으면 됩니다.
> 짝 문서: [`PRD.md`](./PRD.md) (초보자용 설계도 + 스펙)
> 기준일: 2026-12-20 · 원본 소스: `Elly-CEO/cocu-cs` **`gh-pages`** 브랜치 `war-room/`

---

## 0. 너의 역할과 목표

너는 정유정 대표(코쿠 COCU)의 개발 파트너다. 지금 라이브로 돌아가는 **「코쿠 AI 단톡방」(`https://elly-ceo.github.io/cocu-cs/war-room/`)** 을 복사해, 누구나 자기 폰에 설치해 쓰는 **「포켓 오피스 (Pocket Office)」 1단계 웹앱(PWA)** 을 **새 저장소(또는 새 폴더)** 에서 만든다.

**이번 1단계의 목표 한 줄**: 유저가 **API 키를 넣기 전에** 3D 회의실 → 내 팀원 만들기 → 체험용 봇과 단톡방 맛보기 + 임시 자동 회의록을 경험하고, *"이제 내가 만든 이 아이들한테 실제로 생명력을 불어넣어 주자!"* 라는 안내로 **1·2·3단계 API 키 튜토리얼**을 거쳐, 키를 넣는 순간 **진짜 AI가 맥락을 읽고 똑똑하게 답하는 대비**를 체감하는, **서버·비용 0원 BYOK 앱**을 완성하는 것.

**핵심 원칙 (PRD 2장)** — 이 원칙과 충돌하는 편의 기능은 만들지 않는다.
1. 대표님 API 비용 0원: 유저가 자기 API 키(BYOK)로 AI 3사에 직접 요청. 우리 서버 없음.
2. 데이터는 유저 폰에만: `localStorage`(+큰 첨부는 `IndexedDB`). 회원가입·로그인·서버 DB 없음.
3. 체험 먼저, 키 입력은 나중.
4. 기존 라이브 불가침.
5. 동화 같은 따뜻한 3D 감성 유지(차가운 다크 개발자 툴 금지).
6. 앱 이름·로고·컬러는 `config/app-meta.js` 한 파일에서.
7. 초보자 눈높이.

---

## 1. 절대 규칙 (먼저 읽어라 — 위반하면 작업 실패)

1. **`Elly-CEO/cocu-cs` 저장소의 `gh-pages` 브랜치와 그 안의 `war-room/`·`cs/`·`office/` 등을 절대 수정·삭제·푸시하지 마라.** 라이브 서비스다. 이 저장소의 `main`도 문서(`docs/war-room-app/`)만 건드린다.
2. **`Elly-CEO/ai-office-relay` 저장소와 Render의 `ai-office-relay-sg42.onrender.com` 서버를 수정·호출 테스트로 어지럽히지 마라.** (대표님 1인용 라이브 릴레이는 그대로 둔다.)
3. **`https://cocu-cs.vercel.app` CS 센터(같은 `cocu-cs` `main`의 `index.html`·`api/tickets.js`)를 건드리지 마라.**
4. 작업은 **새 저장소**에서 한다: `Elly-CEO/pocket-office-app` (공개, GitHub Pages 사용) — 저장소를 만들 권한이 없으면 **로컬 새 폴더 `pocket-office/`** 에서 완성하고, 사용자에게 "새 저장소를 만들어 달라"고 보고한다. **기존 `cocu-cs`에 앱 코드를 넣지 마라.**
5. **서버를 만들지 마라.** 회원가입, DB, API 키를 대신 보관하는 백엔드, 분석/트래킹 스크립트, 광고 SDK(1단계) 없음. (예외: 4-4의 "예외용 무저장 프록시"는 기본 비활성·빈 값.)
6. **비밀값을 코드·저장소에 넣지 마라.** 대표님의 실제 API 키, 릴레이 `RELAY_SHARED_KEY`, Google 클라이언트 ID, 실제 사업자 정보·고객 정보·소송·특허·계좌·주소·전화번호를 **공개 빌드에 넣지 않는다.**
7. **디자인 톤 가드레일**: 기본 테마는 라이브 워룸의 **밝음(따뜻한 크림 `#FAF8F3` + 골드 `#A98544`)** 을 유지한다. 3D 회의실 영상/이미지(`meeting-room-3d.*`), 둥근 카드, 동물 캐릭터 아바타, 부드러운 그림자·둥근 모서리를 계승·발전시킨다. **다크 모드 기본값·네온·차가운 회색 기업 UI·모노스페이스 중심 개발자 툴로 바꾸지 마라.** (어두움 테마는 선택 옵션으로만 유지.)
8. **앱 이름은 확정됐다**: `포켓 오피스 (Pocket Office)`. 화면·문서에 이 이름을 쓰고, 한 곳(`config/app-meta.js`)만 바꾸면 전체가 바뀌게 만든다. 이름을 임의로 새로 짓지 마라.

---

## 2. 복사할 원본 소스 (읽기 전용)

```bash
git clone --depth 1 -b gh-pages https://github.com/Elly-CEO/cocu-cs.git cocu-cs-src
# 원본은 cocu-cs-src/war-room/ 아래 4개 파일:
#   index.html            (371,205 bytes, 5,855줄)  ← 앱 본체 (HTML+CSS+JS 단일 파일)
#   config.js             (대표님 1인용 릴레이 설정 — 공개 빌드에서는 쓰지 않음)
#   meeting-room-3d.jpg   (3D 회의실 포스터)
#   meeting-room-3d.mp4   (3D 회의실 영상, 2.26MB)
```

- ⚠️ `main` 브랜치의 `war-room/index.html`(328,400 bytes)은 2026-12-07의 **구버전(비밀번호 잠금, 릴레이 없음)** 이다. **복사하지 마라.** 반드시 **`gh-pages`** 에서 복사한다.
- `gh-pages`의 `README.md`에 따르면 이 브랜치는 대표님 작업공간의 빌드 스크립트(`build.py`)가 만든 생성물이다. 우리는 이 스냅샷을 **복사 원본**으로만 쓰고, `gh-pages`에는 아무것도 쓰지 않는다.

### 2-1. `gh-pages` `war-room/index.html` 구조 지도 (2026-12-20 기준, 줄 번호는 검색용 참고)

| 줄 범위 | 내용 | 함수·상수 |
|---|---|---|
| 13–860 | `<style>` 전체 (밝음 크림·골드 테마 토큰 포함) | CSS 변수 `--bg:#FAF8F3`, `--brand:#A98544` 등 |
| 860–1272 | HTML 마크업 (사이드바·헤더·3D 회의실 스테이지·설정 서랍·가이드 모달·라이트박스·토스트) | `#meetingStage`, `#meetingRoomModal`, `#settingsDrawer`, `#guideModal`, `#wipeKeys` … |
| 1273–1583 | 데이터·상수 | `STORAGE_KEY='cocu_war_room_v1'`(1285), `AVATARS`(1303), `PROJECTS`(1309), `TEAM`(1323), `SIM_PERSONAS`(1367), `ENGINE_PRIORITY`(1384), `PROVIDERS`(1433 — Claude/GPT/Gemini의 모델·키 안내·URL·systemRole), `COCU_PRESET`(1513), `SYSTEM_BASE`(1522), `DEFAULT_SETTINGS`(1544), `state`(1558), `ui`(1566) |
| 1584–1954 | 유틸리티·첨부(이미지 축소, 텍스트 발췌, 라이트박스, 저장) | `compressImageFile`(1693), `makeAttachment`(1725), `attachmentNote`(1910) |
| 1955–2116 | 키·모델 헬퍼, 상태 저장/불러오기 | `cleanKeyValue`(1956), `keyOf`(1962), `modelOf`(1965), `saveState`(1991 — localStorage 한도 시 이미지 원본 제외 재시도), `loadState`(2025), `seedState`(2093) |
| 2118–2460 | **API 연동** (이미 BYOK) | `requestJSON`(2118), `friendlyError`(2172), `claudeHeaders`(2192 ← `anthropic-dangerous-direct-browser-access: true`), `callClaude`(2263), `openaiHeaders`(2293), `callGPT`(2318), `geminiUrl`(2356), `callGemini`(2376), `callProvider`(2411), `pingProvider`(2431) |
| 2460–2602 | 대화 이력·시스템 프롬프트·데모 응답 | `buildHistory`(2460), `buildSystemPrompt`(2509), `demoTopicFrom`(2550), `demoReply`(2557), `simReply`(2579) |
| 2603–2948 | 마크다운 렌더·메시지 말풍선 | `renderMarkdown`(2630), `messageHTML`(2756), `renderMessages`(2814) |
| 2949–3333 | 화면 렌더(헤더·사이드바·팀 줄·설정·가이드) | `renderHeader`(2981), `renderSidebar`(3010), `renderTargets`(3028), `renderTeamStrip`(3044), `renderProviderCards`(3143), `renderTeamCards`(3174), `renderGuide`(3237) |
| 3334–3641 | 메시지 추가·대상 판별·답변 생성·전송 | `addUserMessage`(3334), `addAssistantMessage`(3342), `resolveTargets`(3361), `computeReply`(3379), `deliverReply`(3444), `speak`(3456), `sendMessage`(3485), `retryMessage`(3598) |
| 3642–3725 | 웹 AI 자동 라운드(웹 3사 순차 답변) | `startRelay`(3667) — **외부 릴레이 서버와 무관한 클라이언트 기능** |
| 3734–3893 | **서기 회의록** | `buildMinutesPrompt`(3751), `localMinutes`(3770), `makeMinutes`(3846) |
| 3894–4094 | 음성 입력 | `startSpeech`(3994 Web Speech), `startRecording`(3928 MediaRecorder), `buildWhisperForm`(4059), `transcribeWithWhisper`(4068 ← OpenAI `/v1/audio/transcriptions`) |
| 4095–4494 | 회의방 관리·백업/복원·다이얼로그 | `createRoom`(4098), `buildBackup`(4183 ← **키 제외 확인됨**), `exportJSON`(4222), `buildMarkdown`(4227), `handleImportFile`(4386) |
| 4495–4556 | 설정 저장·연결 테스트 | `setKey`(4499), `runPing`(4519) |
| 4557–5263 | 이벤트 바인딩·초기화 | `bindEvents`(4663), `#wipeKeys` 핸들러(5148), `init`(5206) |
| **5264–5852** | **두 번째 `<script>` = RELAY BRIDGE (1인 전용)** | `window.COCU_RELAY_CONFIG`(config.js) 읽음 · Google Identity Services 로그인 · `/api/auth/google` · `POST /api/agent-chat/pending` · `GET /api/agent-chat/feed?limit=80` 25~28초 폴링 · `speakerKo`(pickle/jarvis2/agent-room 하드코딩) · `window.sendMessage` 가로채기(`meetingOn()`일 때 `startMeeting`) |

---

## 3. 결과물 구조 (권장: 최소 위험 경로)

5855줄 단일 파일을 한 번에 모듈로 쪼개면 회귀 버그가 나기 쉽다. **기본 권장안은 원본 `index.html`을 거의 그대로 살리고, 새 기능만 별도 파일로 분리**하는 것이다. (모듈 분리 리팩터는 3-2, 하고 싶다면 기능 완성·검증 후에만.)

### 3-1. 기본 경로 (권장) — 새 저장소 `pocket-office/`

```
pocket-office/
├─ index.html                  ← gh-pages war-room/index.html 복사본 + 최소 수정
├─ config/
│  └─ app-meta.js              ← [신규] 앱 이름·로고·컬러·링크·스토리지 키 (단일 설정 파일)
├─ src/
│  ├─ onboarding.js            ← [신규] 체험형 온보딩 (S1~S9)
│  ├─ awakening.js             ← [신규] 「생명력 불어넣기」 각성 퍼포먼스 (흐릿한 눈 ↔ 초롱초롱한 눈·뾰로롱·첫인사)
│  ├─ bot-scripts.js           ← [신규] 체험용 봇 대사 세트 + botReply()
│  ├─ external-agents.js       ← [신규] 외부 에이전트 슬롯(피클·뮤즈·키링) — 5264~5852 릴레이 브리지 대체
│  └─ meta-boot.js             ← [신규] app-meta에서 title/theme-color/아이콘/브랜드 문구 주입
├─ styles/
│  └─ onboarding.css           ← [신규] 온보딩 전용 스타일 (기존 :root 토큰 재사용)
├─ assets/
│  ├─ meeting-room-3d.jpg / .mp4  (복사)
│  ├─ theme-cozy-cabin.png / theme-bw-modern.png / theme-sf-future.png / pocket-office-siamese-squirrel.png  ← 테마·캐릭터 시안(2026-12-20, docs/war-room-app/assets/)
│  └─ logo.svg                 ← [신규] 임시 로고(이모지/간단 SVG)
├─ icons/  (192, 512, maskable 512, apple-touch 180)
├─ manifest.webmanifest        ← [신규] PWA
├─ sw.js                       ← [신규] 서비스 워커
├─ scripts/sync-meta.mjs       ← [신규, 선택] app-meta → manifest 값 동기화 검사 스크립트
├─ .nojekyll
└─ README.md                   ← 실행·배포·이름 바꾸는 법
```

`index.html` 수정 시: 원본의 `<script src="config.js"></script>`(12줄)는 **`config/app-meta.js` + `src/meta-boot.js`로 교체**하고, `</body>` 앞(원래 두 번째 스크립트 자리, 5264~5852)에 `awakening.js → bot-scripts.js → external-agents.js → onboarding.js` 로드와 서비스 워커 등록 스크립트를 넣는다. **RELAY BRIDGE 블록(5264~5852)은 통째로 제거**한다.

### 3-2. (선택) 모듈 분리 경로

기능 완성·검증 후 시간이 남으면 위 표의 줄 범위대로 `src/state.js`, `src/providers.js`, `src/prompts.js`, `src/chat.js`, `src/minutes.js`, `src/voice.js`, `src/attachments.js`, `src/backup.js`, `src/ui.js` 로 옮겨도 된다. **파일 하나 옮길 때마다 회귀 체크리스트(6장)를 통과시켜라.**

---

## 4. 작업 항목 (순서대로)

### Task 1 — 새 저장소 골격 + `config/app-meta.js` (모든 브랜딩의 단일 출처)

`config/app-meta.js`를 만들고 아래를 채운다(확정 이름, 대표님이 나중에 이 파일만 고치면 됨):

```js
/* config/app-meta.js — 앱 이름·로고·컬러 단일 설정 파일.
   이름을 바꾸기로 하면 이 파일만 수정하고 `node scripts/sync-meta.mjs`를 실행한다. */
window.POCKET_OFFICE_META = {
  id: 'pocket-office',
  name: '포켓 오피스',                 // 확정 — 화면 제목·헤더
  nameEn: 'Pocket Office',
  tagline: '직책이 있는 AI 팀과 한 방에서 회의하는 곳',
  logo: 'assets/logo.svg',
  icons: {
    icon192: 'icons/icon-192.png', icon512: 'icons/icon-512.png',
    maskable512: 'icons/maskable-512.png', apple180: 'icons/apple-touch-icon-180.png'
  },
  // 라이브 워룸의 따뜻한 크림·골드 감성 유지 (기본 밝음 테마)
  colors: {
    bg: '#FAF8F3', bgSoft: '#F4F0E7', panel: '#FFFFFF', panel2: '#FAF8F3', panel3: '#F1ECE1',
    line: '#E6DFD1', text: '#211E19', text2: '#4A453C', muted: '#8B8375',
    brand: '#A98544', brandInk: '#FFFFFF', danger: '#B9563B', warn: '#8A5B00'
  },
  theme: { default: 'light', allowDark: true },
  contactEmail: 'ceo@cocucorp.com',   // 대표님 확인 후 확정
  links: { privacy: '', terms: '' },   // 2단계 스토어 등록 전 공개 페이지 URL 채움
  android: { appId: 'com.cocu.pocketoffice', versionName: '0.1.0' }, // 2단계에서 사용
  ads: { enabled: false, admobAppId: '', bannerHome: '', bannerSettings: '' }, // 2단계 후반
  proxyBase: '',                       // 비움 = 각 AI사에 직접 호출(기본). 예외용 무저장 프록시만 넣음
  storageKey: 'pocket_office_v1',       // localStorage 키
  legacyStorageKeys: ['cocu_war_room_v1'], // 대표님 기기 1회 이관용(선택)
  // 외부 에이전트 슬롯 기본 정의 (연결 정보는 state.settings.external에 저장)
  externalSlots: [
    { id: 'pickle',  name: '피클',  sourceKey: 'pickle',  character: 'j1',   roleTitle: '개인 비서 · 실행총괄' },
    { id: 'muse',    name: '뮤즈',  sourceKey: 'muse',    character: 'muse', roleTitle: '막내 · 최종 교차검증(팩트체크)' },
    { id: 'keyring', name: '키링',  sourceKey: 'keyring', character: 'k1',   roleTitle: '컨시어지 · 대외지원' }
  ],
  // 동물 캐릭터 10종 (기존 8종 + 신규 샴 고양이·다람쥐)
  characters: [
    { id: 'j2',    name: '하얀 고양이' }, { id: 'claude', name: '여우' }, { id: 'j1', name: '허스키' },
    { id: 'gpt',   name: '비글' },       { id: 'gemini', name: '회색 토끼' }, { id: 'k1', name: '판다' },
    { id: 'k2',    name: '수달' },       { id: 'muse',   name: '앵무새' },
    { id: 'sham',  name: '샴 고양이' },  { id: 'squirrel',    name: '다람쥐' }
  ],
  // 캐릭터 옷(스웨터) 색 팔레트 — 한 팀 안에서 같은 동물도 색으로 구분
  sweaterColors: [
    { id: 'cream', name: '크림', hex: '#F3E7CF' }, { id: 'gold', name: '골드', hex: '#A98544' },
    { id: 'mint', name: '민트', hex: '#8FD3C0' }, { id: 'sky', name: '하늘', hex: '#8BB8E8' },
    { id: 'rose', name: '로즈', hex: '#E8A0A8' }, { id: 'lavender', name: '라벤더', hex: '#B6A2E0' },
    { id: 'charcoal', name: '차콜', hex: '#3A3A3C' }, { id: 'coral', name: '코럴', hex: '#F08A6C' }
  ],
  // 사무실 3D 테마 3종 — 기본은 따뜻한 오두막(cozy, 동화풍)
  officeThemes: [
    { id: 'cozy', name: '따뜻한 오두막', desc: '동화풍 기본 톤 · 크림·골드·나무', media: 'assets/meeting-room-3d.mp4', poster: 'assets/meeting-room-3d.jpg' },
    { id: 'mono', name: '블랙 & 화이트 모던', desc: '세련된 미니멀 오피스', media: 'assets/meeting-room-mono.mp4', poster: 'assets/meeting-room-mono.jpg' },
    { id: 'sf',   name: 'SF 홀로그램 오피스', desc: '미래형 홀로그램·우주 오피스', media: 'assets/meeting-room-sf.mp4', poster: 'assets/meeting-room-sf.jpg' }
  ]
};
```

`src/meta-boot.js`(또는 `index.html` head 인라인)에서: `document.title` 설정, `<meta name="theme-color">`, `<link rel="apple-touch-icon">`, `<link rel="manifest">`(정적 파일), 루트 CSS 변수(`--bg`, `--brand` 등)를 `META.colors`로 덮어쓰기, 화면의 앱 이름 자리에 `META.name` 주입. **화면 코드에 '포켓 오피스' 문자열을 하드코딩하지 말고 `META.name`을 쓰라.**

`scripts/sync-meta.mjs`(선택이지만 권장): `app-meta.js`를 읽어 `manifest.webmanifest`의 `name`/`short_name`/`theme_color`/`background_color`/아이콘 경로가 일치하는지 검사·갱신. 없으면 README에 "이름 변경 시 manifest도 함께 수정"이라고 적어도 됨.

### Task 2 — 공개판 de-branding (원본 `index.html`에서 제거·치환)

다음 문자열/블록을 원본에서 찾아 정리한다(검색으로 확인):

| 찾을 것 | 원본 위치(참고) | 공개판 처리 |
|---|---|---|
| `<title>코쿠 AI 단톡방</title>`, meta description | 8–10줄 | `META.name` / `META.tagline`으로 |
| `STORAGE_KEY = 'cocu_war_room_v1'` | 1285 | `META.storageKey` 사용 + `legacyStorageKeys` 1회 이관(없으면 무시) |
| `PROJECTS` (main=코쿠(COCU), hk=홍콩 K-뷰티) | 1309–1322 | `main` = "내 프로젝트"(빈 맥락, 유저 입력). `hk` 삭제. (선택) 일반 예시 프리셋 1개 "예시: 1인 쇼핑몰" — 코쿠 실제 사실 금지 |
| `TEAM` (정유정 대표님, 자비스 1·2, 키링 1·2, 뮤즈) | 1323–1360 | Task 3의 6슬롯 기본값으로 교체. CEO 표시는 "대표님(나)" 같은 일반 호칭 |
| `SIM_PERSONAS` (자비스 1·2, 키링 1·2, 뮤즈 — 코쿠 고유 문구) | 1367–1383 | 일반 직책 페르소나로 새로 작성(피클=실행·일정·비용, 뮤즈=팩트체크, 키링=조회·확인·현장 전달). "코쿠" 단어 제거 |
| `COCU_PRESET` | 1513–1521 | 삭제. `DEFAULT_SETTINGS.cocuPreset`은 `''` 또는 일반 예시로. UI의 `cocuOn`/`cocuPreset`은 "프로젝트 맥락" 토글로 이름 변경 |
| `PROVIDERS[*].systemRole` | 1433–1512 | 직책 내용은 유지하되 "이 팀의 CPO..."처럼 회사 중립적으로. "대표님" → "사용자" 또는 "나" |
| `SYSTEM_BASE`의 "대표님(정유정)", "코쿠 AI 단톡방" | 1522–1543 | 일반화. **단, 말투·분량·규칙(2~4문장, 단톡방 말투, 서로 인정·반박·보태기)은 그대로 유지** |
| `WHISPER_PROMPT` (코쿠, COCU, 홍콩 K-뷰티…) | 1299 | 일반 힌트: 예) `'회의, 안건, 일정, 견적, 정산, 마케팅'` |
| 화면 문구 "코쿠 3D 회의실", "코쿠 첫 회의", "코쿠 할 일의 우선순위…", "코쿠 맥락을 알고 답하게" | 860–1272 및 JS | `META.name` 또는 "우리 회의실" 같은 일반 문구로 |
| `renderGuide`(가이드)의 "대표님"/Netlify 안내 등 | 3237–3278 | 공개판 문구로 다시 씀: BYOK 설명, "이 앱은 AI 사용료를 받지 않아요", 키 보안, 문의 메일. **"폰에서 쓰려면 Netlify Drop" 같은 개발자용 설명은 빼고 설치 안내로** |
| `config.js` (RELAY_URL, GOOGLE_CLIENT_ID) | 파일 전체 | **삭제**(또는 참조 제거). `index.html`에서 `<script src="config.js">` 제거 |
| 두 번째 `<script>` RELAY BRIDGE | 5264–5852 | **통째로 제거** → Task 4의 `src/external-agents.js`로 대체 |

확인: 공개 빌드 전체에서 `코쿠|COCU|정유정|자비스|ai-office-relay|onrender|googleusercontent`가 **0건**이어야 한다(선택 예시 프리셋을 남긴다면 그 파일만 예외).

### Task 3 — AI 6종 구조 (기본 BYOK 3 + 외부 슬롯 3)

**데이터 모델** — `DEFAULT_SETTINGS.team`(배열, 온보딩에서 채움; 비어 있으면 기본 6명):

```js
// 슬롯 6개: byok 3(클로드·GPT·제미나이) + external 3(피클·뮤즈·키링)
// 각 팀원(슬롯) 객체
{
  id: 'claude',                 // 슬롯 id = 'claude'|'gpt'|'gemini'|'pickle'|'muse'|'keyring'
  kind: 'byok',                 // 'byok' | 'external'
  engine: 'claude',             // byok: PROVIDERS의 키. external: 사용자가 고른 표현('relay'|'webhook'|'openai-compatible'는 settings.external에)
  characterId: 'claude',        // 캐릭터 10종 중 하나 (claude(여우), gpt(비글), gemini(토끼), j2(하얀 고양이), j1(허스키), k1(판다), k2(수달), muse(앵무새), sham(샴 고양이), squirrel(다람쥐))
  sweaterColor: 'gold',         // 스웨터 색 팔레트 id (META.sweaterColors)
  name: '클로드',                // 유저가 바꿀 수 있음 (온보딩 S4)
  roleTitle: '전략기획·문서 & 회의 서기',   // 유저가 바꿀 수 있음 (온보딩 S5)
  rolePrompt: '…',              // 직책 시스템 프롬프트. 비우면 기본 프롬프트
  enabled: true                 // 회의 참여 여부 (외부 슬롯은 연결 전까지 false)
}
```

**기본 6명(초기값)**

| id | kind | characterId | 기본 이름 | 기본 직책 | 기본 enabled |
|---|---|---|---|---|---|
| `claude` | byok | `claude`(여우) | 클로드 | 전략기획·문서 총괄 & **회의 서기** | true |
| `gpt` | byok | `gpt`(비글) | GPT | 마케팅·카피 & 레드팀 | true |
| `gemini` | byok | `gemini`(회색 토끼) | 제미나이 | 리서치·시장조사·비주얼 | true |
| `pickle` | external | `j1`(허스키) | 피클 | 개인 비서·실행총괄 | false (연결 시 true) |
| `muse` | external | `muse`(앵무새) | 뮤즈 | 막내·최종 교차검증(팩트체크) | false |
| `keyring` | external | `k1`(판다) | 키링 | 컨시어지·대외지원 | false |

**코드 수정 포인트**
- `memberOf(id)`, `memberName(id)`, `memberTitle(id)`, `memberColor(id)`, `avatarOf(id)`, `memberIdOfSource()`(릴레이 스크립트 안에 있음 → 삭제) 를 **`state.settings.team`을 읽도록** 바꾼다(없으면 기본값).
- `TEAM_AI_IDS`, `SIM_IDS`, `targets` 기본값을 6슬롯 기준으로. `DEFAULT_SETTINGS.targets = { claude:true, gpt:true, gemini:true, pickle:false, muse:false, keyring:false }`.
- `PROVIDERS`는 BYOK 3종만 유지. 기존 `SIM_PERSONAS`는 위 3개 external 슬롯의 기본 `rolePrompt`로 옮긴다(일반 문구로).
- 옛 상태 마이그레이션(대표님 기기 등): `j1 → pickle`, `muse → muse`, `j2·k1·k2 → keyring`(발언 이력의 `who`도 매핑해서 표시). `cocu_war_room_v1`이 있으면 1회 복사.
- 팀원 편집 UI: 설정 서랍의 `팀 카드`(`renderTeamCards`, 3174)에서 **캐릭터(10종)·스웨터 색·이름·직책·참여 토글**을 편집할 수 있게 한다(기존 `memberModal` 확장).
- 아바타 렌더 헬퍼 `avatarOf(member)`는 `characterId`와 `sweaterColor`를 읽는다. 스웨터 색은 (a) 스웨터 레이어 SVG/PNG가 있으면 그 레이어만 색변경, (b) 없으면 아바타 테두리·리본 배지에 반영(아래 Task 3-1).

### Task 3-1 — 캐릭터 10종 · 스웨터 색 · 사무실 3D 테마 3종 (확정 — 대표님 지시 2026-12-20)

**A. 동물 캐릭터 10종**
- 기본 8종: 기존 `AVATARS`의 `j2`(하얀 고양이)·`claude`(여우)·`j1`(허스키)·`gpt`(비글)·`gemini`(회색 토끼)·`k1`(판다)·`k2`(수달)·`muse`(앵무새) 그대로.
- 신규 2종: **`sham`(샴 고양이)**, **`squirrel`(다람쥐)** — 같은 부드러운 3D/동화 톤의 일러스트(SVG/PNG) 또는 이모지 폴백(🐱·🐿️). 
- `META.characters` 배열을 유일한 목록으로 삼고, 온보딩 S3·설정 팀원 편집·팀 카드가 같은 목록을 읽는다.

**B. 스웨터 색 변경**
- 저장: 각 팀원 객체의 `sweaterColor`(팔레트 id). 색 팔레트는 `META.sweaterColors` 8색 기본(크림·골드·민트·하늘·로즈·라벤더·차콜·코럴).
- 표현: 가장 정석은 **캐릭터 레이어 분리** — 기본 그림(머리·얼굴·몸) + **스웨터 레이어**(SVG `fill` 또는 PNG + CSS `mask`로 색입힘). 레이어 아트가 없으면 1단계에서는 아바타 링/리본 배지와 캐릭터 카드의 스웨터 스와치로 표시하고, data에는 항상 `sweaterColor`를 저장해 나중에 레이어 아트만 얹으면 되게 한다. 색 고르는 즉시 미리보기·말풍선 아바타·팀 카드에 반영.
- 같은 동물이 팀에 둘 이상 있어도 스웨터 색으로 구분되게.

**C. 사무실 3D 테마 3종 (분위기 전환)**
| id | 이름 | 분위기 | 1단계 구현 |
|---|---|---|---|
| `cozy` (**기본**) | 따뜻한 오두막 | 현재 동화풍 기본 톤(크림·골드·나무·따뜻한 조명) | 기존 `assets/meeting-room-3d.jpg/.mp4` 그대로 |
| `mono` | 블랙 & 화이트 모던 | 세련된 미니멀 오피스(흑백·아이보리·실선) | 새 이미지/영상 파일이 있으면 그것을, 없으면 기존 영상에 흑백·아이보리 프레임 오버레이로 구현 |
| `sf` | SF 홀로그램 오피스 | 미래형 홀로그램·우주(딥 네이비·네온 시안·보라·별) | 새 이미지/영상 또는 우주 그라데이션 + 스파클·홀로그램 레이어 |

- 시안 이미지(2026-12-20 대표님 확정): `cozy` [`assets/theme-cozy-cabin.png`](./assets/theme-cozy-cabin.png) · `mono` [`assets/theme-bw-modern.png`](./assets/theme-bw-modern.png) · `sf` [`assets/theme-sf-future.png`](./assets/theme-sf-future.png) · 샴 고양이·다람쥐 [`assets/pocket-office-siamese-squirrel.png`](./assets/pocket-office-siamese-squirrel.png)
- 저장: `state.settings.officeTheme`(기본 `'cozy'`). 선택 위치: **온보딩 S1 하단 “회의실 분위기 바꾸기” 칩**과 **설정 → 사무실 테마**.
- 적용 범위: 메인 상단 3D 회의실 스테이지·큰 모달·온보딩 S1 배경까지. **앱 UI의 밝음 크림·골드 기본 테마는 그대로 유지**(테마를 바꿔도 앱 전체가 다크로 바뀌지 않는다).
- 저사양 배려: `preload="metadata"`·포스터(jpg) 먼저·영상 실패 시 포스터/ CSS 배경 폴백.
- `sw.js` precache 목록에 3개 테마의 포스터(및 사용 시 영상) 포함.

### Task 4 — 외부 에이전트 슬롯 (`src/external-agents.js`, 신규)

원본의 RELAY BRIDGE(5264~5852)를 **완전히 대체**한다. 구글 로그인·허용목록·`config.js`·`sessionStorage` 세션·대표님 릴레이 주소는 없앤다.

**설정 스키마** (`state.settings.external`, 유저 폰에만 저장):

```js
{
  pickle: {
    enabled: false,
    mode: 'relay',            // 'relay' | 'webhook' | 'openai-compatible'
    url: '',                  // relay: https://내-릴레이주소  | webhook: https://...  | openai-compatible: https://.../v1
    apiKey: '',               // (선택) relay: X-API-Key 값 / webhook: Authorization 등에 쓸 값
    authHeader: 'X-API-Key',  // relay 기본 'X-API-Key', webhook 기본 'Authorization'
    replyUrl: '',             // webhook 모드에서 답변을 가져올 GET URL (없으면 응답 JSON의 reply/text 사용)
    model: '',                // openai-compatible 모드 모델명
    sourceKey: 'pickle',      // relay 피드에서 이 슬롯을 식별하는 source 값
    timeoutMs: 20000
  },
  muse:    { ...sourceKey:'muse' },
  keyring: { ...sourceKey:'keyring' }
}
```

**모드 3가지 동작 규약 (반드시 이대로 구현)**

1. **`relay`** — 기존 `ai-office-relay`와 같은 규약(유저가 자기 릴레이를 배포했을 때 바로 됨):
   - 보내기: `POST {url}/api/agent-chat/pending`
     - headers: `Content-Type: application/json`, (apiKey 있으면) `{authHeader: apiKey}`
     - body: `{ "message": 안건/대화 요약, "topic": 안건 첫 80자, "meeting_turns": 1, "notes": "(선택) 다른 팀원 발언 요약" }`
   - 받기: `GET {url}/api/agent-chat/feed?limit=20` (같은 헤더) → `items[]` 중 `source === sourceKey` && `status === 'done'` && 아직 표시 안 한 것(`seen` 셋)의 `reply`를 말풍선(`who: slotId`)으로 표시.
   - 폴링: 5초 간격, 최대 2분(또는 `timeoutMs`×3). 실패·타임아웃 시 "피클(외부 슬롯)이 응답하지 않았어요" 시스템 메시지 1회, 앱은 계속 정상 동작.
2. **`webhook`** — `POST {url}` headers `Content-Type: application/json` + (apiKey 있으면) `{authHeader: apiKey}` body `{ "from": "pocket-office", "slot": slotId, "room": { "id": room.id, "title": room.title }, "agenda": text, "context": 최근 대화 요약 }`. 응답 JSON에 `reply` 또는 `text` 문자열이 있으면 즉시 표시. 없고 `replyUrl`이 있으면 `GET {replyUrl}?slot={sourceKey}`를 10초 간격 최대 2분 폴링(응답 JSON의 `reply`/`text`/`status:"done"`).
3. **`openai-compatible`** — `POST {url}/chat/completions` headers `Content-Type: application/json` + (apiKey 있으면) `Authorization: Bearer {apiKey}`, body `{ model, messages: [{role:'system', content: rolePrompt}, ...buildHistory(room, slotId)] }`. 응답 `choices[0].message.content` 표시.

**보안·UX 규칙**
- **BYOK 키(클로드/OpenAI/구글)를 외부 슬롯 요청에 절대 싣지 않는다.** (요청 body·헤더를 만들 때 `state.settings.keys`를 참조하지 않는다.)
- `url`은 `https://`만 허용. 개발 테스트용으로 `http://localhost`·`http://127.0.0.1`만 예외 허용. `javascript:`·`file:`·`data:` 차단.
- 외부 서버가 CORS를 허용해야 브라우저에서 호출된다. 설정 화면에 안내: "연결할 서버가 이 앱 주소(예: `https://elly-ceo.github.io`)에서의 요청을 허용해야 해요." 그리고 CORS 오류 시 `friendlyError` 스타일로 "서버의 CORS 설정 또는 주소를 확인해 주세요. Capacitor 앱에서는 네이티브 HTTP로 동작해요."
- 응답 텍스트는 8,000자로 자르고, HTML은 기존 `renderMarkdown`/`esc`로만 렌더(스크립트 실행 금지).
- 설정 UI: `설정 → 외부 에이전트 (고급)` — 3개 슬롯 카드(피클/뮤즈/키링): 켜기 토글, 모드 선택, URL, 인증 헤더/값, replyUrl, 모델, **[연결 테스트]** 버튼(가능한 가장 가벼운 GET: relay는 `GET {url}/api/agent-chat/feed?limit=1`, webhook은 안내 문구 + 저장만, openai-compatible은 `GET {url}/models`), 상태 배지(연결됨/연결 안 됨). 테스트가 없으면 "저장됨"만 표시.
- 슬롯이 `enabled && 연결됨`이면 회의/메시지 대상에 포함: `sendMessage()`에서 대상 팀원에 외부 슬롯이 있으면 `callExternalSlot(slotId, ...)`로 보내고 결과를 `deliverReply`로 방에 추가. BYOK 3사와 **같은 라운드**에 섞여 답할 수 있게(순서: 방 targets 순서, 외부 슬롯은 각자 비동기).
- **기존 `window.sendMessage` 가로채기(`meetingOn()`)는 삭제**한다. 외부 슬롯은 일반 팀원처럼 동작한다.

### Task 5 — 체험형 온보딩 `src/onboarding.js` (최우선 · PRD 7장)

첫 실행에서 `state.settings.onboardingV`가 없으면 **전체 화면 오버레이**(`#onboardingRoot`, z-index 최상위)를 띄운다. **S1에서 키 입력칸을 절대 보여 주지 않는다.**

**S1 — 3D 회의실 입장**
- 배경: `assets/meeting-room-3d.mp4` (autoplay muted loop playsinline, `poster="assets/meeting-room-3d.jpg"`, 저사양 시 jpg만). 화면 가득 + 따뜻한 크림/골드 그라데이션 오버레이. **기본은 `cozy`(따뜻한 오두막) 테마.** 하단 작은 “회의실 분위기 바꾸기” 칩으로 `cozy / mono / sf` 3종을 미리 보며 고를 수 있음(앱 UI는 밝음 기본 유지).
- 문구: `META.name` / `META.tagline` / "여기는 직책이 있는 AI 친구들이 모여 회의하는 방이에요."
- 버튼: **[우리 회의실 꾸미러 들어가기]** → S2. 작은 링크 "이미 쓰던 회의실이 있어요 →" → 설정(키 연결)으로 이동/온보딩 완료 처리.

**S2~S5 — 팀원 만들기 (1~3명 반복, 순서 고정: ①엔진 → ②캐릭터(동물 10종 + 스웨터 색) → ③이름 → ④직책)**

| 스텝 | 제목 | 내용 | 구현 포인트 |
|---|---|---|---|
| S2 | **① AI 엔진 고르기** | "첫 번째 팀원의 머리가 될 AI를 골라 주세요." 카드 6장: Claude / GPT / Gemini(추천) + 피클 / 뮤즈 / 키링(`내 비서 연결` 배지). 카드마다 기본 캐릭터 미리보기·한 줄 특징 | 선택값 → `draft.engine`. 추천 기본: 1번째=claude, 2번째=gpt, 3번째=gemini |
| S3 | **② 캐릭터 고르기 (동물 10종 + 스웨터 색)** | "이 아이의 얼굴과 옷을 골라 주세요." **동물 캐릭터 10종**(하얀 고양이·여우·허스키·비글·회색 토끼·판다·수달·앵무새 + **샴 고양이·다람쥐**) 크게 표시 + 아래 **스웨터 색 팔레트**(`META.sweaterColors`). 탭 시 살짝 통통 튀는 CSS 애니메이션, 색 선택 즉시 미리보기 반영 | `META.characters`·`META.sweaterColors` 사용. 샴·다람쥐는 같은 톤 일러스트 또는 이모지 폴백(🐱·🐿️). `draft.characterId`, `draft.sweaterColor`. 표현 방법은 Task 3-1 B |
| S4 | **③ 이름 정하기** | "이 아이의 이름을 지어 주세요." 기본값(예: "여우", "루나", "샴", "다람쥐"). 캐릭터 미리보기(고른 스웨터 색 포함) | 1~16자, 빈 값이면 기본값. `draft.name` |
| S5 | **④ 직책 정하기** | "이 아이는 회의에서 무슨 일을 하나요?" 예시 칩: `너는 기획팀장이야` · `너는 카피라이터야` · `너는 리서처야` · `너는 팩트체커야` · `너는 실행 매니저야` + 직접 입력. 한 줄 설명·말투 미리보기 | 선택/입력 → `draft.roleTitle` + `rolePrompt`(`역할: {직책}. 카카오톡 단톡방 말투로 2~4문장…`) |

- 1명 완성 후: **[추천 팀원 2명 더 만들기]** (자동으로 gpt·gemini 추천값 채움, 필요하면 유저가 수정) / **[이 1명으로 시작하기]**.
- 만든 팀원은 `state.settings.team`에 저장(최대 6명). `enabled: true`.
- 진행 표시("팀원 만들기 1/3 · ① 엔진")와 **[이전]** 버튼. 안드로이드 뒤로가기 = 이전 스텝.

**S6 — 단톡방 맛보기 체험 + 임시 자동 회의록**
- 방금 만든 캐릭터들이 말풍선 헤더에 입장한 화면("첫 회의" 방).
- 샘플 안건 칩 3개(예: "이번 주 신제품을 어떻게 알릴까?", "이번 달 일정 우선순위를 정해 줘", "가격을 어떻게 정하면 좋을까?"). 칩을 누르면 **[회의 시작]**.
- `botReply()`(Task 6)로 캐릭터들이 **0.8~1.4초 간격**으로 차례로 말풍선 대화(직책별 대사, `demo: true`, `체험용 봇` 배지).
- 대화 종료 후 **"임시 자동 회의록"** 카드 생성: 기존 `localMinutes()` 형식(핵심 안건 / 포지션별 의견 / 합의된 결론 / 다음 할 일) + 상단 `체험용` 배지 + 문장 `"이 회의록은 체험용 봇 대화를 바탕으로 만든 임시 회의록이에요."`
- 버튼: **[다시 해 보기]** · **[이제 진짜로 시작하기]** → S7.

**S7 — 생명력 불어넣기 유도**
- 정확히 이 문장을 화면에 크게: **"앞으로 이렇게 진행됩니다. 설정은 언제든 바꿀 수 있어요."**
- 이어서 감성 카피: **"이제 내가 만든 이 아이들한테 실제로 생명력을 불어넣어 주자!"**
- 작은 설명: "아이들이 진짜로 똑똑하게 말하려면 AI 회사 문을 열어 줄 열쇠(API 키)가 하나 필요해요. 쓰는 만큼만 내고, 이 앱은 무료예요."
- 버튼: **[생명력 불어넣기 — 3분이면 돼요]** → S8 · **[나중에 할게요 (체험용 봇으로 계속)]** → 온보딩 완료(키 배너 유지).

**S8 — API 키 1·2·3 튜토리얼**
- 먼저 **"API 키가 뭔가요?"** 3줄 비유: "쓰는 만큼만 요금이 붙는 선불 교통카드 같아요. 이 앱이 대신 내지 않고, 키는 **이 폰에만** 저장돼서 밖으로 나가지 않아요." + [자세히 보기] 접기.
- 탭 3개: 클로드(Anthropic) / GPT(OpenAI) / 제미나이(Google) — 각 탭에서 3단계를 진행. 키 발급 URL은 `PROVIDERS`의 `keyUrl` 재사용: `https://console.anthropic.com/settings/keys`, `https://platform.openai.com/api-keys`, `https://aistudio.google.com/apikey`.
  - **1. 사이트 열기**: `window.open(keyUrl, '_blank', 'noopener,noreferrer')` (Capacitor에서는 외부 브라우저로 열림). 큰 번호 1·2·3 그림 설명. **[열었어요 — 다음]**
  - **2. 키 복사하기**: "사이트에서 [Create key / API 키 만들기]를 누르고, 나온 긴 글자(`sk-...`)를 복사하세요. **이 창을 닫으면 다시 안 보여요!**" **[복사했어요 — 다음]**
  - **3. 여기에 붙여넣고 테스트하기**: `<input type="password" autocomplete="off" spellcheck="false">` + **[연결 테스트]** → 기존 `pingProvider(who, key, model)` 호출(성공 시 사용 가능한 모델 확인, 실패 시 `friendlyError`의 쉬운 문구). 성공 화면: 초록 체크 + **각성 연출(Task 5-1)** — 뾰로롱 이펙트·사운드와 함께 캐릭터가 고개를 살짝 들고 눈이 초롱초롱해지며 환하게 웃음 + "**{캐릭터 이름}**가 고개를 끄덕였어요! 이제 진짜로 대답할 수 있어요." → `setKey(who, key)` + 모델 확정 + `saveState()`. **[첫 회의 시작]**
  - 실패해도 [나중에 할게요] 가능.
- 키 입력칸은 S8-3에서만 나온다. S1~S7 화면에는 어떤 키 입력칸도 없다.

**S9 — 완료: 생명력 ON 대비 체험**
- `state.settings.onboardingV = 1; onboardingDone = true; saveState();` → 오버레이 닫고 "첫 회의" 방(아까 체험용 봇 대화+임시 회의록이 남아 있음)으로.
- **대비 장치**: 방금 체험한 샘플 안건을 같은 방에 자동으로 다시 올려 **진짜 AI의 첫 답변**을 받는다. 토스트/카드: "방금은 미리 정해 둔 대사였어요. 이제 진짜로 들어 보세요!" (PRD 7-4). 상단 배지 `생명력 ON`.
- 키가 하나도 없으면 상단에 조용한 배너 "**아이들에게 생명력을 불어넣어 주세요 → 키 연결**" (누르면 S8로).

**Task 5-1 — 「생명력 불어넣기」 각성 퍼포먼스 `src/awakening.js` (신규, 확정 연출)**

키 입력 전(체험 봇)과 키 입력 완료 순간(각성)을 **캐릭터의 눈·모션·이펙트·사운드·첫인사**로 확실히 구분한다. 별도 3D 엔진 없이 기존 아바타(dataURL) + CSS + WebAudio로 구현한다.

| 상태 | 캐릭터 표현 | 화면·사운드 | 대사 |
|---|---|---|---|
| **키 입력 전 (체험 봇)** | 3D 캐릭터의 **눈이 약간 흐릿하고 탁한 눈(대기/봇 상태)** — `.char.is-bot`: `filter: saturate(.55) brightness(.96)`, 눈 부위에 반투명 회색 오버레이(또는 아바타별 봇 버전), 눈꺼풀 살짝 처진 대기 자세 | 채도 약간 낮은 톤, 말풍선에 `체험용 봇` 라벨 | 정해진 샘플 대사만 |
| **키 입력 완료 순간 (각성)** | **고개를 살짝 들며(translateY 0→-6px→0) 눈이 초롱초롱해지고(하이라이트·스파클 추가) 환하게 웃는 모션**(입꼬리 올라감, `scale(.96→1.08→1)` 팝). 이후 `.char.is-awake` 유지 | **반짝이는 '뾰로롱' 이펙트** — 별가루/스파클 버스트(12~20개, 0.9초) + 따뜻한 크림 플래시(0.25초) + **WebAudio로 만든 짧은 '뾰로롱' 아르페지오**(예: C5→E5→G5→C6, 0.45초, 사인파+약한 벨 — 외부 음원 파일 없음) | **첫인사**: *"반가워요! 생명력을 불어넣어 줘서 고마워요, 이제 진짜 같이 일해요!"* → 이어서 같은 방에 샘플 안건을 다시 올려 **진짜 AI 응답**을 받음 |
| **이후 (생명력 ON)** | 초롱초롱한 눈·환한 표정 유지, 답할 때 고개 끄덕임 | `생명력 ON` 배지, 모델 이름 | 실제 Claude / GPT / Gemini(또는 외부 슬롯) |

**구현 요구**
- `playAwakening(slotId)` 함수 하나: **`pingProvider()` 성공 → `setKey()` 저장 직후** 호출. 온보딩 S8-3 성공 화면과 메인 화면(설정에서 키 연결 시) 모두에서 동일하게 동작.
- 사운드는 사용자 제스처(버튼 클릭) 직후 재생 시작(자동재생 차단 방지). 차단되거나 오디오 불가 환경이면 이펙트만 보여 주고 오류를 내지 않는다. 설정에 `각성 사운드` 켜기/끄기(기본 켜짐, `state.settings.awakeningSound`).
- 첫인사 메시지는 API 호출이 아닌 로컬 문구(`awakening:true`, `demo:false`)로 그 캐릭터 명의로 말풍선 추가.
- 키를 모두 지우면(`#wipeKeys`) `.is-bot`으로 돌아가고 `체험용 봇 모드` 배지로 복귀. 키가 있는 슬롯만 `.is-awake`.
- `prefers-reduced-motion`이면 모션·스파클을 줄이고 눈 상태·첫인사만 전환. 파티클은 DOM/CSS 또는 1회성 canvas(20개 이하·1초 이내).
- `index.html`은 `src/awakening.js`를 `bot-scripts.js` 앞에 로드.

**상태·재방문**: `onboardingV >= 1`이면 온보딩을 다시 띄우지 않는다. 가이드에 **[온보딩 다시 보기]** 추가. 접근성: 버튼 높이 48px 이상, `safe-area-inset`, 360px 폭 대응.

### Task 6 — 체험용 봇 (단순 봇 응답) + 생명력 ON 대비 `src/bot-scripts.js`

- **`botReply({ slotId, name, roleTitle, topic, round })` → `{ text, demo: true }`**
  - 기존 `demoReply()`(2557)·`simReply()`(2579)·`demoTopicFrom()`(2550)을 대체·흡수한다. 호출부: `computeReply()`(3379)에서 키가 없거나 외부 슬롯이 연결 안 됐을 때 `botReply` 사용.
  - 대사 세트: 직책 키워드(기획/전략, 마케팅/카피, 리서치, 실행/일정, 팩트체크, 컨시어지) × 안건 키워드(신제품·홍보, 일정, 가격, 점검, 기타)로 2~3문장씩 **정해진 대사**를 `POCKET_OFFICE_BOT_SCRIPTS`에 분리. 같은 입력에는 같은 답(진짜 AI와의 차이를 느끼게).
  - 스크립트에 없는 질문: `"지금은 체험용 봇이라 정해진 대사만 할 수 있어요. 내 AI 키를 연결하면 어떤 질문에도 답해요!"` + [키 연결하기] 버튼(메시지 메타로).
  - 항상 `demo:true` — 말풍선에 **`체험용 봇`** 라벨(기존 `demo` 표시 확장), 없는 숫자·사실을 지어내지 않는다.
- **라벨/배지**: 키가 하나도 없으면 헤더에 `체험용 봇 모드` 칩 + [생명력 불어넣기] 버튼. 키가 하나라도 있으면 `생명력 ON` 칩. 키를 모두 지우면(`#wipeKeys`) 다시 체험용 봇 모드(캐릭터도 `.is-bot` 흐릿한 눈으로 복귀).
- **대비 문구**: 실제 답변이 처음 생성될 때(키 연결 직후)와 `생명력 ON` 상태에서 체험용 봇 메시지를 다시 볼 때 안내.
- **각성 퍼포먼스 연동**: 말풍선 아바타에도 `.is-bot`/`.is-awake` 상태를 반영(체험용 봇 응답 = 흐릿한 눈, 생명력 ON 응답 = 초롱초롱한 눈). 자세한 연출은 Task 5-1.

### Task 7 — BYOK 어댑터 점검·정리 (기존 코드 검증 + CORS)

기존 구현을 **유지**하되 아래를 확인·보완한다.

1. `claudeHeaders()`(2192)에 **`'anthropic-dangerous-direct-browser-access': 'true'`** 가 반드시 남아 있어야 한다(지우면 Anthropic 브라우저 직접 호출이 CORS로 막힘). `anthropic-version: '2023-06-01'` 유지.
2. OpenAI: `POST https://api.openai.com/v1/chat/completions`, `Authorization: Bearer <key>`. `isReasoningModel()`(2299)는 유지. Whisper: `POST https://api.openai.com/v1/audio/transcriptions` (multipart, `whisper-1`, `language: ko`), 키 없으면 Web Speech API.
3. Gemini: `GET/POST https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key=<key>` — **URL을 로그에 찍지 않는다.**
4. `pingProvider()`(2431): 3사 모두 `GET /v1/models` 또는 Gemini `models?pageSize=...`로 키·모델 확인. 성공 시 사용 가능 모델 존재 여부(`modelFound`)를 화면에 반영. 모델이 없으면 404 안내 + `customModels` 직접 입력.
5. `app-meta.proxyBase`가 **비어 있으면**(기본) 직접 호출. 값이 있으면 세 PROVIDERS 요청 URL의 origin만 `proxyBase`로 바꿔 `{proxyBase}/{provider}/...`로 전달(무저장 경량 프록시 — Cloudflare Worker 예시는 README에만 적고, 서버 코드는 저장소에 넣지 않는다).
6. **Capacitor 대비**(코드는 1단계지만 호환만 맞춰 둔다): `config/app-meta.js`에 `capacitor: { useNativeHttp: true }` 플래그를 두고, Capacitor로 감싼 뒤에는 `CapacitorHttp`(네이티브 HTTP)로 fetch를 보내 CORS를 피한다고 README·주석에 명시. 1단계 코드에서는 아무 것도 바꾸지 않아도 됨.
7. 오류 메시지(`friendlyError`)에 401/403/404/429/400/413/5xx/CORS/타임아웃 한국어 안내가 이미 있으니 유지·문구만 손질.

### Task 8 — 저장·데이터

- `STORAGE_KEY` → `META.storageKey`(`pocket_office_v1`). `loadState()`에서 `META.legacyStorageKeys`가 있으면 한 번 이관(없으면 건너뜀).
- `DEFAULT_SETTINGS`에 추가: `onboardingV: 0`, `onboardingDoneAt: 0`, `team: []`, `external: {pickle:{…}, muse:{…}, keyring:{…}}`, `selectedProviderTab`, `officeTheme: 'cozy'`, `awakeningSound: true`.
- `buildBackup()`(4183)이 **키와 외부 슬롯의 apiKey를 포함하지 않는지** 확인(현재 키 제외는 확인됨 — `external.*.apiKey`도 반드시 제외).
- `handleImportFile()`(4386): 백업 병합 시 키는 절대 덮어쓰지 않기.
- 설정에 **[모든 데이터 지우기]** 추가: `localStorage`의 `META.storageKey`(및 레거시 키)·IndexedDB `pocket-office-files` 삭제 → 새로고침. 확인 다이얼로그 필수. (`#wipeKeys`는 키만 삭제 — 유지)
- (권장) 큰 첨부는 `IndexedDB`(`pocket-office-files`)로 분리 저장하고, 실패하면 기존 "이미지 원본만 빼고 저장" 폴백(1991) 유지. 1단계에서 시간이 없으면 기존 localStorage 저장 유지 가능(단, 데이터 지우기에서 함께 삭제).

### Task 9 — PWA (1단계 완성 조건)

- `manifest.webmanifest`: `name`/`short_name` = `포켓 오피스`, `display: "standalone"`, `start_url: "./"`, `scope: "./"`, `background_color: "#FAF8F3"`, `theme_color: "#FAF8F3"`, `icons`: 192/512/maskable. `lang: "ko"`.
- `sw.js`: 설치 시 앱 껍데기(`./`, `index.html`, `config/app-meta.js`, `src/*.js`, `styles/*.css`, `assets/meeting-room-3d.jpg`, icons) `cache.addAll`. `fetch` 핸들러: **`api.openai.com`·`api.anthropic.com`·`generativelanguage.googleapis.com` 및 유저 외부 슬롯 URL은 캐시하지 않고 그대로 통과**. 같은 출처 정적 자산은 캐시 우선(stale-while-revalidate 정도). `CACHE_VERSION` 상수로 갱신.
- `index.html`에 서비스 워커 등록(HTTPS 또는 localhost에서만), `<link rel="manifest">`, `apple-touch-icon`, `meta name="theme-color"`.
- 설치 안내: Android `beforeinstallprompt` 저장 → 설정/헤더에 [홈 화면에 추가] 버튼. iOS는 가이드에 "공유 → 홈 화면에 추가" 문구.
- 오프라인: 앱 열림, AI 호출 시 "인터넷이 없어요…" 안내.
- 아이콘: 임시로 `assets/logo.svg`를 192/512/180 PNG로 변환(ImageMagick·sharp·수동 가능). 로고는 따뜻한 크림 배경 + 골드 심볼의 간단한 임시 마크.

### Task 10 — 스타일·톤 가드레일 점검

- 기본 테마 `light` 유지(따뜻한 크림·골드). `data-theme="dark"`는 설정 토글로만.
- 온보딩 CSS는 기존 토큰(`--bg`, `--panel`, `--brand`, `--radius` 등)을 재사용하고, 큰 라운드(20px+)·부드러운 그림자·따뜻한 그라데이션·귀여운 말풍선을 유지.
- 3D 회의실(`meeting-room-3d.mp4`)은 온보딩 S1과 메인 상단 스테이지에서 그대로 사용. 저사양 배려: `preload="metadata"`, `poster`, 실패 시 jpg. **사무실 테마 3종**(`cozy` 기본 / `mono` / `sf`)을 설정·S1에서 전환(Task 3-1 C) — 테마를 바꿔도 앱 UI는 밝음 크림·골드 유지.
- 모바일 우선: 360px 폭에서 가로 스크롤 0, 터치 영역 48px 이상, `env(safe-area-inset-*)` 패딩.
- 새 캐릭터(샴 고양이·다람쥐 등 10종)는 기존 아바타와 같은 부드러운 3D/동화 톤. 사진·실사 금지. 스웨터 색은 따뜻한 오두막 테마의 크림·골드와 어울리는 파스텔 위주.

### Task 11 — 회귀 체크리스트·QA (통과 전에는 완료 아님)

**명령 예시**
```bash
# 로컬 서버
python3 -m http.server 8080     # 또는 npx serve .

# 금지 문자열 0건 확인 (예시 프리셋 파일 제외)
grep -rnE "코쿠|COCU|정유정|자비스|ai-office-relay|onrender|googleusercontent|RELAY_SHARED_KEY" --include="*.html" --include="*.js" --include="*.css" --include="*.webmanifest" . | grep -v "^./docs/"

# Anthropic 헤더 유지 확인
grep -n "anthropic-dangerous-direct-browser-access" index.html src/*.js

# 키 저장소 확인
grep -n "storageKey\|localStorage" index.html src/*.js | head -30
```

**손으로 확인할 것**
- [ ] 첫 실행(키 없음): S1 3D 회의실 → S2~S5 팀원(엔진→캐릭터(10종+스웨터 색)→이름→직책) → S6 체험용 봇 회의 + 임시 자동 회의록 → S7 "앞으로 이렇게 진행됩니다…" + "생명력 불어넣기" 카피 → S8 1·2·3 튜토리얼 → S9. **S1~S7에 키 입력칸 없음.**
- [ ] 캐릭터 10종(하얀 고양이·여우·허스키·비글·토끼·판다·수달·앵무새·**샴 고양이**·**다람쥐**) 선택 가능, **스웨터 색** 변경이 미리보기·아바타·팀 카드에 반영·저장됨. 같은 동물 둘도 색으로 구분.
- [ ] 사무실 3D 테마 3종: 기본 `cozy`(따뜻한 오두막·동화풍) → 설정/S1에서 `mono`(블랙 & 화이트 모던)·`sf`(SF 홀로그램·우주)로 전환되고 스테이지·모달 배경이 바뀜. **앱 UI는 밝음 크림·골드 유지**(다크로 강제 안 됨). 새로고침 후 선택 유지(`officeTheme`).
- [ ] [나중에 할게요]로도 메인 진입 가능. 다시 열면 온보딩이 반복되지 않음.
- [ ] 키 없음: `체험용 봇 모드` 배지, 캐릭터가 **흐릿하고 탁한 눈(.is-bot)**, 정해진 대사, 같은 질문엔 같은 답. 스크립트 밖 질문엔 안내+키 연결 버튼.
- [ ] 키 연결 성공 순간: **각성 연출** — 고개 들기·초롱초롱한 눈·환한 웃음 모션 + 스파클 + '뾰로롱' 사운드(끄기 가능) + 첫인사 *"반가워요! 생명력을 불어넣어 줘서 고마워요, 이제 진짜 같이 일해요!"*, 이후 `.is-awake`·`생명력 ON` 유지.
- [ ] `#wipeKeys`로 키를 모두 지우면 다시 흐릿한 눈(.is-bot)·체험용 봇 모드로 복귀. `prefers-reduced-motion`에서 모션 최소화.
- [ ] OpenAI 키 입력 → 연결 테스트 성공 → `생명력 ON` → 같은 방에서 실제 답변 생성 → 체험용 봇 메시지와 나란히 비교 가능.
- [ ] Claude 키만으로: 대화 + **[서기 회의록]**이 실제로 생성됨(키 없으면 로컬 요약).
- [ ] Gemini 키로: 답변 생성.
- [ ] 3사 모두 키 없이도 앱이 죽지 않음(체험용 봇).
- [ ] 이미지·텍스트 첨부 전송/표시, 음성(Web Speech, OpenAI 키 있으면 Whisper).
- [ ] JSON 백업에 키·external.apiKey 없음. 가져오기 복원. 마크다운 복사.
- [ ] [저장된 API 키 모두 삭제] → 체험용 봇 모드 복귀. [모든 데이터 지우기] → 첫 실행 상태.
- [ ] 외부 슬롯: 로컬 목 릴레이 서버(`POST /api/agent-chat/pending`, `GET /api/agent-chat/feed`)로 피클 슬롯 연결 테스트→회의 보내기→답변이 방에 표시. `sourceKey`로 구분. BYOK 키가 요청에 없는지 네트워크 탭에서 확인.
- [ ] 외부 슬롯 URL 검증(`javascript:`·`http://` 외부 차단), 타임아웃 시 앱 정상.
- [ ] PWA: Lighthouse(Installable/manifest/SW 통과), 오프라인에서 앱 껍데기 열림, AI 요청은 캐시 안 됨.
- [ ] 360px 폭 레이아웃, 안드로이드 뒤로가기(온보딩 스텝 이동), safe-area.
- [ ] 공개 빌드에 코쿠 실제 정보·키·릴레이 주소 0건.

### Task 12 — 커밋·보고

- 새 저장소(또는 새 폴더)에서 작업 브랜치 `feat/pwa-v1`으로 커밋. 커밋은 작게(골격 → de-branding → 6-AI → 캐릭터 10종·스웨터·사무실 테마 3종 → external-agents → onboarding → awakening → bot → PWA → QA).
- 작업 완료 보고에 적을 것: 저장소·브랜치·커밋, 로컬 실행 방법, 1단계 구현범위, 아직 안 한 것(2단계 Capacitor·AdMob·스킨·스토어), 남은 사용자 결정(문의 메일·개인정보처리방침 URL, 로고·아이콘 최종, 외부 슬롯 안내 문구).
- **하지 말 것**: `cocu-cs` `gh-pages` 푸시, Vercel 재배포, `ai-office-relay` 변경, 실제 API 키 커밋, 2단계(Capacitor/AdMob) 선행 작업.

---

## 5. 이번 1단계 범위 밖 (건드리지 않는 것)

- 서버 회원가입·DB·클라우드 동기화
- 월 구독·크레딧·자체 AI 프록시 서버
- AdMob·스킨·인앱 결제 (설정 스키마의 `META.ads` 자리만 비워 둠)
- Capacitor `.aab` 빌드·플레이 콘솔 등록 (2단계 지시서에서 다룸; `AndroidManifest`·서명 키 없음)
- Apple 앱 (3단계)
- 대표님 1인용 자동 회의(릴레이 3자 순환)의 공개 서비스화 — 기존 라이브 워룸에 그대로 둠

---

## 6. 완료 조건 (Definition of Done)

1. 위 Task 1~11을 모두 수행하고 QA 체크리스트가 통과했다.
2. 첫 실행에서 **키 입력 없이** 3D 회의실 → 내 팀원 만들기(엔진→캐릭터→이름→직책) → 체험용 봇 단톡방 + 임시 자동 회의록 → "생명력 불어넣기" → 1·2·3 튜토리얼이 매끄럽게 이어진다.
3. 키를 넣는 순간 같은 방에서 진짜 AI가 맥락을 읽고 답하는 대비가 보인다.
4. AI 6종 구조(기본 BYOK 3 + 외부 슬롯 3)가 데이터·UI·설정에 반영되고, 외부 슬롯은 고급 설정에서 웹훅/릴레이/커스텀 엔드포인트로 연결할 수 있다.
5. 앱 이름·로고·컬러가 `config/app-meta.js`만으로 바뀐다(확정 이름 `포켓 오피스 (Pocket Office)`).
5-1. 캐릭터 10종 + 스웨터 색 변경, 사무실 3D 테마 3종(기본 따뜻한 오두막) 전환이 동작한다.
6. PWA 설치·오프라인 껍데기 동작, 데이터는 전부 기기에만.
7. 기존 `cocu-cs` `gh-pages`·CS 센터·`ai-office-relay`에 아무 변경이 없다.
