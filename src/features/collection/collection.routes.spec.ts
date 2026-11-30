import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionRoutes } from './collection.routes';

vi.mock('./pages/CollectionHomePage/CollectionHomePage', () => ({
  CollectionHomePage: () => null,
}));

describe('collection.routes', () => {
  it('R2: o Início carrega sob demanda; Compartilhar coleção (R15), Álbuns e o detalhe do álbum ficam em construção', async () => {
    const [home] = collectionRoutes;
    const lazy = home?.lazy as () => Promise<{ Component: { name: string } }>;

    expect(collectionRoutes.map((route) => route.path)).toEqual([
      paths.dashboard,
      paths.collectionShare,
      paths.albums,
      paths.albumDetail,
    ]);
    expect((await lazy()).Component.name).toBe('CollectionHomePage');
  });
});
