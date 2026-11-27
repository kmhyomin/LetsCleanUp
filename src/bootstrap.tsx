import { StrictMode } from 'react';
import type { Root } from 'react-dom/client';
import { BrowserRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ThemeProvider } from 'styled-components';
import { GlobalStyle } from './styles/GlobalStyle';
import { theme } from './styles/theme';
import { SpotlightRootDecorator } from '@enact/spotlight/SpotlightRootDecorator';
import { AuthProvider } from './contexts/AuthProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import App from './App.tsx';

// Enact Spotlight: 상하좌우 방향키(5-way) 포커스 이동을 앱 전체에 적용
const SpotlightApp = SpotlightRootDecorator(App);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60,
      retry: 1,
    },
  },
});

/** 앱 전체 그리기 (Firebase 등은 이 파일을 불러올 때 초기화돼요 → main.tsx 에서 설정 확인 후 불러와요) */
export function renderApp(root: Root) {
  root.render(
    <StrictMode>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider theme={theme}>
          <GlobalStyle />
          {/* 어느 화면에서 에러가 나도 흰 화면 대신 안내 화면을 보여줘요 */}
          <ErrorBoundary>
            <BrowserRouter>
              <AuthProvider>
                <SpotlightApp />
              </AuthProvider>
            </BrowserRouter>
          </ErrorBoundary>
        </ThemeProvider>
      </QueryClientProvider>
    </StrictMode>,
  );
}
