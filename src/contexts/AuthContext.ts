import { createContext } from 'react';

import type { AuthenticatedUser } from '@/types/authenticated-user';

export interface AuthContextValue {
  user: AuthenticatedUser | null;
  isRestoringSession: boolean;
  hasSignedOut: boolean;
  /** Para onde as guardas mandam quem acabou de sair; sem valor, a home. */
  signedOutRedirect?: string;
  signIn: (accessToken: string) => void;
  signOut: (redirectTo?: string) => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
