/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_FIREBASE_API_KEY: string;
  readonly VITE_FIREBASE_AUTH_DOMAIN: string;
  readonly VITE_FIREBASE_PROJECT_ID: string;
  readonly VITE_FIREBASE_STORAGE_BUCKET: string;
  readonly VITE_FIREBASE_MESSAGING_SENDER_ID: string;
  readonly VITE_FIREBASE_APP_ID: string;
  /** 카카오 디벨로퍼스 JavaScript 키 (없으면 클린 스팟 지도는 간이 지도로 표시) */
  readonly VITE_KAKAO_MAP_KEY?: string;
  /** 네이버 로그인 Client ID (없으면 네이버 버튼은 '준비 중' 안내) — Secret 은 서버 전용 NAVER_CLIENT_SECRET */
  readonly VITE_NAVER_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
