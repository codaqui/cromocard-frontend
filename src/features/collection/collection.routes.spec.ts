import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionRoutes } from './collection.routes';
import { CollectionHomePage } from './pages/CollectionHomePage/CollectionHomePage';

vi.mock('./pages/CollectionHomePage/CollectionHomePage', () => ({
  CollectionHomePage: () => null,
}));

describe('collection.routes', () => {
  it('R2: o Início carrega sob demanda; Compartilhar coleção (R15), Álbuns, a solicitação de carta e o detalhe do álbum ficam em construção', async () => {
    const [home] = collectionRoutes;
    if (typeof home?.lazy !== 'function') throw new Error('o Início precisa de lazy');

    expect(collectionRoutes.map((route) => route.path)).toEqual([
      paths.dashboard,
      paths.collectionShare,
      paths.albums,
      paths.cardRequest,
      paths.albumDetail,
    ]);
    expect(await home.lazy()).toEqual({ Component: CollectionHomePage });
  });
});
