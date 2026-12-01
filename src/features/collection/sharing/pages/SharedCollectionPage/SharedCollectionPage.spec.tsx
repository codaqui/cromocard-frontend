import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { SharedAlbum, SharedCard, SharedCollection } from '../../sharing.types';
import { SharedCollectionPage } from './SharedCollectionPage';

const api = vi.hoisted(() => ({ getSharedCollection: vi.fn(), listSharedAlbumCards: vi.fn() }));

vi.mock('../../sharing.api', () => ({ sharingApi: api }));

type AlbumSeed = [albumId: string, title: string, ownedCards: number, progress: number];

const ALBUMS: SharedAlbum[] = (
  [
    ['copa', 'Copa do Mundo 2026', 44, 81.48],
    ['destinos', 'Destinos Brilhantes', 72, 60],
    ['romance', 'Romance Dawn', 45, 90],
    ['legend', 'Legend of Blue Eyes', 23, 57.5],
  ] satisfies AlbumSeed[]
).map(([albumId, title, ownedCards, progressPercentage]) => ({
  albumId,
  title,
  coverUrl: null,
  totalCards: 54,
  ownedCards,
  progressPercentage,
}));

const card = (cardId: string, status: SharedCard['status'], quantity = 1): SharedCard => ({
  cardId,
  name: cardId,
  frontImageUrl: null,
  status,
  quantity,
});

const SHARED: SharedCollection = {
  owner: { id: 'user-ana', username: 'ana.colecionadora' },
  isPublic: true,
  albums: ALBUMS,
};

const page = (data: SharedCard[], totalPages = 1) => ({
  data,
  meta: { page: 1, pageSize: 24, total: data.length, totalPages },
});

