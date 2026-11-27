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

/** Firebase 에러 코드를 화면에 보여줄 한국어 문장으로 바꿔요. */
export function toAuthErrorMessage(error: unknown) {
  if (error instanceof FirebaseError) {
    return ERROR_MESSAGE[error.code] ?? '로그인 중 문제가 생겼어요. 다시 시도해 주세요.';
  }
  return '알 수 없는 문제가 생겼어요. 다시 시도해 주세요.';
}
