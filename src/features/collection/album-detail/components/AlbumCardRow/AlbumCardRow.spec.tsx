import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { AlbumCard } from '../../album-detail.types';
import { AlbumCardRow } from './AlbumCardRow';

const MBAPPE: AlbumCard = {
  cardId: 'mbappe',
  number: '9',
  name: 'Kylian Mbappé',
  description: 'França • Atacante (ATK)',
  variant: 'REFRACTOR SILVERY',
  frontImageUrl: null,
  status: 'MISSING',
  quantity: 0,
  averagePrice: '2400.00',
};

const actions = {
  mark: vi.fn(),
  setQuantity: vi.fn(),
  decrement: vi.fn(),
  askRemove: vi.fn(),
  isSaving: () => false,
};

function renderRow(card: AlbumCard) {
  renderWithProviders({
    routes: [{ path: paths.albumDetail, element: <AlbumCardRow card={card} actions={actions} /> }],
    initialPath: '/albuns/copa',
  });
  return screen.getByRole('article', { name: card.name });
}

describe('AlbumCardRow', () => {
  it('R4: a linha da lista tem as mesmas informações do cartão da grade', () => {
    const row = renderRow(MBAPPE);

    expect(within(row).getByText('#09')).toBeInTheDocument();
    expect(within(row).getByRole('heading', { name: 'Kylian Mbappé' })).toBeInTheDocument();
    expect(within(row).getByText('França • Atacante (ATK)')).toBeInTheDocument();
    expect(within(row).getByText('REFRACTOR SILVERY')).toBeInTheDocument();
    expect(within(row).getByText('FALTANDO')).toBeInTheDocument();
    expect(within(row).getByText(/R\$\s2\.400,00/)).toBeInTheDocument();
    expect(within(row).getByRole('button', { name: 'Falta' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(row).getByLabelText('Qtd: 0')).toHaveTextContent('0');
    expect(
      within(row).getByRole('link', { name: 'Ver Detalhes de Kylian Mbappé' }),
    ).toHaveAttribute('href', '/cartas/mbappe');
  });

  it('R4: sem subtítulo e sem variante, a linha não mostra esses campos', () => {
    const row = renderRow({ ...MBAPPE, description: null, variant: null });

    expect(within(row).queryByText('França • Atacante (ATK)')).not.toBeInTheDocument();
    expect(within(row).queryByText('REFRACTOR SILVERY')).not.toBeInTheDocument();
  });

  it('CCD014 R2: na lista, o marcador também marca a carta', async () => {
    const row = renderRow(MBAPPE);

    await userEvent.click(within(row).getByRole('button', { name: 'Possuo' }));

    expect(actions.mark).toHaveBeenCalledWith(MBAPPE, 'OWNED');
  });

  it('CCD017 R2: na lista, o número editado muda a quantidade da carta', async () => {
    const row = renderRow({ ...MBAPPE, status: 'OWNED', quantity: 1 });

    await userEvent.click(within(row).getByRole('button', { name: 'Qtd: 1' }));
    await userEvent.type(
      within(row).getByRole('textbox', { name: 'Quantidade da carta' }),
      '{Backspace}4{Enter}',
    );

    expect(actions.setQuantity).toHaveBeenCalledWith(
      { ...MBAPPE, status: 'OWNED', quantity: 1 },
      4,
    );
  });

  it('CCD018 R2: a linha também tem o "−" e a lixeira', async () => {
    const owned = { ...MBAPPE, status: 'OWNED' as const, quantity: 1 };
    const row = renderRow(owned);

    await userEvent.click(within(row).getByRole('button', { name: 'Diminuir a quantidade' }));
    await userEvent.click(within(row).getByRole('button', { name: 'Remover da coleção' }));

    expect(actions.decrement).toHaveBeenCalledWith(owned);
    expect(actions.askRemove).toHaveBeenCalledWith(owned);
  });
});
