import type { UserRole } from '@/types/authenticated-user';

export interface SessionUser {
  id: string;
  name: string;
  role: UserRole;
}

export interface AuthSession {
  accessToken: string;
  user: SessionUser;
}

export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'CUSTOMER' | 'SELLER';
  termsAccepted: true;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  emailVerified: boolean;
}

export interface GoogleLoginInput {
  idToken: string;
  rememberMe: boolean;
}

/** As mesmas credenciais do login que recebeu `ACCOUNT_DELETED` (CCD052, R10). */
export type RestoreInput =
  { login: string; password: string; rememberMe: boolean } | GoogleLoginInput;

export const authErrorCodes = {
  emailNotVerified: 'EMAIL_NOT_VERIFIED',
  accountDeleted: 'ACCOUNT_DELETED',
  emailAlreadyRegistered: 'EMAIL_ALREADY_REGISTERED',
  invalidVerificationToken: 'INVALID_VERIFICATION_TOKEN',
  invalidResetToken: 'INVALID_RESET_TOKEN',
} as const;

export type AuthErrorCode = (typeof authErrorCodes)[keyof typeof authErrorCodes];

export interface PasswordStatus {
  hasPassword: boolean;
}
