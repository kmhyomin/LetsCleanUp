import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    watch: {
      // 파일을 연달아 저장할 때 쓰기가 끝나기 전 내용을 읽어 HMR 이 중간 상태로 굳는 문제 방지
      // (Windows 에서 저장 직후 흰 화면 · "is not defined" 에러가 나던 원인)
      awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 50 },
    },
  },
});
