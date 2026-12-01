import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionPublicRoutes, collectionRoutes } from './collection.routes';

describe('collectionRoutes', () => {
  it('CCD013 R2: carrega o detalhe do álbum da coleção em /albuns/:id', async () => {
    const route = collectionRoutes.find(({ path }) => path === paths.albumDetail);
    const lazy = route?.lazy as (() => Promise<{ Component: { name: string } }>) | undefined;

    const loaded = await lazy?.();

    expect(loaded?.Component.name).toBe('AlbumDetailPage');
  });

  it('CCD013 R12: "Comprar Faltantes" fica em construção até a CCD078', () => {
    expect(collectionRoutes.some(({ path }) => path === paths.albumBuyMissing)).toBe(true);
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
