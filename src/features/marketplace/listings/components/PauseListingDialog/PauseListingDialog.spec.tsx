import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { sellerListing } from '../../test/listingsFixtures';
import { PauseListingDialog } from './PauseListingDialog';

function renderDialog(error?: string) {
  const handlers = { onConfirm: vi.fn(), onCancel: vi.fn() };
  render(
    <PauseListingDialog listing={sellerListing()} isPausing={false} error={error} {...handlers} />,
  );
  return handlers;
}

describe('PauseListingDialog', () => {
  it('R10: mostra o aviso e confirma em "Pausar anúncio", sem pedir motivo', async () => {
    const { onConfirm } = renderDialog();

    expect(
      screen.getByText(
        'O anúncio sai do marketplace temporariamente. Você pode reativá-lo quando quiser.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByText('Ativo')).toBeInTheDocument();
    expect(screen.queryByText('Motivo da pausa')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /Pausar anúncio/ }));

    expect(onConfirm).toHaveBeenCalled();
  });

  it('CA24: Cancelar fecha a caixa e não pausa', async () => {
    const { onConfirm, onCancel } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('CA7: mostra o alerta da compra em andamento', () => {
    renderDialog('Este anúncio tem uma compra em andamento e não pode ser pausado agora');

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Este anúncio tem uma compra em andamento e não pode ser pausado agora',
    );
  });
});
