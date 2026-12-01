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
  underConstructionRoute({ path: paths.albumRequest, title: 'Solicitar álbum', story: 'CCD010' }),
  underConstructionRoute({ path: paths.albumReset, title: 'Resetar progresso', story: 'CCD035' }),
  underConstructionRoute({
    path: paths.albumRemove,
    title: 'Remover da minha coleção',
    story: 'CCD011',
  }),
  underConstructionRoute({
    path: paths.cardRequest,
    title: 'Solicitar cadastro da carta',
    story: 'CCD023',
  }),
  underConstructionRoute({ path: paths.albumDetail, title: 'Álbum', story: 'CCD013' }),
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
