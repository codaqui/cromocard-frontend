import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { albumDetailApi } from '../../album-detail.api';
import type { CollectionAlbum } from '../../album-detail.types';
import { AlbumActionsMenu } from './AlbumActionsMenu';

vi.mock('../../album-detail.api', () => ({ albumDetailApi: { reset: vi.fn() } }));

const mocked = vi.mocked(albumDetailApi);

const COPA: CollectionAlbum = {
  albumId: 'copa',
  title: 'Copa do Mundo 2026',
  publisher: 'Panini',
  coverUrl: null,
  totalCards: 54,
  category: null,
  counts: { all: 54, owned: 44, missing: 10, duplicateCards: 6, extraCopies: 6 },
  estimatedValue: '12785.00',
  collectionAlbums: [],
};

function renderMenu(album: CollectionAlbum = COPA) {
  renderWithProviders({
    routes: [
      { path: paths.albumDetail, element: <AlbumActionsMenu album={album} /> },
      { path: paths.albumRemove, element: <h1>Remover álbum</h1> },
    ],
    initialPath: '/albuns/copa',
  });
}

const openMenu = () => userEvent.click(screen.getByRole('button', { name: 'Mais ações do álbum' }));

describe('AlbumActionsMenu', () => {
  beforeEach(() => vi.clearAllMocks());

  it('R2: o "⋯" abre o menu com "Resetar progresso" e "Remover da minha coleção"', async () => {
    renderMenu();

    await openMenu();

    const menu = screen.getByRole('menu');
    expect(
      within(menu)
        .getAllByRole('menuitem')
        .map((item) => item.textContent),
    ).toEqual(['Resetar progresso', 'Remover da minha coleção']);
    expect(screen.getByRole('button', { name: 'Mais ações do álbum' })).toHaveAttribute(
      'aria-expanded',
      'true',
    );
  });

  it('CA8: sem carta possuída, "Resetar progresso" fica desabilitado e não abre a confirmação', async () => {
    renderMenu({ ...COPA, counts: { ...COPA.counts, owned: 0, duplicateCards: 0 } });
    await openMenu();

    const reset = screen.getByRole('menuitem', { name: 'Resetar progresso' });
    await userEvent.click(reset);

    expect(reset).toHaveAttribute('aria-disabled', 'true');
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('L5: "Remover da minha coleção" leva à página da CCD011', async () => {
    renderMenu();
    await openMenu();

    await userEvent.click(screen.getByRole('menuitem', { name: 'Remover da minha coleção' }));

    expect(await screen.findByRole('heading', { name: 'Remover álbum' })).toBeInTheDocument();
  });

  it('CA1 e R7: confirmar o reset fecha o menu e mostra "Progresso do álbum resetado"', async () => {
    mocked.reset.mockResolvedValue({ albumId: 'copa', resetCards: 50, counts: COPA.counts });
    renderMenu();
    await openMenu();

    await userEvent.click(screen.getByRole('menuitem', { name: 'Resetar progresso' }));
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    const dialog = screen.getByRole('alertdialog', { name: 'Resetar o progresso do álbum?' });
    await userEvent.click(within(dialog).getByRole('button', { name: 'Resetar progresso' }));

    expect(await screen.findByText('Progresso do álbum resetado')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText('Progresso do álbum resetado')).not.toBeInTheDocument();
  });

  it('CA3: "Cancelar" fecha a confirmação sem resetar', async () => {
    renderMenu();
    await openMenu();
    await userEvent.click(screen.getByRole('menuitem', { name: 'Resetar progresso' }));

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(mocked.reset).not.toHaveBeenCalled();
  });

  it('R2: Esc fecha o menu', async () => {
    renderMenu();
    await openMenu();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
