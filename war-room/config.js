/* ============================================================
   코쿠 AI 단톡방 — 릴레이 연결 설정 (공개 값만, 비밀 키 없음)
   ------------------------------------------------------------
   대표님이 준비한 값을 아래 두 곳에만 넣으면 됩니다.
     RELAY_URL        : Render가 준 주소 (예: https://ai-office-relay.onrender.com)
     GOOGLE_CLIENT_ID : Google Cloud Console → OAuth 클라이언트 ID(웹 애플리케이션)
                        승인된 JavaScript 원본에 https://elly-ceo.github.io 를 넣어야 합니다.
   RELAY_SHARED_KEY 같은 비밀값은 절대 여기 넣지 않습니다.
   ============================================================ */
window.COCU_RELAY_CONFIG = {
  RELAY_URL: 'https://ai-office-relay-sg42.onrender.com',
  GOOGLE_CLIENT_ID: '900336321270-enioka0sdkblb1bad0e5na9k70dsecv3.apps.googleusercontent.com',

  /* 릴레이 확인 주기(25~28초) — 뮤즈가 60초마다, 피클이 5분마다 답하는 걸 화면이 따라간다 */
  POLL_MIN_MS: 25000,
  POLL_MAX_MS: 28000
};
