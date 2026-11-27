import { useCallback, useState } from 'react';
import type { SetStateAction } from 'react';

function read<T>(key: string, initialValue: T): T {
  try {
    const saved = window.localStorage.getItem(key);
    return saved !== null ? (JSON.parse(saved) as T) : initialValue;
  } catch {
    return initialValue;
  }
}

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => read(key, initialValue));

  /**
   * 값을 바꾸는 즉시 localStorage 에도 저장해요.
   * (저장 직후 페이지를 이동해 컴포넌트가 사라져도 값이 남도록)
   */
  const setStoredValue = useCallback(
    (next: SetStateAction<T>) => {
      setValue((prev) => {
        const resolved = next instanceof Function ? next(prev) : next;
        try {
          window.localStorage.setItem(key, JSON.stringify(resolved));
        } catch {
          // 저장 공간이 막힌 환경(시크릿 모드 등)에서는 무시
        }
        return resolved;
      });
    },
    [key],
  );

  return [value, setStoredValue] as const;
}

/** 사용자별로 저장 키를 나눠요. 예: lcu:{uid}:level */
export const userKey = (uid: string, name: string) => `lcu:${uid}:${name}`;
