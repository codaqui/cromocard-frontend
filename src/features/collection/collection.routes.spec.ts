import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionRoutes } from './collection.routes';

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

  it('CCD035 L5: "Remover da minha coleção" do menu do álbum fica em construção até a CCD011', () => {
    expect(collectionRoutes.some(({ path }) => path === paths.albumRemove)).toBe(true);
  });
});
