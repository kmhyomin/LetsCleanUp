import { useState } from 'react';
import { toAuthErrorMessage } from '../api/auth';

/** 로그인 · 가입 요청의 진행 중 상태와 에러 문구를 관리해요. */
export function useAuthAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (action: () => Promise<unknown>, onSuccess?: () => void) => {
    setPending(true);
    setError(null);
    try {
      await action();
      onSuccess?.();
    } catch (e) {
      setError(toAuthErrorMessage(e));
    } finally {
      setPending(false);
    }
  };

  return { pending, error, setError, run };
}
