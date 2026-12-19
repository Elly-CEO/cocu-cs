# 워룸 앱화 문서 — 「포켓 오피스 (Pocket Office)」

라이브 「코쿠 AI 단톡방」(`/war-room/`, `gh-pages` 브랜치)을 **BYOK · 폰 로컬 저장 · 체험형 온보딩 · PWA → Capacitor 안드로이드 앱** 구조로 앱화하기 위한 설계 문서입니다. (문서 전용 — 이 폴더는 라이브 `gh-pages`와 무관하며 아무것도 배포하지 않습니다.)

| 문서 | 내용 |
|---|---|
| [`PRD.md`](./PRD.md) | 설계도(초보자 눈높이 + 개발 스펙): 비즈니스 모델(BYOK·광고/스킨), AI 6종 구조, 체험형 온보딩(3D 회의실 → 팀원 만들기 → 체험용 봇 → 「생명력 불어넣기」 각성 → API 키 1·2·3), 코어 기능, PWA·Capacitor·구글 플레이($25, 코쿠 사업자 계정)·애플($99/년, 3단계) 로드맵 |
| [`CLAUDE_CODE_BRIEF.md`](./CLAUDE_CODE_BRIEF.md) | 클로드 코드에 **그대로 복사·붙여넣기**하는 작업 지시서: 원본 `gh-pages` `war-room/` 재사용 범위, 6-AI 구조·외부 에이전트 슬롯(피클·뮤즈·키링), 온보딩·각성 퍼포먼스·체험용 봇, CORS(`anthropic-dangerous-direct-browser-access`), `config/app-meta.js`, PWA, QA 체크리스트 |

- 확정 앱 이름: **포켓 오피스 (Pocket Office)**
- 기준일: 2026-12-20 · 원본: `Elly-CEO/cocu-cs` `gh-pages` `war-room/` (`https://elly-ceo.github.io/cocu-cs/war-room/`)
- ⚠️ `gh-pages` 브랜치와 `cocu-cs.vercel.app` CS 센터, `ai-office-relay` 서버는 손대지 않습니다.
