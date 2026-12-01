import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const collectionRoutes: RouteObject[] = [
  underConstructionRoute({ path: paths.albums, title: 'Álbuns', story: 'CCD008' }),
  {
    path: paths.albumDetail,
    lazy: async () => {
      const { AlbumDetailPage } =
        await import('./album-detail/pages/AlbumDetailPage/AlbumDetailPage');
      return { Component: AlbumDetailPage };
    },
  },
  underConstructionRoute({
    path: paths.albumBuyMissing,
    title: 'Comprar faltantes',
    story: 'CCD078',
  }),
  underConstructionRoute({
    path: paths.cardRequest,
    title: 'Solicitar cadastro da carta',
    story: 'CCD023',
  }),
];

/** Páginas da coleção abertas sem login, no layout público (CCD020, R9). */
export const collectionPublicRoutes: RouteObject[] = [
  {
    path: paths.sharedAlbum,
    lazy: async () => {
      const { SharedAlbumPage } =
        await import('./album-share/pages/SharedAlbumPage/SharedAlbumPage');
      return { Component: SharedAlbumPage };
    },
  },
];
