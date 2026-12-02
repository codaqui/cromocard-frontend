import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { authApi } from '../../auth.api';
import { AccountSecuritySection } from './AccountSecuritySection';

vi.mock('../../auth.api', () => ({
  authApi: { getPasswordStatus: vi.fn(), changePassword: vi.fn() },
}));

const api = vi.mocked(authApi);

function renderSection() {
  renderWithProviders({
    routes: [{ path: '/', element: <AccountSecuritySection /> }],
    initialPath: '/',
  });
}

async function submitChange() {
  await userEvent.click(await screen.findByRole('button', { name: 'Alterar senha' }));
  await userEvent.type(screen.getByLabelText('SENHA ATUAL'), 'Senha@Atual1');
  await userEvent.type(screen.getByLabelText('NOVA SENHA'), 'Senha@Nova12');
  await userEvent.type(screen.getByLabelText('CONFIRMAR NOVA SENHA'), 'Senha@Nova12');
  const dialog = screen.getByRole('dialog', { name: 'Alterar senha' });
  const buttons = screen.getAllByRole('button', { name: 'Alterar senha' });
  await userEvent.click(buttons.find((button) => dialog.contains(button)) as HTMLElement);
}

describe('AccountSecuritySection', () => {
  beforeEach(() => {
    api.getPasswordStatus.mockResolvedValue({ hasPassword: true });
    api.changePassword.mockResolvedValue(undefined);
  });

  it('CA3: troca a senha, fecha o modal e mostra "Senha alterada"', async () => {
    renderSection();

    await submitChange();

    expect(await screen.findByText('Senha alterada')).toBeInTheDocument();
    expect(screen.getByText('Use a senha nova no próximo login.')).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.changePassword).toHaveBeenCalledTimes(1);
  });

  it('CA4: senha atual incorreta mantém o modal aberto com o rótulo em vermelho', async () => {
    api.changePassword.mockRejectedValue(
      new ApiError({ status: 422, code: 'CURRENT_PASSWORD_INCORRECT', message: 'x' }),
    );
    renderSection();

    await submitChange();

    expect(await screen.findByLabelText('Senha atual • senha atual incorreta')).toBeInTheDocument();
    expect(screen.queryByText('Senha alterada')).not.toBeInTheDocument();
  });

  it('CA6: o "Cancelar" fecha o modal sem chamar a API', async () => {
    renderSection();

    await userEvent.click(await screen.findByRole('button', { name: 'Alterar senha' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.changePassword).not.toHaveBeenCalled();
  });

  it('L7: conta só Google mostra "Conta vinculada ao Google" sem o botão', async () => {
    api.getPasswordStatus.mockResolvedValue({ hasPassword: false });
    renderSection();

    expect(await screen.findByText('Conta vinculada ao Google')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Alterar senha' })).not.toBeInTheDocument();
  });

  it('avisa quando não carrega a senha da conta', async () => {
    api.getPasswordStatus.mockRejectedValue(new ApiError({ status: 500, code: 'X', message: 'x' }));
    renderSection();

    expect(
      await screen.findByText('Não foi possível carregar a senha da conta.'),
    ).toBeInTheDocument();
  });

  it('CA3: fechar o aviso "Senha alterada" o tira da tela', async () => {
    renderSection();
    await submitChange();
    expect(await screen.findByText('Senha alterada')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText('Senha alterada')).not.toBeInTheDocument();
  });
});
