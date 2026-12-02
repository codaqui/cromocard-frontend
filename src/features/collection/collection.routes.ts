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
  underConstructionRoute({
    path: paths.collectionShare,
    title: 'Compartilhar coleção',
    story: 'CCD012',
  }),
  underConstructionRoute({ path: paths.albums, title: 'Álbuns', story: 'CCD008' }),
  underConstructionRoute({
    path: paths.cardRequest,
    title: 'Solicitar cadastro da carta',
    story: 'CCD023',
  }),
  underConstructionRoute({ path: paths.albumDetail, title: 'Álbum', story: 'CCD013' }),
];
