import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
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
 * 네이버는 Firebase 기본 로그인 목록에 없어서
 * 네이버 개발자센터 앱 등록 + 서버(Cloud Functions)에서 커스텀 토큰 발급이 필요해요.
 * 연동 전까지는 안내 에러를 던집니다.
 */
export async function loginWithNaver(): Promise<never> {
  throw new Error('naver/not-ready');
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
};

/** Firebase 에러 코드를 화면에 보여줄 한국어 문장으로 바꿔요. */
export function toAuthErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    return ERROR_MESSAGE[error.code] ?? '로그인 중 문제가 생겼어요. 다시 시도해 주세요.';
  }
  if (error instanceof Error && error.message === 'naver/not-ready') {
    return '네이버 로그인은 준비 중이에요. 구글이나 이메일로 이용해 주세요.';
  }
  return '알 수 없는 문제가 생겼어요. 다시 시도해 주세요.';
}
