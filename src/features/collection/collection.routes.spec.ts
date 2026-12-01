import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionPublicRoutes, collectionRoutes } from './collection.routes';
import { CollectionHomePage } from './pages/CollectionHomePage/CollectionHomePage';
import { MyAlbumsPage } from './pages/MyAlbumsPage/MyAlbumsPage';
import { SharedCollectionPage } from './sharing/pages/SharedCollectionPage/SharedCollectionPage';

vi.mock('./pages/CollectionHomePage/CollectionHomePage', () => ({
  CollectionHomePage: () => null,
}));

vi.mock('./pages/MyAlbumsPage/MyAlbumsPage', () => ({
  MyAlbumsPage: () => null,
}));

vi.mock('./sharing/pages/SharedCollectionPage/SharedCollectionPage', () => ({
  SharedCollectionPage: () => null,
}));

describe('collection.routes', () => {
  it('R2: o Início carrega sob demanda; solicitar, resetar, remover, a solicitação de carta e o detalhe do álbum ficam em construção', async () => {
    const [home] = collectionRoutes;
    if (typeof home?.lazy !== 'function') throw new Error('o Início precisa de lazy');

    expect(collectionRoutes.map((route) => route.path)).toEqual([
      paths.dashboard,
      paths.albums,
      paths.albumRequest,
      paths.albumReset,
      paths.albumRemove,
      paths.cardRequest,
      paths.albumDetail,
    ]);
    expect(await home.lazy()).toEqual({ Component: CollectionHomePage });
  });

  it('CA1: "Meus álbuns" carrega a lista sob demanda, antes do detalhe do álbum', async () => {
    const albums = collectionRoutes.find((route) => route.path === paths.albums);
    if (typeof albums?.lazy !== 'function') throw new Error('Meus álbuns precisa de lazy');

    expect(await albums.lazy()).toEqual({ Component: MyAlbumsPage });
  });

  it('CCD012 R9: a página pública /u/:username carrega sob demanda', async () => {
    const [shared] = collectionPublicRoutes;
    if (typeof shared?.lazy !== 'function') throw new Error('a página pública precisa de lazy');

    expect(shared.path).toBe(paths.sharedCollection);
    expect(await shared.lazy()).toEqual({ Component: SharedCollectionPage });
  });
});
