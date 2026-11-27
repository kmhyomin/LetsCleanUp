/**
 * 앱 실행에 꼭 필요한 환경 변수 (Vercel 등 배포 환경에도 같은 이름으로 넣어야 해요)
 * Vite 는 빌드할 때 값을 코드에 넣기 때문에, 하나씩 직접 써야 해요. (import.meta.env[key] 형태는 안 됨)
 */
const REQUIRED_ENV = {
  VITE_FIREBASE_API_KEY: import.meta.env.VITE_FIREBASE_API_KEY,
  VITE_FIREBASE_AUTH_DOMAIN: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  VITE_FIREBASE_PROJECT_ID: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  VITE_FIREBASE_STORAGE_BUCKET: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  VITE_FIREBASE_MESSAGING_SENDER_ID: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  VITE_FIREBASE_APP_ID: import.meta.env.VITE_FIREBASE_APP_ID,
};

/** 비어 있는 필수 환경 변수 이름 목록 (이름만 — 값은 노출하지 않아요) */
export function missingEnvKeys(): string[] {
  return Object.entries(REQUIRED_ENV)
    .filter(([, value]) => !value?.trim())
    .map(([key]) => key);
}
