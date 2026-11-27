import { Navigate, Route, Routes } from 'react-router';
import { GuestOnly, RequireAuth, RequireLevel } from './components/RouteGuards';
import { LoginPage } from './pages/LoginPage';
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
