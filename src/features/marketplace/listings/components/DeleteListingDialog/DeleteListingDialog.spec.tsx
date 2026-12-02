import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { sellerListing } from '../../test/listingsFixtures';
import { DeleteListingDialog } from './DeleteListingDialog';

function renderDialog(props: { error?: string; isDeleting?: boolean } = {}) {
  const handlers = { onConfirm: vi.fn(), onCancel: vi.fn() };
  render(
    <DeleteListingDialog
      listing={sellerListing({ status: 'PAUSED' })}
      isDeleting={props.isDeleting ?? false}
      error={props.error}
      {...handlers}
    />,
  );
  return handlers;
}

const deleteButton = () => screen.getByRole('button', { name: /Excluir definitivamente/ });

describe('DeleteListingDialog', () => {
  it('R7: mostra o aviso permanente, o anúncio e as consequências', () => {
    renderDialog();

    expect(screen.getByRole('alertdialog', { name: 'Excluir anúncio?' })).toBeInTheDocument();
    expect(screen.getByText('Esta ação é permanente e não pode ser desfeita.')).toBeInTheDocument();
    expect(screen.getByText('Charizard VMAX Shiny')).toBeInTheDocument();
    expect(screen.getByText('Destinos Brilhantes • Mint • R$ 1.850,00')).toBeInTheDocument();
    expect(
      screen.getByText('A carta sai definitivamente do marketplace e da sua loja pública.'),
    ).toBeInTheDocument();
  });

  it('CA18: "Excluir definitivamente" só habilita com a caixa marcada', async () => {
    const { onConfirm } = renderDialog();

    expect(deleteButton()).toBeDisabled();
    await userEvent.click(screen.getByLabelText('Entendo que esta ação não pode ser desfeita'));
    expect(deleteButton()).toBeEnabled();
    await userEvent.click(deleteButton());

    expect(onConfirm).toHaveBeenCalled();
  });

  it('CA5: Cancelar fecha sem excluir', async () => {
    const { onConfirm, onCancel } = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('CA19: mostra o bloqueio de pedidos em andamento', () => {
    renderDialog({ error: 'Este anúncio tem pedidos em andamento e não pode ser excluído' });

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Este anúncio tem pedidos em andamento e não pode ser excluído',
    );
  });

  it('trava os botões enquanto exclui', () => {
    renderDialog({ isDeleting: true });

    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: /Aguarde/ })).toBeDisabled();
  });

  it('mostra a imagem da carta quando ela existe', () => {
    const { container } = render(
      <DeleteListingDialog
        listing={sellerListing({
          card: { id: 'c', name: 'Mewtwo', frontImageUrl: 'https://cdn/mewtwo.png', album: null },
        })}
        isDeleting={false}
        onConfirm={vi.fn()}
        onCancel={vi.fn()}
      />,
    );

    expect(
      container.ownerDocument.querySelector('img[src="https://cdn/mewtwo.png"]'),
    ).not.toBeNull();
  });
});
