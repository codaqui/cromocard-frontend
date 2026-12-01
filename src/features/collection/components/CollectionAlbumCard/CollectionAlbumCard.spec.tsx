import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { CollectionAlbum } from '../../collection.types';
import { CollectionAlbumCard } from './CollectionAlbumCard';

const worldCup: CollectionAlbum = {
  albumId: 'a1',
  title: 'Copa do Mundo 2026',
  coverUrl: 'https://cdn.test/copa.png',
  publisher: 'Panini',
  description: 'Edição Oficial FIFA',
  year: 2026,
  category: { id: 'c1', name: 'Futebol / Esportes' },
  totalCards: 54,
  ownedCards: 44,
  missingCards: 10,
  extraCopies: 6,
  progressPercentage: 81.48,
  estimatedValue: '12785.00',
};

function renderCard(album: CollectionAlbum) {
  renderWithProviders({
    routes: [{ path: '/', element: <CollectionAlbumCard album={album} /> }],
    initialPath: '/',
  });
  return screen.getByRole('article', { name: album.title });
}

describe('CollectionAlbumCard', () => {
  it('CA1: mostra categoria, subtítulo, progresso, faltantes, repetidas, ano e valor', () => {
    const card = renderCard(worldCup);

    expect(card).toHaveTextContent('Futebol / Esportes');
    expect(card).toHaveTextContent('Panini • Edição Oficial FIFA');
    expect(card).toHaveTextContent('44 de 54 cartas');
    expect(card).toHaveTextContent('81% concluído');
    expect(card).toHaveTextContent('Faltantes10 cartas restantes');
    expect(card).toHaveTextContent('Repetidas6 a mais');
    expect(card).toHaveTextContent('Ano 2026');
    expect(card).toHaveTextContent(/R\$\s12\.785/);
    expect(within(card).getByRole('progressbar')).toHaveAttribute('value', '81.48');
  });

  it('CA1: "Abrir álbum" leva ao detalhe do álbum', () => {
    const card = renderCard(worldCup);

    expect(within(card).getByRole('link', { name: 'Abrir álbum' })).toHaveAttribute(
      'href',
      '/albuns/a1',
    );
  });

  it('CA14: com 90% mostra "QUASE COMPLETO!" e "Apenas 5 cartas!"', () => {
    const card = renderCard({
      ...worldCup,
      totalCards: 50,
      ownedCards: 45,
      missingCards: 5,
      progressPercentage: 90,
    });

    expect(card).toHaveTextContent('Quase completo!');
    expect(card).toHaveTextContent('Apenas 5 cartas!');
  });

  it('CA14: com 81% não mostra o selo', () => {
    const card = renderCard(worldCup);

    expect(card).not.toHaveTextContent('Quase completo!');
  });

  it('sem descrição, ano, categoria e capa mostra só a editora', () => {
    const card = renderCard({
      ...worldCup,
      description: null,
      year: null,
      category: null,
      coverUrl: null,
    });

    expect(card).toHaveTextContent('Panini');
    expect(card).not.toHaveTextContent('•');
    expect(card).not.toHaveTextContent('Ano');
    expect(card).not.toHaveTextContent('Futebol');
  });
});
