import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // Windows 의 파일 변경 알림은 가끔 저장 이벤트를 놓쳐서, 옛 코드가 계속 서빙되며 흰 화면이 났어요.
      // 알림 대신 0.1초마다 직접 확인(polling)해서 저장을 놓치지 않게 하고,
      // 쓰기가 끝날 때까지 잠깐 기다렸다 읽어 반쯤 저장된 내용을 읽지 않게 해요.
      usePolling: true,
      interval: 100,
      awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 50 },
    },
  },
});
