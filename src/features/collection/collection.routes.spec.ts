import type { ReactElement } from 'react';
import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { collectionRoutes } from './collection.routes';

type LazyElement = () => Promise<{ element: ReactElement }>;

describe('collectionRoutes', () => {
  it('deixa os álbuns da coleção e o detalhe do álbum em construção (CCD008, CCD013)', async () => {
    const pages = await Promise.all(collectionRoutes.map((route) => (route.lazy as LazyElement)()));

    expect(collectionRoutes.map(({ path }) => path)).toEqual([paths.albums, '/albuns/:albumId']);
    expect(pages.map(({ element }) => element.props)).toEqual([
      { title: 'Álbuns', story: 'CCD008' },
      { title: 'Cartas do álbum', story: 'CCD013' },
    ]);
  });
});
