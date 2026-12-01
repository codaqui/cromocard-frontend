import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';
import type { AuthenticatedUser } from '@/types/authenticated-user';

import { publicAlbumApi } from '../../public-album.api';
import type { AlbumCard, PublicAlbum } from '../../public-album.types';
import { CatalogAlbumPage } from './CatalogAlbumPage';

vi.mock('../../public-album.api', () => ({ publicAlbumApi: { get: vi.fn(), cards: vi.fn() } }));

const ALBUM: PublicAlbum = {
  id: 'a1',
  title: 'Destinos Brilhantes',
  description: 'Coleção Pokémon TCG lançada em 2026, com 198 cartas numeradas.',
  coverUrl: null,
  year: 2026,
  totalCards: 198,
  category: { id: 'pokemon', name: 'Pokémon' },
};

const card = (index: number): AlbumCard => ({
  id: `c${index}`,
  number: String(index).padStart(3, '0'),
  name: `Carta ${index}`,
  frontImageUrl: null,
});

const page = (data: AlbumCard[], current: number, total: number) => ({
  data,
  meta: { page: current, pageSize: 8, total, totalPages: Math.ceil(total / 8) },
});

const mocked = vi.mocked(publicAlbumApi);

function renderAlbum(user: AuthenticatedUser | null = null) {
  return renderWithProviders({
    routes: [
      { path: paths.catalogAlbum, element: <CatalogAlbumPage /> },
      { path: paths.cardProfile, element: <h1>Perfil da carta</h1> },
      { path: paths.albums, element: <h1>Minha coleção</h1> },
    ],
    initialPath: '/catalogo/albuns/a1',
    user,
  });
}

describe('CatalogAlbumPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocked.get.mockResolvedValue(ALBUM);
    mocked.cards.mockImplementation((_id, q, current) =>
      Promise.resolve(
        q
          ? page([card(1)], 1, 1)
          : page(
              [1, 2, 3, 4, 5, 6, 7, 8].map((n) => card(n + (current - 1) * 8)),
              current,
              198,
            ),
      ),
    );
  });

  it('CA5: mostra a trilha, o rótulo, os dados e as 8 primeiras cartas', async () => {
    renderAlbum();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Destinos Brilhantes' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent(
      'Início / Busca / Álbum Destinos Brilhantes',
    );
    expect(screen.getByText('ÁLBUM OFICIAL • POKÉMON')).toBeInTheDocument();
    expect(screen.getByText('2026')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Cartas do álbum (198)' })).toBeInTheDocument();
    const list = await screen.findByRole('list', { name: 'Cartas do álbum' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(8);
  });

  it('L9: "Carregar mais cartas" traz as próximas 8 e a busca filtra no álbum', async () => {
    renderAlbum();

    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais cartas' }));
    expect(await screen.findByText('Carta 16')).toBeInTheDocument();
    expect(mocked.cards).toHaveBeenLastCalledWith('a1', undefined, 2);

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar carta no álbum' }),
      'carta 1{Enter}',
    );
    expect(mocked.cards).toHaveBeenLastCalledWith('a1', 'carta 1', 1);
  });

  it('CA5: "Ver carta" abre o perfil da carta', async () => {
    renderAlbum();

    await userEvent.click(await screen.findByRole('link', { name: 'Ver carta Carta 1' }));

    expect(await screen.findByRole('heading', { name: 'Perfil da carta' })).toBeInTheDocument();
  });

  it('CA6: o visitante vê o Entre para continuar com o texto da ação, sem gravar nada', async () => {
    renderAlbum();

    await userEvent.click(await screen.findByRole('button', { name: 'Favoritar' }));
    const dialog = await screen.findByRole('dialog', { name: 'Entre para continuar' });
    expect(
      within(dialog).getByText('Faça login para favoritar o álbum. É rápido e grátis.'),
    ).toBeInTheDocument();

    await userEvent.click(
      within(dialog).getAllByRole('button', { name: 'Fechar' })[0] as HTMLElement,
    );
    await userEvent.click(screen.getByRole('button', { name: 'Adicionar à minha coleção' }));
    expect(
      await screen.findByText(
        'Faça login para adicionar o álbum à sua coleção. É rápido e grátis.',
      ),
    ).toBeInTheDocument();
  });

  it('o cliente logado em "Adicionar à minha coleção" vai para a coleção', async () => {
    renderAlbum({ id: 'c1', role: 'CUSTOMER' });

    await userEvent.click(await screen.findByRole('button', { name: 'Adicionar à minha coleção' }));

    expect(await screen.findByRole('heading', { name: 'Minha coleção' })).toBeInTheDocument();
  });

  it('R12: álbum inexistente ou inativo mostra que não foi encontrado', async () => {
    mocked.get.mockRejectedValue(
      new ApiError({ status: 404, code: 'ALBUM_NOT_FOUND', message: 'Álbum não encontrado' }),
    );
    renderAlbum();

    expect(await screen.findByText('Álbum não encontrado')).toBeInTheDocument();
  });

  it('mostra o erro quando o álbum não carrega', async () => {
    mocked.get.mockRejectedValue(new Error('falhou'));
    renderAlbum();

    expect(await screen.findByText('Não foi possível carregar o álbum.')).toBeInTheDocument();
  });

  it('álbum sem ano, categoria e descrição mostra o traço; carta sem número e busca curta', async () => {
    mocked.get.mockResolvedValue({ ...ALBUM, year: null, category: null, description: null });
    mocked.cards.mockResolvedValue(page([{ ...card(1), number: null }], 1, 1));
    renderAlbum();

    expect(await screen.findByText('ÁLBUM OFICIAL')).toBeInTheDocument();
    expect(screen.getAllByText('—')).toHaveLength(2);
    expect(await screen.findByText('Carta 1')).toBeInTheDocument();
    expect(screen.queryByText(/^Nº/)).not.toBeInTheDocument();

    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar carta no álbum' }),
      'c{Enter}',
    );
    expect(mocked.cards).toHaveBeenLastCalledWith('a1', undefined, 1);
  });

  it('álbum sem cartas mostra o vazio', async () => {
    mocked.cards.mockResolvedValueOnce(page([], 1, 0));
    renderAlbum();

    expect(await screen.findByText('Nenhuma carta encontrada neste álbum.')).toBeInTheDocument();
  });

  it('mostra o carregando do próximo lote e o erro das cartas', async () => {
    mocked.cards.mockResolvedValueOnce(page([card(1)], 1, 9));
    mocked.cards.mockReturnValueOnce(new Promise(() => undefined));
    renderAlbum();

    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais cartas' }));
    expect(await screen.findByRole('button', { name: 'Carregando mais…' })).toBeDisabled();

    mocked.cards.mockRejectedValue(new Error('falhou'));
    await userEvent.type(
      screen.getByRole('searchbox', { name: 'Buscar carta no álbum' }),
      'erro{Enter}',
    );
    expect(await screen.findByText('Não foi possível carregar o álbum.')).toBeInTheDocument();
  });
});
