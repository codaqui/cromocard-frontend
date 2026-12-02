import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const collectionRoutes: RouteObject[] = [
  {
    path: paths.dashboard,
    lazy: async () => {
      const { CollectionHomePage } = await import('./pages/CollectionHomePage/CollectionHomePage');
      return { Component: CollectionHomePage };
    },
  },
  {
    path: paths.albums,
    lazy: async () => {
      const { MyAlbumsPage } = await import('./pages/MyAlbumsPage/MyAlbumsPage');
      return { Component: MyAlbumsPage };
    },
  },
  underConstructionRoute({ path: paths.albumReset, title: 'Resetar progresso', story: 'CCD035' }),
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
];

export const collectionPublicRoutes: RouteObject[] = [
  {
    path: paths.sharedCollection,
    lazy: async () => {
      const { SharedCollectionPage } =
        await import('./sharing/pages/SharedCollectionPage/SharedCollectionPage');
      return { Component: SharedCollectionPage };
    },
  },
];
