import { Navigate, Route, Routes } from 'react-router';
import { GuestOnly, RequireAuth, RequireLevel } from './components/RouteGuards';
import { NAVER_CALLBACK_PATH } from './api/auth';
import { LoginPage } from './pages/LoginPage';
import { NaverCallbackPage } from './pages/NaverCallbackPage';
import { MainPage } from './pages/MainPage';
import { OnboardingPage } from './pages/OnboardingPage';
import { SignupPage } from './pages/SignupPage';

/**
 * 화면 흐름
 * 비로그인 → /login · /signup
 * 로그인 → (수준 진단 전이면) /onboarding → /
 */
function App() {
  return (
    <Routes>
      <Route element={<GuestOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
      </Route>

      {/* 네이버 로그인 화면에서 돌아오는 곳 (로그인 전후 상관없이 열려야 해요) */}
      <Route path={NAVER_CALLBACK_PATH} element={<NaverCallbackPage />} />

      <Route element={<RequireAuth />}>
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route element={<RequireLevel />}>
          <Route path="/" element={<MainPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
