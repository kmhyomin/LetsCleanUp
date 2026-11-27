import { useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { AuthContext } from './AuthContext';
import type { AuthState } from './AuthContext';

interface Props {
  children: ReactNode;
}

/** Firebase 로그인 상태를 구독해서 앱 전체에 내려줘요. */
export function AuthProvider({ children }: Props) {
  const [state, setState] = useState<AuthState>({ user: null, initializing: true });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setState({ user, initializing: false });
    });
    return unsubscribe;
  }, []);

  return <AuthContext.Provider value={state}>{children}</AuthContext.Provider>;
}
