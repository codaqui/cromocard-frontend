import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { PENDING_REDIRECT_KEY, rememberRedirectAfterLogin } from '@/routes/guards/loginRedirect';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { UserRole } from '@/types/authenticated-user';

import { authApi } from '../../auth.api';
import { LoginPanel } from './LoginPanel';

vi.mock('../../auth.api', () => ({ authApi: { login: vi.fn(), restore: vi.fn() } }));

const routes = [
  { path: paths.login, element: <LoginPanel /> },
  { path: paths.dashboard, element: <p>Home do cliente</p> },
  { path: paths.backoffice.dashboard, element: <p>BackOffice</p> },
  { path: '/colecao', element: <p>Página pedida antes do login</p> },
  { path: paths.checkEmail, element: <p>Confirme seu e-mail</p> },
];

function sessionFor(role: UserRole) {
  return { accessToken: 'token', user: { id: 'user-1', name: 'Ana', role } };
}

function rejectWith(status: number, code: string, message: string) {
  vi.mocked(authApi.login).mockRejectedValue(new ApiError({ status, code, message }));
}

async function submitLogin() {
  await userEvent.type(screen.getByLabelText('E-mail ou nome de usuário'), 'ana@cromocard.dev');
  await userEvent.type(screen.getByLabelText('Senha'), 'Senha@Forte1');
  await userEvent.click(screen.getByRole('button', { name: 'Entrar na Plataforma' }));
}

