import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionRoutes } from './collection.routes';

describe('collection.routes', () => {
  it('R12: os destinos de Álbuns ficam em construção até a CCD008 e a CCD013', () => {
    expect(collectionRoutes.map((route) => route.path)).toEqual([
      paths.albums,
      paths.albumDetail,
    ]);
  });
});
