import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { AlbumCard } from '../../album-detail.types';
import { AlbumCardTile } from './AlbumCardTile';

const COURTOIS: AlbumCard = {
  cardId: 'courtois',
  number: '1',
  name: 'Thibaut Courtois',
  description: 'Bélgica • Goleiro (GK)',
  variant: 'BASE FOIL',
  frontImageUrl: 'https://cdn/courtois.png',
  status: 'OWNED',
  quantity: 1,
  averagePrice: '380.00',
};

const actions = {
  mark: vi.fn(),
  setQuantity: vi.fn(),
  decrement: vi.fn(),
  askRemove: vi.fn(),
  isSaving: () => false,
};

function renderTile(card: AlbumCard) {
  renderWithProviders({
    routes: [{ path: paths.albumDetail, element: <AlbumCardTile card={card} actions={actions} /> }],
    initialPath: '/albuns/copa',
  });
  return screen.getByRole('article', { name: card.name });
}

describe('AlbumCardTile', () => {
  it('R9: mostra número, variante, imagem, nome, subtítulo e o preço médio', () => {
    const tile = renderTile(COURTOIS);

    expect(within(tile).getByText('#01')).toBeInTheDocument();
    expect(within(tile).getByText('BASE FOIL')).toBeInTheDocument();
    expect(within(tile).getByRole('img', { name: 'Thibaut Courtois' })).toHaveAttribute(
      'src',
      'https://cdn/courtois.png',
    );
    expect(within(tile).getByRole('heading', { name: 'Thibaut Courtois' })).toBeInTheDocument();
    expect(within(tile).getByText('Bélgica • Goleiro (GK)')).toBeInTheDocument();
    expect(within(tile).getByText('Preço médio:').nextSibling).toHaveTextContent(/R\$\s380,00/);
  });

  it('R9: sem variante, subtítulo e preço, mostra só o que existe e "—" no preço', () => {
    const tile = renderTile({ ...COURTOIS, variant: null, description: null, averagePrice: null });

    expect(within(tile).queryByText('BASE FOIL')).not.toBeInTheDocument();
    expect(within(tile).queryByText('Bélgica • Goleiro (GK)')).not.toBeInTheDocument();
    expect(within(tile).getByText('—')).toBeInTheDocument();
  });

  it('R5: a repetida mostra o selo com as cópias a mais e o marcador Repetida selecionado', () => {
    const tile = renderTile({ ...COURTOIS, status: 'DUPLICATE', quantity: 3 });

    expect(within(tile).getByText('2 REPETIDAS')).toBeInTheDocument();
    expect(within(tile).getByRole('button', { name: 'Repetida' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(within(tile).getByLabelText('Qtd: 3')).toHaveTextContent('3');
  });

  it('CCD018 R2: o "−" e a lixeira do cartão agem sobre aquela carta', async () => {
    const tile = renderTile(COURTOIS);

    await userEvent.click(within(tile).getByRole('button', { name: 'Diminuir a quantidade' }));
    await userEvent.click(within(tile).getByRole('button', { name: 'Remover da coleção' }));

    expect(actions.decrement).toHaveBeenCalledWith(COURTOIS);
    expect(actions.askRemove).toHaveBeenCalledWith(COURTOIS);
    expect(
      within(tile).getByRole('link', { name: 'Ver Detalhes de Thibaut Courtois' }),
    ).toHaveAttribute('href', '/cartas/courtois');
  });

  it('CCD014 R2: o marcador do cartão marca aquela carta', async () => {
    const tile = renderTile(COURTOIS);

    await userEvent.click(within(tile).getByRole('button', { name: 'Repetida' }));

    expect(actions.mark).toHaveBeenCalledWith(COURTOIS, 'DUPLICATE');
  });

  it('CCD017 R2: o "+" do cartão muda a quantidade daquela carta', async () => {
    const tile = renderTile(COURTOIS);

    await userEvent.click(within(tile).getByRole('button', { name: 'Aumentar a quantidade' }));

    expect(actions.setQuantity).toHaveBeenCalledWith(COURTOIS, 2);
  });

  it('CCD018 CA4: na carta faltante a lixeira fica desabilitada', () => {
    const tile = renderTile({ ...COURTOIS, status: 'MISSING', quantity: 0 });

    expect(within(tile).getByRole('button', { name: 'Remover da coleção' })).toBeDisabled();
  });
});
