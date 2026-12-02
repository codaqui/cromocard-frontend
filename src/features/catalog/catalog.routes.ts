import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

import { requestsCustomerRoutes, requestsRoutes } from './requests';

export const catalogBackofficeRoutes: RouteObject[] = [
  {
    path: paths.backoffice.catalog,
    lazy: async () => ({
      Component: (await import('./pages/CatalogAdminPage/CatalogAdminPage')).CatalogAdminPage,
    }),
  },
  ...requestsRoutes,
];

export const catalogRoutes: RouteObject[] = [
  {
    path: paths.cardProfile,
    lazy: async () => ({
      Component: (await import('./pages/CardProfilePage/CardProfilePage')).CardProfilePage,
    }),
  },
  {
    path: paths.catalogAlbum,
    lazy: async () => ({
      Component: (await import('./public-album/pages/CatalogAlbumPage/CatalogAlbumPage'))
        .CatalogAlbumPage,
    }),
  },
  underConstructionRoute({ path: paths.categories, title: 'Categorias', story: 'CCD027' }),
];

export const catalogCustomerRoutes: RouteObject[] = [
  {
    path: paths.suggestions,
    lazy: async () => ({
      Component: (
        await import('./requests/pages/CommunitySuggestionsPage/CommunitySuggestionsPage')
      ).CommunitySuggestionsPage,
    }),
  },
  ...requestsCustomerRoutes,
];