function renderPage(username = 'ana.colecionadora') {
  renderWithProviders({
    routes: [{ path: paths.sharedCollection, element: <SharedCollectionPage /> }],
    initialPath: `/u/${username}`,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  api.getSharedCollection.mockResolvedValue(SHARED);
  api.listSharedAlbumCards.mockResolvedValue(
    page([
      card('Lionel Messi', 'DUPLICATE', 2),
      card('Neymar', 'MISSING', 0),
      card('Vini', 'OWNED'),
    ]),
  );
});

describe('SharedCollectionPage', () => {
  it('CA14 e CA6: o visitante sem login vê o perfil e os 4 álbuns com o progresso', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'ana.colecionadora' }),
    ).toBeInTheDocument();
    expect(api.getSharedCollection).toHaveBeenCalledWith('ana.colecionadora');
    expect(screen.getByText('4 álbuns • 184 cartas')).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Álbuns de ana.colecionadora (4)' }),
    ).toBeInTheDocument();
    const copa = screen.getByRole('article', { name: 'Copa do Mundo 2026' });
    expect(within(copa).getByText('44 de 54 cartas')).toBeInTheDocument();
    expect(within(copa).getByText('81% concluído')).toBeInTheDocument();
  });

  it('CA6: mostra as cartas do primeiro álbum com o que o dono tem', async () => {
    renderPage();

    const cards = await screen.findByRole('region', { name: 'Cartas de Copa do Mundo 2026' });
    expect(await within(cards).findByRole('article', { name: 'Lionel Messi' })).toHaveTextContent(
      'Repetida (x2)',
    );
    expect(within(cards).getByRole('article', { name: 'Neymar' })).toHaveTextContent('Faltante');
    expect(within(cards).getByRole('article', { name: 'Vini' })).toHaveTextContent('Possuo');
    expect(api.listSharedAlbumCards).toHaveBeenCalledWith('ana.colecionadora', 'copa', {
      page: 1,
      pageSize: 24,
    });
  });

  it('R9: mostra a capa do álbum e a frente da carta quando existem', async () => {
    const [copa, ...others] = ALBUMS;
    api.getSharedCollection.mockResolvedValue({
      ...SHARED,
      albums: [{ ...copa, coverUrl: 'https://cdn.test/copa.png' }, ...others],
    });
    api.listSharedAlbumCards.mockResolvedValue(
      page([{ ...card('Vini', 'OWNED'), frontImageUrl: 'https://cdn.test/vini.png' }]),
    );
    renderPage();

    const cards = await screen.findByRole('region', { name: 'Cartas de Copa do Mundo 2026' });
    const vini = await within(cards).findByRole('article', { name: 'Vini' });
    expect(within(vini).getByRole('presentation')).toHaveAttribute(
      'src',
      'https://cdn.test/vini.png',
    );
    const album = screen.getByRole('article', { name: 'Copa do Mundo 2026' });
    expect(within(album).getByRole('presentation')).toHaveAttribute(
      'src',
      'https://cdn.test/copa.png',
    );
  });

  it('R9: "Ver cartas" de outro álbum mostra as cartas dele', async () => {
    renderPage();
    await screen.findByRole('region', { name: 'Cartas de Copa do Mundo 2026' });
    const romance = screen.getByRole('article', { name: 'Romance Dawn' });

    await userEvent.click(within(romance).getByRole('button', { name: 'Ver cartas' }));

    expect(
      await screen.findByRole('region', { name: 'Cartas de Romance Dawn' }),
    ).toBeInTheDocument();
    expect(within(romance).getByRole('button', { name: 'Ver cartas' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(api.listSharedAlbumCards).toHaveBeenLastCalledWith('ana.colecionadora', 'romance', {
      page: 1,
      pageSize: 24,
    });
  });

  it('R9: pagina as cartas do álbum', async () => {
    api.listSharedAlbumCards.mockResolvedValue(page([card('Lionel Messi', 'OWNED')], 3));
    renderPage();
    await screen.findByRole('article', { name: 'Lionel Messi' });

    await userEvent.click(screen.getByRole('button', { name: 'Próximo' }));

    expect(api.listSharedAlbumCards).toHaveBeenLastCalledWith('ana.colecionadora', 'copa', {
      page: 2,
      pageSize: 24,
    });
  });

  it('R9: álbum sem cartas cadastradas avisa', async () => {
    api.listSharedAlbumCards.mockResolvedValue(page([]));
    renderPage();

    expect(
      await screen.findByText('Este álbum ainda não tem cartas cadastradas.'),
    ).toBeInTheDocument();
  });

  it('R9: erro ao ler as cartas mostra a mensagem da API', async () => {
    api.listSharedAlbumCards.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'Falha ao ler as cartas.' }),
    );
    renderPage();

    expect(await screen.findByText('Falha ao ler as cartas.')).toBeInTheDocument();
  });

  it('R9: coleção pública sem álbuns avisa', async () => {
    api.getSharedCollection.mockResolvedValue({ ...SHARED, albums: [] });
    renderPage();

    expect(await screen.findByText('A coleção ainda não tem álbuns.')).toBeInTheDocument();
    expect(api.listSharedAlbumCards).not.toHaveBeenCalled();
  });

  it('CA15: com a coleção privada, mostra o perfil sem os álbuns', async () => {
    api.getSharedCollection.mockResolvedValue({ ...SHARED, isPublic: false, albums: [] });
    renderPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'ana.colecionadora' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Coleção privada')).toBeInTheDocument();
    expect(screen.queryByText('4 álbuns • 184 cartas')).toBeNull();
    expect(screen.queryByRole('article')).toBeNull();
    expect(screen.queryByText('Perfil não encontrado')).toBeNull();
  });

  it('CA15: nome de usuário que não existe mostra "Perfil não encontrado"', async () => {
    api.getSharedCollection.mockRejectedValue(
      new ApiError({ status: 404, code: 'PROFILE_NOT_FOUND', message: 'Perfil não encontrado' }),
    );
    renderPage('ninguem');

    expect(
      await screen.findByRole('heading', { name: 'Perfil não encontrado' }),
    ).toBeInTheDocument();
    expect(screen.getByText('Confira o nome de usuário do link.')).toBeInTheDocument();
  });

  it('R9: com a API fora do ar, mostra a mensagem de erro', async () => {
    api.getSharedCollection.mockRejectedValue(
      new ApiError({ status: 503, code: 'UNAVAILABLE', message: 'Serviço indisponível.' }),
    );
    renderPage();

    expect(await screen.findByText('Serviço indisponível.')).toBeInTheDocument();
  });

  it('R9: enquanto carrega, mostra o carregamento', () => {
    api.getSharedCollection.mockReturnValue(new Promise(() => undefined));
    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…');
    expect(screen.queryByRole('article')).toBeNull();
  });
});
