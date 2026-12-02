import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ConfirmReceiptDialog } from './ConfirmReceiptDialog';

function renderDialog(overrides: Partial<Parameters<typeof ConfirmReceiptDialog>[0]> = {}) {
  const props = {
    open: true,
    isConfirming: false,
    onConfirm: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
  render(<ConfirmReceiptDialog {...props} />);
  return props;
}

const dialog = () => screen.getByRole('alertdialog', { name: 'Confirmar recebimento?' });

describe('ConfirmReceiptDialog', () => {
  it('CA14: mostra o título, o aviso da taxa e do reembolso, "Cancelar" e "Confirmar recebimento", sem o X de fechar', () => {
    renderDialog();

    expect(dialog()).toHaveAccessibleDescription(
      'Confira se a carta chegou como anunciada. Ao confirmar, o valor (menos a taxa de 5%) é liberado ao vendedor e o pedido é concluído. Depois disso não é possível pedir reembolso pela CromoCard.',
    );
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Confirmar recebimento' })).toBeEnabled();
    expect(screen.queryByRole('button', { name: 'Fechar' })).not.toBeInTheDocument();
  });

  it('CA4: "Confirmar recebimento" pede a confirmação', async () => {
    const { onConfirm, onCancel } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Confirmar recebimento' }));

    expect(onConfirm).toHaveBeenCalledOnce();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('CA6: "Cancelar" fecha sem confirmar', async () => {
    const { onConfirm, onCancel } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('CA12: confirmando, o botão fica em carregamento e não aceita um segundo clique nem o Esc', async () => {
    const { onConfirm, onCancel } = renderDialog({ isConfirming: true });
    const confirming = screen.getByRole('button', { name: 'Aguarde…' });

    await userEvent.click(confirming);
    await userEvent.keyboard('{Escape}');

    expect(confirming).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(onConfirm).not.toHaveBeenCalled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('CA12, CA21: o erro aparece dentro do diálogo, que continua aberto', () => {
    renderDialog({
      errorMessage:
        'A conta de recebimento do vendedor ainda não está pronta. O valor fica retido e é liberado assim que ela estiver.',
    });

    expect(dialog()).toBeVisible();
    expect(screen.getByRole('alert')).toHaveTextContent(
      'A conta de recebimento do vendedor ainda não está pronta.',
    );
  });

  it('não mostra nada fechado', () => {
    renderDialog({ open: false });

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
