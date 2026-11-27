import { Navigate, Outlet, useLocation } from 'react-router';
import styled from 'styled-components';
import { useAuth } from '../hooks/useAuth';
import { useDiagnosisScore } from '../hooks/useDiagnosisScore';

const Loading = styled.p`
  min-height: 100svh;
  display: grid;
  place-items: center;
  color: ${({ theme }) => theme.color.textSub};
`;

/** 로그인해야 들어갈 수 있는 페이지 */
export function RequireAuth() {
  const { user, initializing } = useAuth();
  const location = useLocation();

  if (initializing) return <Loading>로그인 상태를 확인하는 중…</Loading>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}

/** 로그인한 사용자는 로그인 · 회원가입 화면 대신 메인으로 */
export function GuestOnly() {
  const { user, initializing } = useAuth();

  if (initializing) return <Loading>로그인 상태를 확인하는 중…</Loading>;
  if (user) return <Navigate to="/" replace />;
  return <Outlet />;
}

/** 수준 진단을 한 번도 안 했으면 진단 화면으로 (가입 후 1회 필수) */
export function RequireLevel() {
  const { user } = useAuth();
  const [score] = useDiagnosisScore(user?.uid ?? 'guest');

  if (score === null) return <Navigate to="/onboarding" replace />;
  return <Outlet />;
}
