import { createContext } from 'react';
import type { User } from 'firebase/auth';

export interface AuthState {
  /** 로그인한 사용자 (없으면 null) */
  user: User | null;
  /** Firebase 가 로그인 상태를 확인하는 중인지 */
  initializing: boolean;
}

export const AuthContext = createContext<AuthState>({ user: null, initializing: true });
