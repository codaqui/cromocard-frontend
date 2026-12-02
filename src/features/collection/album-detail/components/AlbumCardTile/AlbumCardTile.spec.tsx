import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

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

function renderTile(card: AlbumCard) {
  renderWithProviders({
    routes: [{ path: paths.albumDetail, element: <AlbumCardTile card={card} /> }],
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

  it('L12: marcadores, quantidade e lixeira aparecem sem ação até as stories donas', () => {
    const tile = renderTile(COURTOIS);

    for (const name of [
      'Possuo',
      'Falta',
      'Repetida',
      'Diminuir a quantidade',
      'Aumentar a quantidade',
      'Remover da coleção',
    ]) {
      expect(within(tile).getByRole('button', { name })).toBeDisabled();
    }
    expect(
      within(tile).getByRole('link', { name: 'Ver Detalhes de Thibaut Courtois' }),
    ).toHaveAttribute('href', '/cartas/courtois');
  });
});