describe('LoginPanel', () => {
  beforeEach(() => {
    vi.mocked(authApi.login).mockReset();
  });

  it('CA1: entra e abre a home da área Cliente', async () => {
    vi.mocked(authApi.login).mockResolvedValue(sessionFor('CUSTOMER'));
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByText('Home do cliente')).toBeInTheDocument();
    expect(vi.mocked(authApi.login).mock.calls[0]?.[0]).toEqual({
      login: 'ana@cromocard.dev',
      password: 'Senha@Forte1',
      rememberMe: false,
    });
  });

  it('CA3: o administrador vai para o BackOffice', async () => {
    vi.mocked(authApi.login).mockResolvedValue(sessionFor('ADMIN'));
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByText('BackOffice')).toBeInTheDocument();
  });

  it('volta para a página protegida que a pessoa tentou abrir', async () => {
    vi.mocked(authApi.login).mockResolvedValue(sessionFor('CUSTOMER'));
    renderWithProviders({ routes, initialPath: `${paths.login}?redirect=/colecao` });

    await submitLogin();

    expect(await screen.findByText('Página pedida antes do login')).toBeInTheDocument();
  });

  it('CA4 e L16: volta para a carta guardada e esquece a origem depois do login', async () => {
    rememberRedirectAfterLogin('/colecao');
    vi.mocked(authApi.login).mockResolvedValue(sessionFor('CUSTOMER'));
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByText('Página pedida antes do login')).toBeInTheDocument();
    expect(sessionStorage.getItem(PENDING_REDIRECT_KEY)).toBeNull();
  });

  it.each(['//site-malicioso.com', '/%5Csite-malicioso.com', 'https://site-malicioso.com'])(
    'ignora redirect para fora do app (%s)',
    async (redirect) => {
      vi.mocked(authApi.login).mockResolvedValue(sessionFor('CUSTOMER'));
      renderWithProviders({ routes, initialPath: `${paths.login}?redirect=${redirect}` });

      await submitLogin();

      expect(await screen.findByText('Home do cliente')).toBeInTheDocument();
    },
  );

  it('CA4: mostra "E-mail ou senha incorretos" vindo da API', async () => {
    rejectWith(401, 'INVALID_CREDENTIALS', 'E-mail ou senha incorretos');
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByRole('alert')).toHaveTextContent('E-mail ou senha incorretos');
  });

  it('CA5: mostra o erro no campo e não chama a API com login e senha vazios', async () => {
    renderWithProviders({ routes, initialPath: paths.login });

    await userEvent.click(screen.getByRole('button', { name: 'Entrar na Plataforma' }));

    expect(await screen.findByText('Informe o e-mail ou o nome de usuário')).toBeInTheDocument();
    expect(screen.getByText('Informe a senha')).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('R10: entra com o @ de usuário em vez de e-mail', async () => {
    vi.mocked(authApi.login).mockResolvedValue(sessionFor('SELLER'));
    renderWithProviders({ routes, initialPath: paths.login });

    await userEvent.type(screen.getByLabelText('E-mail ou nome de usuário'), '@bia.vendas');
    await userEvent.type(screen.getByLabelText('Senha'), 'Senha@Forte1');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na Plataforma' }));

    expect(vi.mocked(authApi.login).mock.calls[0]?.[0]).toEqual({
      login: '@bia.vendas',
      password: 'Senha@Forte1',
      rememberMe: false,
    });
  });

  it('CA6: mostra a mensagem de conta suspensa', async () => {
    const message = 'Sua conta está suspensa. Entre em contato com o suporte.';
    rejectWith(403, 'ACCOUNT_SUSPENDED', message);
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('CCD052 CA6: conta excluída oferece Reativar conta, que reativa com as mesmas credenciais e entra', async () => {
    rejectWith(403, 'ACCOUNT_DELETED', 'Esta conta foi excluída. Você pode pedir a reativação.');
    vi.mocked(authApi.restore).mockResolvedValue(sessionFor('CUSTOMER'));
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Esta conta foi excluída. Quer voltar? Reativar conta.',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Reativar conta' }));

    expect(await screen.findByText('Home do cliente')).toBeInTheDocument();
    expect(vi.mocked(authApi.restore).mock.calls[0]?.[0]).toEqual({
      login: 'ana@cromocard.dev',
      password: 'Senha@Forte1',
      rememberMe: false,
    });
  });

  it('CCD052 L5: mostra o aviso depois de excluir a conta', () => {
    renderWithProviders({ routes, initialPath: `${paths.login}?conta-excluida=1` });

    expect(screen.getByRole('status')).toHaveTextContent('Sua conta foi excluída.');
  });

  it('e-mail não confirmado oferece o reenvio da confirmação', async () => {
    rejectWith(403, 'EMAIL_NOT_VERIFIED', 'Confirme seu e-mail para entrar');
    renderWithProviders({ routes, initialPath: paths.login });

    await submitLogin();

    expect(await screen.findByRole('alert')).toHaveTextContent('Confirme seu e-mail para entrar');
    expect(screen.getByRole('link', { name: 'Reenviar confirmação' })).toHaveAttribute(
      'href',
      `${paths.checkEmail}?email=ana%40cromocard.dev`,
    );
  });

  it('mostra o aviso de senha alterada', () => {
    renderWithProviders({
      routes,
      initialPath: `${paths.login}?senha-alterada=1`,
    });

    expect(screen.getByRole('status')).toHaveTextContent('Senha alterada. Entre com a senha nova.');
  });

  it('mostra o aviso de e-mail confirmado', () => {
    renderWithProviders({
      routes,
      initialPath: `${paths.login}?confirmado=1`,
    });

    expect(screen.getByRole('status')).toHaveTextContent('E-mail confirmado. Agora é só entrar.');
  });

  it('e-mail não confirmado com login por @ não manda o @ como e-mail no link', async () => {
    rejectWith(403, 'EMAIL_NOT_VERIFIED', 'Confirme seu e-mail para entrar');
    renderWithProviders({ routes, initialPath: paths.login });

    await userEvent.type(screen.getByLabelText('E-mail ou nome de usuário'), '@bia.vendas');
    await userEvent.type(screen.getByLabelText('Senha'), 'Senha@Forte1');
    await userEvent.click(screen.getByRole('button', { name: 'Entrar na Plataforma' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Confirme seu e-mail para entrar');
    expect(screen.getByRole('link', { name: 'Reenviar confirmação' })).toHaveAttribute(
      'href',
      paths.checkEmail,
    );
  });
});
