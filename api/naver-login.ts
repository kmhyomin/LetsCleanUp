/**
 * 네이버 로그인 → Firebase 로그인 토큰 발급 (Vercel 서버 함수: POST /api/naver-login)
 *
 * 1. 앱이 네이버 로그인 후 받은 code · state 를 보내요.
 * 2. 여기서 네이버 비밀 키로 code 를 access token 으로 바꾸고, 네이버 프로필(id · 별명)을 받아요.
 * 3. Firebase 사용자 'naver:{네이버 id}' 를 만들거나 찾아서 커스텀 토큰을 만들어 돌려줘요.
 * 4. 앱은 그 토큰으로 signInWithCustomToken → 로그인 완료.
 *
 * 필요한 환경 변수 (Vercel · .env.local, 비밀 키는 VITE_ 를 붙이지 않아요 → 브라우저에 안 실림)
 * - VITE_NAVER_CLIENT_ID      : 네이버 Client ID (공개돼도 되는 값)
 * - NAVER_CLIENT_SECRET       : 네이버 Client Secret (비밀)
 * - FIREBASE_SERVICE_ACCOUNT  : Firebase 서비스 계정 키 JSON (비밀, JSON 그대로 또는 base64)
 *
 * 로컬 개발 서버(vite)에서도 vite.config.ts 의 미들웨어가 이 파일의 POST 를 그대로 불러요.
 */
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import type { ServiceAccount } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';

interface NaverTokenResponse {
  access_token?: string;
  error?: string;
  error_description?: string;
}

interface NaverProfileResponse {
  resultcode: string;
  message: string;
  response?: { id: string; nickname?: string; name?: string };
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' },
  });

/** 서비스 계정 키: JSON 문자열 그대로 또는 base64 둘 다 받아요 */
function readServiceAccount(raw: string): ServiceAccount {
  const text = raw.trim().startsWith('{') ? raw : Buffer.from(raw, 'base64').toString('utf8');
  const parsed = JSON.parse(text) as { project_id: string; client_email: string; private_key: string };
  return {
    projectId: parsed.project_id,
    clientEmail: parsed.client_email,
    // 환경 변수에 '\n' 이 글자로 들어간 경우도 줄바꿈으로 되돌려요
    privateKey: parsed.private_key.replace(/\\n/g, '\n'),
  };
}

function adminAuth() {
  const app =
    getApps()[0] ?? initializeApp({ credential: cert(readServiceAccount(process.env.FIREBASE_SERVICE_ACCOUNT ?? '')) });
  return getAuth(app);
}

export async function POST(request: Request): Promise<Response> {
  const clientId = process.env.VITE_NAVER_CLIENT_ID?.trim();
  const clientSecret = process.env.NAVER_CLIENT_SECRET?.trim();
  if (!clientId || !clientSecret || !process.env.FIREBASE_SERVICE_ACCOUNT?.trim()) {
    return json(500, { error: 'config-missing', message: '서버에 네이버 로그인 설정이 없어요.' });
  }

  let code = '';
  let state = '';
  try {
    const body = (await request.json()) as { code?: unknown; state?: unknown };
    code = typeof body.code === 'string' ? body.code : '';
    state = typeof body.state === 'string' ? body.state : '';
  } catch {
    // 아래에서 처리
  }
  if (!code || !state) return json(400, { error: 'bad-request', message: '잘못된 요청이에요.' });

  // 1) code → access token
  const tokenUrl = new URL('https://nid.naver.com/oauth2.0/token');
  tokenUrl.search = new URLSearchParams({
    grant_type: 'authorization_code',
    client_id: clientId,
    client_secret: clientSecret,
    code,
    state,
  }).toString();
  const tokenRes = (await fetch(tokenUrl, { method: 'POST' }).then((r) => r.json())) as NaverTokenResponse;
  if (!tokenRes.access_token) {
    return json(401, { error: 'naver-token', message: '네이버 인증이 만료됐거나 올바르지 않아요. 다시 시도해 주세요.' });
  }

  // 2) 네이버 프로필
  const profileRes = (await fetch('https://openapi.naver.com/v1/nid/me', {
    headers: { Authorization: `Bearer ${tokenRes.access_token}` },
  }).then((r) => r.json())) as NaverProfileResponse;
  const profile = profileRes.response;
  if (profileRes.resultcode !== '00' || !profile?.id) {
    return json(401, { error: 'naver-profile', message: '네이버 프로필을 가져오지 못했어요.' });
  }

  // 3) Firebase 사용자 준비 + 커스텀 토큰
  try {
    const auth = adminAuth();
    const uid = `naver:${profile.id}`;
    const displayName = (profile.nickname || profile.name || '네이버 회원').slice(0, 30);
    try {
      const user = await auth.getUser(uid);
      if (!user.displayName) await auth.updateUser(uid, { displayName });
    } catch (error) {
      if ((error as { code?: string }).code !== 'auth/user-not-found') throw error;
      // 이메일은 넣지 않아요 (같은 이메일의 구글 · 이메일 계정과 충돌하지 않게)
      await auth.createUser({ uid, displayName });
    }
    const token = await auth.createCustomToken(uid, { provider: 'naver' });
    return json(200, { token });
  } catch (error) {
    console.error('[naver-login] Firebase 처리 실패', (error as Error).message);
    return json(500, { error: 'firebase', message: '로그인 처리 중 문제가 생겼어요.' });
  }
}
