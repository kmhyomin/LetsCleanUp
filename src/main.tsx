import { StrictMode } from 'react';
import type { ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from 'styled-components';
import { ConfigMissing } from './components/ConfigMissing';
import { missingEnvKeys } from './lib/env';
import { GlobalStyle } from './styles/GlobalStyle';
import { theme } from './styles/theme';

const root = createRoot(document.getElementById('root')!);

/** Firebase 없이도 그릴 수 있는 안내 화면 */
const renderNotice = (node: ReactNode) =>
  root.render(
    <StrictMode>
      <ThemeProvider theme={theme}>
        <GlobalStyle />
        {node}
      </ThemeProvider>
    </StrictMode>,
  );

// 필수 설정(환경 변수)이 빠져 있으면 Firebase 를 초기화하기 전에 멈추고 안내 화면을 보여줘요.
// (그냥 실행하면 Firebase 가 앱을 그리기도 전에 에러를 내서 흰 화면이 돼요)
const missing = missingEnvKeys();
if (missing.length > 0) {
  console.error('[깨끗해지자] 필수 환경 변수가 비어 있어요:', missing.join(', '));
  renderNotice(<ConfigMissing missing={missing} />);
} else {
  import('./bootstrap')
    .then(({ renderApp }) => renderApp(root))
    .catch((error: unknown) => {
      console.error('[깨끗해지자] 앱을 불러오지 못했어요.', error);
      renderNotice(<ConfigMissing missing={[]} loadError />);
    });
}
