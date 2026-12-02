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
  it('R2: o Início carrega sob demanda; resetar, comprar faltantes e remover do menu do álbum ficam em construção (as solicitações ficam no catálogo)', async () => {
    const [home] = collectionRoutes;
    if (typeof home?.lazy !== 'function') throw new Error('o Início precisa de lazy');

    expect(collectionRoutes.map((route) => route.path)).toEqual([
      paths.dashboard,
      paths.albums,
      paths.albumReset,
      paths.albumDetail,
      paths.albumBuyMissing,
      paths.albumRemove,
    ]);
    expect(await home.lazy()).toEqual({ Component: CollectionHomePage });
  });

  it('CA1: "Meus álbuns" carrega a lista sob demanda, antes do detalhe do álbum', async () => {
    const albums = collectionRoutes.find((route) => route.path === paths.albums);
    if (typeof albums?.lazy !== 'function') throw new Error('Meus álbuns precisa de lazy');

    expect(await albums.lazy()).toEqual({ Component: MyAlbumsPage });
  });

  it('CCD013 R2: carrega o detalhe do álbum da coleção em /albuns/:id', async () => {
    const route = collectionRoutes.find(({ path }) => path === paths.albumDetail);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('AlbumDetailPage');
  });

  it('CCD013 R12: "Comprar Faltantes" fica em construção até a CCD078', () => {
    expect(collectionRoutes.some(({ path }) => path === paths.albumBuyMissing)).toBe(true);
  });

  it('CCD035 L5: "Remover da minha coleção" do menu do álbum fica em construção até a CCD011', () => {
    expect(collectionRoutes.some(({ path }) => path === paths.albumRemove)).toBe(true);
  });

  it('CCD012 R9: a página pública /u/:username carrega sob demanda', async () => {
    const [shared] = collectionPublicRoutes;
    if (typeof shared?.lazy !== 'function') throw new Error('a página pública precisa de lazy');

    expect(shared.path).toBe(paths.sharedCollection);
    expect(await shared.lazy()).toEqual({ Component: SharedCollectionPage });
  });
});

describe('collectionPublicRoutes', () => {
  it('CCD020 R9: carrega a página pública do álbum em /u/:username/albuns/:albumId', async () => {
    const route = collectionPublicRoutes.find(({ path }) => path === paths.sharedAlbum);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('SharedAlbumPage');
  });
});
