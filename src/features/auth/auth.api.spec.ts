import { beforeEach, describe, expect, it, vi } from 'vitest';

import { authApi } from './auth.api';

const http = vi.hoisted(() => ({
  get: vi.fn().mockResolvedValue(undefined),
  post: vi.fn().mockResolvedValue(undefined),
}));

vi.mock('@/lib/http', () => ({ api: http }));

describe('authApi', () => {
  beforeEach(() => {
    http.get.mockClear();
    http.post.mockClear();
  });

  it('entra com login e senha', async () => {
    const input = { login: 'ana@cromocard.dev', password: 'Senha@123', rememberMe: false };

    await authApi.login(input);

    expect(http.post).toHaveBeenCalledWith('/auth/login', input);
  });

  it('entra com o Google', async () => {
    await authApi.loginWithGoogle({ idToken: 'token-google', rememberMe: true });

    expect(http.post).toHaveBeenCalledWith('/auth/google', {
      idToken: 'token-google',
      rememberMe: true,
    });
  });

  it('reativa a conta excluída (CCD052)', async () => {
    const input = { login: 'ana@cromocard.dev', password: 'Senha@123', rememberMe: false };

    await authApi.restore(input);

    expect(http.post).toHaveBeenCalledWith('/auth/restore', input);
  });

  it('renova e encerra a sessão', async () => {
    await authApi.refresh();
    await authApi.logout();

    expect(http.post).toHaveBeenNthCalledWith(1, '/auth/refresh');
    expect(http.post).toHaveBeenNthCalledWith(2, '/auth/logout');
  });

  it('cadastra e confirma o e-mail', async () => {
    const request = { name: 'Ana', email: 'ana@cromocard.dev', password: 'Senha@123' };

    await authApi.register(request as never);
    await authApi.verifyEmail('token-email');
    await authApi.resendVerification({ email: 'ana@cromocard.dev' });

    expect(http.post).toHaveBeenNthCalledWith(1, '/auth/register', request);
    expect(http.post).toHaveBeenNthCalledWith(2, '/auth/verify-email', { token: 'token-email' });
    expect(http.post).toHaveBeenNthCalledWith(3, '/auth/verify-email/resend', {
      email: 'ana@cromocard.dev',
    });
  });

  it('pede e redefine a senha', async () => {
    await authApi.forgotPassword({ email: 'ana@cromocard.dev' });
    await authApi.resetPassword({ token: 'token-senha', password: 'Nova@1234' });

    expect(http.post).toHaveBeenNthCalledWith(1, '/auth/password/forgot', {
      email: 'ana@cromocard.dev',
    });
    expect(http.post).toHaveBeenNthCalledWith(2, '/auth/password/reset', {
      token: 'token-senha',
      password: 'Nova@1234',
    });
  });

  it('CCD051: consulta se a conta tem senha e altera a senha', async () => {
    const input = {
      currentPassword: 'Senha@Atual1',
      newPassword: 'Senha@Nova12',
      confirmPassword: 'Senha@Nova12',
    };

    await authApi.getPasswordStatus();
    await authApi.changePassword(input);

    expect(http.get).toHaveBeenCalledWith('/auth/password');
    expect(http.post).toHaveBeenCalledWith('/auth/password/change', input);
  });
});
