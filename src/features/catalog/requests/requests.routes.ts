import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const requestsRoutes: RouteObject[] = [
  {
    path: paths.backoffice.requests,
    lazy: async () => ({
      Component: (await import('./pages/CatalogRequestsPage/CatalogRequestsPage'))
        .CatalogRequestsPage,
    }),
  },
];

/** Páginas do cliente: solicitar carta (CCD023) e álbum (CCD010); "Minhas solicitações" ainda não tem tela (CCD023, L18). */
export const requestsCustomerRoutes: RouteObject[] = [
  {
    path: paths.cardRequest,
    lazy: async () => ({
      Component: (await import('./pages/CardRequestPage/CardRequestPage')).CardRequestPage,
    }),
  },
  {
    path: paths.albumRequest,
    lazy: async () => ({
      Component: (await import('./pages/AlbumRequestPage/AlbumRequestPage')).AlbumRequestPage,
    }),
  },
  underConstructionRoute({
    path: paths.myCatalogRequests,
    title: 'Minhas solicitações',
    story: 'a definir (CCD023, L18)',
  }),
];
