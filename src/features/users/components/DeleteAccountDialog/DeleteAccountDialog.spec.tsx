import { fireEvent, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { usersApi } from '../../users.api';
import { DeleteAccountSection } from '../DeleteAccountSection/DeleteAccountSection';
import { toDeleteMeInput } from './deleteMeInput';

vi.mock('../../users.api', () => ({ usersApi: { deleteMe: vi.fn() } }));

const routes = [
  { path: paths.profile, element: <DeleteAccountSection /> },
  { path: paths.login, element: <p>Tela de login</p> },
];

const CONFIRM = 'Confirmar Exclusão da Conta';

function renderSection(signOut = vi.fn()) {
  renderWithProviders({ routes, initialPath: paths.profile, signOut });
  return signOut;
}

async function openDialog() {
  await userEvent.click(screen.getByRole('button', { name: 'Excluir minha conta' }));
}

async function fillConfirmation(value: string) {
  await userEvent.type(
    screen.getByLabelText('Para confirmar, digite EXCLUIR ou insira sua senha atual:'),
    value,
  );
  await userEvent.click(screen.getByLabelText('Entendi o que acontece com a minha conta.'));
}

describe('DeleteAccountDialog (CCD052)', () => {
  beforeEach(() => {
    vi.mocked(usersApi.deleteMe).mockReset();
  });

  it('R2: o bloco mostra o texto da exclusão com reativação', () => {
    renderSection();

    expect(screen.getByText(/Você pode reativá-la entrando de novo/)).toBeInTheDocument();
  });

  it('CA2: o botão fica desabilitado até a confirmação e a caixa', async () => {
    renderSection();
    await openDialog();

    expect(screen.getByRole('button', { name: CONFIRM })).toBeDisabled();
    await userEvent.type(
      screen.getByLabelText('Para confirmar, digite EXCLUIR ou insira sua senha atual:'),
      'Senha@Forte1',
    );
    expect(screen.getByRole('button', { name: CONFIRM })).toBeDisabled();
    await userEvent.click(screen.getByLabelText('Entendi o que acontece com a minha conta.'));
    expect(screen.getByRole('button', { name: CONFIRM })).toBeEnabled();
  });

  it('CA1: confirma com a senha, encerra a sessão e vai para o login', async () => {
    vi.mocked(usersApi.deleteMe).mockResolvedValue(undefined);
    const signOut = renderSection();
    await openDialog();
    await fillConfirmation('Senha@Forte1');

    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));

    expect(await screen.findByText('Tela de login')).toBeInTheDocument();
    expect(vi.mocked(usersApi.deleteMe).mock.calls[0]?.[0]).toEqual({ password: 'Senha@Forte1' });
    expect(signOut).toHaveBeenCalled();
  });

  it('CA3: confirmação recusada mostra que a confirmação é necessária', async () => {
    vi.mocked(usersApi.deleteMe).mockRejectedValue(
      new ApiError({ status: 422, code: 'CURRENT_PASSWORD_INCORRECT', message: 'x' }),
    );
    renderSection();
    await openDialog();
    await fillConfirmation('Senha@Errada1');

    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));

    expect(
      await screen.findByText('Confirme a exclusão com a sua senha atual ou digitando EXCLUIR.'),
    ).toBeInTheDocument();
  });

  it('L4: outros bloqueios mostram a mensagem da API', async () => {
    const message = 'Você tem pedidos em andamento. Conclua-os antes de excluir a conta.';
    vi.mocked(usersApi.deleteMe).mockRejectedValue(
      new ApiError({ status: 422, code: 'ORDERS_IN_PROGRESS', message }),
    );
    renderSection();
    await openDialog();
    await fillConfirmation('Senha@Forte1');

    await userEvent.click(screen.getByRole('button', { name: CONFIRM }));

    expect(await screen.findByText(message)).toBeInTheDocument();
  });

  it('CA4: Cancelar fecha o modal sem chamar a API', async () => {
    renderSection();
    await openDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('button', { name: CONFIRM })).not.toBeInTheDocument();
    expect(usersApi.deleteMe).not.toHaveBeenCalled();
  });

  it('L2: EXCLUIR vai como confirmation; o resto, como a senha', () => {
    expect(toDeleteMeInput('EXCLUIR')).toEqual({ confirmation: 'EXCLUIR' });
    expect(toDeleteMeInput('Senha@1')).toEqual({ password: 'Senha@1' });
  });

  it('CA2: enviar o formulário sem a caixa marcada não chama a API', async () => {
    renderSection();
    await openDialog();
    const field = screen.getByLabelText(
      'Para confirmar, digite EXCLUIR ou insira sua senha atual:',
    );
    await userEvent.type(field, 'senha-correta');

    fireEvent.submit(field);

    expect(usersApi.deleteMe).not.toHaveBeenCalled();
  });

  it('CA2: Enter sem marcar a caixa não envia a exclusão', async () => {
    renderSection();
    await openDialog();
    await fillConfirmation('senha-correta{Enter}');

    expect(usersApi.deleteMe).not.toHaveBeenCalled();
  });
});
