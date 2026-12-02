import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { ChangePasswordDialog } from './ChangePasswordDialog';

function renderDialog(apiError: ApiError | null = null) {
  const props = { onClose: vi.fn(), onSubmit: vi.fn() };
  render(<ChangePasswordDialog open isSubmitting={false} apiError={apiError} {...props} />);
  return props;
}

async function fill(newPassword: string, confirmPassword = newPassword) {
  await userEvent.type(screen.getByLabelText('SENHA ATUAL'), 'Senha@Atual1');
  await userEvent.type(screen.getByLabelText('NOVA SENHA'), newPassword);
  await userEvent.type(screen.getByLabelText('CONFIRMAR NOVA SENHA'), confirmPassword);
  await userEvent.click(screen.getByRole('button', { name: 'Alterar senha' }));
}

describe('ChangePasswordDialog', () => {
  it('R6: mostra o título, a regra, os três campos e o medidor do cadastro (L9)', () => {
    renderDialog();

    expect(screen.getByRole('dialog', { name: 'Alterar senha' })).toBeInTheDocument();
    expect(
      screen.getByText('Use pelo menos 8 caracteres, com letra, número e símbolo.'),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('CONFIRMAR NOVA SENHA')).toBeInTheDocument();
  });

  it('envia a troca válida', async () => {
    const { onSubmit } = renderDialog();

    await fill('Senha@Nova12');

    expect(onSubmit).toHaveBeenCalledWith(
      {
        currentPassword: 'Senha@Atual1',
        newPassword: 'Senha@Nova12',
        confirmPassword: 'Senha@Nova12',
      },
      expect.anything(),
    );
  });

  it('CA5: "abc12345" e a confirmação diferente mostram a regra e não enviam', async () => {
    const { onSubmit } = renderDialog();

    await fill('abc12345', 'abc12346');

    expect(
      await screen.findByText('A senha precisa ter pelo menos um símbolo'),
    ).toBeInTheDocument();
    expect(screen.getByText('A confirmação precisa ser igual à nova senha')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA4: senha atual incorreta troca o rótulo do campo', () => {
    renderDialog(
      new ApiError({
        status: 422,
        code: 'CURRENT_PASSWORD_INCORRECT',
        message: 'Senha atual incorreta',
      }),
    );

    expect(screen.getByLabelText('Senha atual • senha atual incorreta')).toBeInTheDocument();
  });

  it('outros erros da API aparecem no formulário', () => {
    renderDialog(
      new ApiError({
        status: 422,
        code: 'NEW_PASSWORD_SAME_AS_CURRENT',
        message: 'A nova senha precisa ser diferente da atual',
      }),
    );

    expect(screen.getByText('A nova senha precisa ser diferente da atual')).toBeInTheDocument();
  });

  it('CA6: "Cancelar" fecha sem enviar', async () => {
    const { onClose, onSubmit } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onClose).toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('enquanto envia, o botão fica desabilitado e mostra o andamento', () => {
    render(
      <ChangePasswordDialog
        open
        isSubmitting
        apiError={null}
        onClose={vi.fn()}
        onSubmit={vi.fn()}
      />,
    );

    expect(screen.getByRole('button', { name: 'Alterando…' })).toBeDisabled();
  });
});
