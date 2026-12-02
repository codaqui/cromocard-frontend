import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionRoutes } from './collection.routes';
import { CollectionHomePage } from './pages/CollectionHomePage/CollectionHomePage';

vi.mock('./pages/CollectionHomePage/CollectionHomePage', () => ({
  CollectionHomePage: () => null,
}));

describe('collection.routes', () => {
  it('CCD007 R2: o Início carrega sob demanda; Compartilhar coleção, Álbuns, Comprar faltantes e a solicitação de carta ficam em construção', async () => {
    const [home] = collectionRoutes;
    if (typeof home?.lazy !== 'function') throw new Error('o Início precisa de lazy');

    expect(collectionRoutes.map((route) => route.path)).toEqual([
      paths.dashboard,
      paths.collectionShare,
      paths.albums,
      paths.albumDetail,
      paths.albumBuyMissing,
      paths.cardRequest,
    ]);
    expect(await home.lazy()).toEqual({ Component: CollectionHomePage });
  });

  it('CCD013 R2: carrega o detalhe do álbum da coleção em /albuns/:id', async () => {
    const route = collectionRoutes.find(({ path }) => path === paths.albumDetail);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('AlbumDetailPage');
  });
});
