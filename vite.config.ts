import react from '@vitejs/plugin-react';
import type { IncomingMessage } from 'node:http';
import { defineConfig, loadEnv } from 'vite';
import type { Plugin } from 'vite';

/** 서버 함수(api/*.ts)가 쓰는 비밀 환경 변수 — 로컬에서는 .env.local 에서 읽어 process.env 에 넣어요 */
const SERVER_ENV_KEYS = ['VITE_NAVER_CLIENT_ID', 'NAVER_CLIENT_SECRET', 'FIREBASE_SERVICE_ACCOUNT'];

async function readBody(req: IncomingMessage) {
  const chunks: Buffer[] = [];
  for await (const chunk of req) chunks.push(chunk as Buffer);
  return Buffer.concat(chunks);
}

/**
 * 로컬 개발 서버에서도 Vercel 서버 함수(/api/naver-login)를 쓸 수 있게 연결해요.
 * (배포 환경에서는 Vercel 이 api/naver-login.ts 를 직접 실행해요)
 */
function devApi(): Plugin {
  return {
    name: 'lcu-dev-api',
    apply: 'serve',
    configureServer(server) {
      server.middlewares.use('/api/naver-login', async (req, res, next) => {
        if (req.method !== 'POST') return next();
        try {
          const mod = (await server.ssrLoadModule('/api/naver-login.ts')) as {
            POST: (request: Request) => Promise<Response>;
          };
          const response = await mod.POST(
            new Request('http://localhost/api/naver-login', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: await readBody(req),
            }),
          );
          res.statusCode = response.status;
          response.headers.forEach((value, key) => res.setHeader(key, value));
          res.end(await response.text());
        } catch (error) {
          next(error);
        }
      });
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  for (const key of SERVER_ENV_KEYS) {
    if (env[key] && !process.env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [react(), devApi()],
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
  };
});
