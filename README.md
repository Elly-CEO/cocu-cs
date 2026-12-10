# 코쿠 미니앱 포털 (gh-pages)

정유정 대표님 개인용 미니앱 포털 — 비밀번호 `cocu`(SHA-256 비교) 잠금.
빌드: `/workspace/projects/cocu-web-portal/build.py` (이 브랜치는 생성물입니다. 직접 고치지 마세요)

| 경로 | 앱 | 원본 |
|---|---|---|
| `/` | 🌐 코쿠 미니앱 포털 | `projects/cocu-web-portal/src/portal.html` |
| `/war-room/` | 💬 코쿠 AI 단톡방 | `projects/cocu-war-room/index.html` |
| `/office/` | 🏢 코쿠 가상 오피스 | `mini-apps/cocu-office/` |
| `/milestone/` | 🎲 코쿠 마일스톤 미니맵 | `mini-apps/cocu-milestone-map/` |
| `/notion/` | 🧭 노션 미니맵 | `mini-apps/notion-minimap/` |
| `/photo/` | 📸 메이투 뷰티 포토 스튜디오 | `mini-apps/photo-studio/` |
| `/cs/` | 🎧 코쿠 CS 통합 센터 | `mini-apps/cocu-cs/` (실서비스: https://cocu-cs.vercel.app/) |
| `/kbeauty/` | ✨ K-BEAUTY HUB 팀 공유 | 별도 작업물(AES-256-GCM 암호화) — 이 빌드가 만들지 않으며 `deploy.sh`가 보존합니다 |

- 팀 구성: 대표님(CEO) + AI 8명 — 자비스 1·2, 클로드, GPT, 제미나이, 키링 1·2, 막내 **뮤즈(최종 교차 검증·팩트체크)**.
- 뮤즈는 단톡방 `war-room`의 9번째 멤버(마지막 교차 검증), 오피스 `office`의 PART 08 자리, CS 센터 `cs`의 최종 팩트체크 패널, `milestone`·`notion`의 검수 배지로 들어가 있습니다.

- 잠금 해제 상태는 `sessionStorage['cocu.portal.lock.v1']` — 같은 origin 안에서 탭을 닫을 때까지 유지.
- ⚠ 화면 가림용 잠금입니다. 이 저장소는 공개이므로 소스를 열면 내용이 보입니다. 진짜 비밀(고객 개인정보·API 키)은 넣지 마세요.
