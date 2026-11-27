import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { completeNaverLogin, toAuthErrorMessage } from '../api/auth';
import { AuthLayout } from '../components/auth/AuthLayout';
import { ErrorText, SwitchText } from '../components/auth/form';

/** 네이버 로그인 화면에서 돌아오는 곳: 로그인 마무리 후 원래 가려던 화면으로 */
export function NaverCallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  // 개발 모드(StrictMode)에서 효과가 두 번 실행돼도 네이버 code 는 한 번만 써야 해요
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const params = new URLSearchParams(window.location.search);
    completeNaverLogin(params)
      .then((from) => navigate(from, { replace: true }))
      .catch((e: unknown) => setError(toAuthErrorMessage(e)));
  }, [navigate]);

  return (
    <AuthLayout title="네이버 로그인" description={error ? '로그인을 마치지 못했어요.' : '로그인을 마무리하는 중이에요…'}>
      {error && (
        <>
          <ErrorText role="alert">{error}</ErrorText>
          <SwitchText>
            <Link to="/login" replace>
              로그인 화면으로 돌아가기
            </Link>
          </SwitchText>
        </>
      )}
    </AuthLayout>
  );
}
