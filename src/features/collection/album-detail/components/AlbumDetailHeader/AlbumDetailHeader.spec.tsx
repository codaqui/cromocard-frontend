import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { CollectionAlbum } from '../../album-detail.types';
import { AlbumDetailHeader } from './AlbumDetailHeader';

const COPA: CollectionAlbum = {
  albumId: 'copa',
  title: 'Copa do Mundo 2026',
  publisher: 'Panini',
  coverUrl: 'https://cdn/copa.png',
  totalCards: 54,
  category: { id: 'futebol', name: 'Futebol' },
  counts: { all: 54, owned: 44, missing: 10, duplicateCards: 7, extraCopies: 7 },
  estimatedValue: '12785.00',
  collectionAlbums: [
    { albumId: 'copa', title: 'Copa do Mundo 2026' },
    { albumId: 'destinos', title: 'Destinos Brilhantes' },
  ],
};

function renderHeader(album: CollectionAlbum = COPA, onAddCard = vi.fn()) {
  renderWithProviders({
    routes: [
      {
        path: paths.albumDetail,
        element: <AlbumDetailHeader album={album} onAddCard={onAddCard} />,
      },
      { path: paths.albums, element: <h1>Meus álbuns</h1> },
    ],
    initialPath: '/albuns/copa',
  });
  return onAddCard;
}

describe('AlbumDetailHeader', () => {
  it('R11: mostra o caminho, a capa, o título, a editora, a categoria e o total de cartas', () => {
    renderHeader();

    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent(
      'Início/Álbuns/Copa do Mundo 2026',
    );
    expect(screen.getByRole('img', { name: 'Copa do Mundo 2026' })).toHaveAttribute(
      'src',
      'https://cdn/copa.png',
    );
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Copa do Mundo 2026');
    expect(screen.getByText('54 cartas catalogadas').parentElement).toHaveTextContent(
      'Panini • Futebol • 54 cartas catalogadas',
    );
  });

  it('R11: sem editora, categoria e capa, mostra só o total e o marcador da capa', () => {
    renderHeader({ ...COPA, publisher: null, category: null, coverUrl: null });

    expect(screen.getByText('54 cartas catalogadas').parentElement).toHaveTextContent(
      /^54 cartas catalogadas$/,
    );
    expect(screen.getByRole('img', { name: 'Copa do Mundo 2026' }).tagName).toBe('SPAN');
  });

  it('R2: "Álbuns" no caminho volta à lista de álbuns', async () => {
    renderHeader();

    await userEvent.click(screen.getByRole('link', { name: 'Álbuns' }));

    expect(await screen.findByRole('heading', { name: 'Meus álbuns' })).toBeInTheDocument();
  });

  it('R11: o seletor "COLEÇÃO:" lista os álbuns da coleção, com o atual escolhido', () => {
    renderHeader();

    const select = screen.getByLabelText('COLEÇÃO:');
    expect(select).toHaveValue('copa');
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual([
      'Copa do Mundo 2026',
      'Destinos Brilhantes',
    ]);
  });

  it('R13: "+ Adicionar carta" avisa a página e "Compartilhar progresso" fica ativo (CCD020 R2)', async () => {
    const onAddCard = renderHeader();

    await userEvent.click(screen.getByRole('button', { name: '+ Adicionar carta' }));

    expect(onAddCard).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Compartilhar progresso' })).toBeEnabled();
  });

  it('CCD035 R2: o "⋯" abre o menu do álbum com "Resetar progresso"', async () => {
    renderHeader();

    await userEvent.click(screen.getByRole('button', { name: 'Mais ações do álbum' }));

    expect(screen.getByRole('menuitem', { name: 'Resetar progresso' })).toBeInTheDocument();
  });
});
