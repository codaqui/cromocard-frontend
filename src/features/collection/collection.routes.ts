import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const collectionRoutes: RouteObject[] = [
  underConstructionRoute({ path: paths.albums, title: 'Álbuns', story: 'CCD008' }),
  underConstructionRoute({ path: paths.albumDetail, title: 'Cartas do álbum', story: 'CCD013' }),
  underConstructionRoute({
    path: paths.cardRequest,
    title: 'Solicitar cadastro da carta',
    story: 'CCD023',
  }),
];
