import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithCustomToken,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { FirebaseError } from 'firebase/app';
import { auth } from '../lib/firebase';

export async function loginWithGoogle() {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return signInWithPopup(auth, provider);
}

/**
 * 네이버 로그인
 * 네이버는 Firebase 기본 로그인 목록에 없어서, 네이버 로그인 화면 → 앱의 /auth/naver/callback
 * → 서버 함수(/api/naver-login)가 Firebase 커스텀 토큰 발급 → signInWithCustomToken 순서로 진행해요.
 */
const NAVER_CLIENT_ID = import.meta.env.VITE_NAVER_CLIENT_ID?.trim() ?? '';
const NAVER_STATE_KEY = 'lcu:naver-oauth-state';
const NAVER_FROM_KEY = 'lcu:naver-oauth-from';
export const NAVER_CALLBACK_PATH = '/auth/naver/callback';

/** 네이버 로그인 화면으로 이동 (돌아오면 NaverCallbackPage 가 마무리) */
export async function loginWithNaver(from = '/'): Promise<never> {
  if (!NAVER_CLIENT_ID) throw new Error('naver/not-ready');
  // 다른 사이트가 로그인 결과를 끼워 넣지 못하게 1회용 state 를 만들어 두고, 돌아왔을 때 비교해요.
  const state = crypto.randomUUID();
  sessionStorage.setItem(NAVER_STATE_KEY, state);
  sessionStorage.setItem(NAVER_FROM_KEY, from);
  const url = new URL('https://nid.naver.com/oauth2.0/authorize');
  url.search = new URLSearchParams({
    response_type: 'code',
    client_id: NAVER_CLIENT_ID,
    redirect_uri: `${window.location.origin}${NAVER_CALLBACK_PATH}`,
    state,
  }).toString();
  window.location.assign(url.toString());
  // 페이지가 이동하니 끝나지 않는 Promise (그 사이 버튼은 '진행 중' 상태로 유지)
  return new Promise<never>(() => {});
}

/** 네이버에서 돌아온 뒤: state 확인 → 서버에서 Firebase 토큰 받기 → 로그인. 돌아갈 경로를 돌려줘요. */
export async function completeNaverLogin(params: URLSearchParams): Promise<string> {
  const savedState = sessionStorage.getItem(NAVER_STATE_KEY);
  const from = sessionStorage.getItem(NAVER_FROM_KEY) ?? '/';
  sessionStorage.removeItem(NAVER_STATE_KEY);
  sessionStorage.removeItem(NAVER_FROM_KEY);

  if (params.get('error')) throw new Error('naver/cancelled');
  const code = params.get('code');
  const state = params.get('state');
  if (!code || !state || !savedState || state !== savedState) throw new Error('naver/invalid-state');

  const res = await fetch('/api/naver-login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, state }),
  });
  const data = (await res.json().catch(() => ({}))) as { token?: string; error?: string };
  if (!res.ok || !data.token) throw new Error(`naver/${data.error ?? 'server'}`);

  await signInWithCustomToken(auth, data.token);
  return from;
}

export async function loginWithEmail(email: string, password: string) {
  return signInWithEmailAndPassword(auth, email, password);
}

export async function signUpWithEmail(nickname: string, email: string, password: string) {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  await updateProfile(credential.user, { displayName: nickname });
  return credential;
}

export async function logout() {
  return signOut(auth);
}

const ERROR_MESSAGE: Record<string, string> = {
  'auth/invalid-credential': '이메일 또는 비밀번호가 올바르지 않아요.',
  'auth/invalid-email': '이메일 형식이 올바르지 않아요.',
  'auth/email-already-in-use': '이미 가입된 이메일이에요.',
  'auth/weak-password': '비밀번호는 6자 이상이어야 해요.',
  'auth/too-many-requests': '시도 횟수가 너무 많아요. 잠시 후 다시 시도해 주세요.',
  'auth/network-request-failed': '네트워크 연결을 확인해 주세요.',
  'auth/popup-blocked': '팝업이 차단됐어요. 브라우저에서 팝업을 허용해 주세요.',
  'auth/popup-closed-by-user': '로그인 창이 닫혔어요.',
  'auth/cancelled-popup-request': '로그인 창이 닫혔어요.',
  'auth/unauthorized-domain':
    '이 주소에서는 로그인을 사용할 수 없어요. 공식 주소(lets-clean-up.vercel.app)에서 다시 시도해 주세요.',
  'auth/operation-not-allowed': '이 로그인 방식이 아직 켜져 있지 않아요. 다른 방법으로 로그인해 주세요.',
};

const NAVER_ERROR_MESSAGE: Record<string, string> = {
  'naver/not-ready': '네이버 로그인은 준비 중이에요. 구글이나 이메일로 이용해 주세요.',
  'naver/cancelled': '네이버 로그인을 취소했어요.',
  'naver/invalid-state': '로그인 요청이 만료됐어요. 처음부터 다시 시도해 주세요.',
  'naver/config-missing': '네이버 로그인 서버 설정이 아직 끝나지 않았어요.',
  'naver/naver-token': '네이버 인증이 만료됐어요. 다시 시도해 주세요.',
  'naver/naver-profile': '네이버 프로필을 가져오지 못했어요. 정보 제공 동의를 확인해 주세요.',
};

/** Firebase 에러 코드를 화면에 보여줄 한국어 문장으로 바꿔요. */
export function toAuthErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    return ERROR_MESSAGE[error.code] ?? '로그인 중 문제가 생겼어요. 다시 시도해 주세요.';
  }
  if (error instanceof Error && error.message.startsWith('naver/')) {
    return NAVER_ERROR_MESSAGE[error.message] ?? '네이버 로그인 중 문제가 생겼어요. 다시 시도해 주세요.';
  }
  return '알 수 없는 문제가 생겼어요. 다시 시도해 주세요.';
}
