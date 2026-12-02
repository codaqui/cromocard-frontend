import { api } from '@/lib/http';

import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  ResendVerificationInput,
} from './auth.schemas';
import type {
  AuthSession,
  PasswordStatus,
  GoogleLoginInput,
  RegisteredUser,
  RegisterRequest,
  RestoreInput,
} from './auth.types';

export const authApi = {
  login: (input: LoginInput) => api.post<AuthSession>('/auth/login', input),
  loginWithGoogle: (input: GoogleLoginInput) => api.post<AuthSession>('/auth/google', input),
  restore: (input: RestoreInput) => api.post<AuthSession>('/auth/restore', input),
  refresh: () => api.post<AuthSession>('/auth/refresh'),
  logout: () => api.post<void>('/auth/logout'),
  register: (input: RegisterRequest) => api.post<RegisteredUser>('/auth/register', input),
  verifyEmail: (token: string) => api.post<void>('/auth/verify-email', { token }),
  resendVerification: (input: ResendVerificationInput) =>
    api.post<void>('/auth/verify-email/resend', input),
  forgotPassword: (input: ForgotPasswordInput) => api.post<void>('/auth/password/forgot', input),
  resetPassword: (input: { token: string; password: string }) =>
    api.post<void>('/auth/password/reset', input),
  getPasswordStatus: () => api.get<PasswordStatus>('/auth/password'),
  changePassword: (input: ChangePasswordInput) => api.post<void>('/auth/password/change', input),
};
