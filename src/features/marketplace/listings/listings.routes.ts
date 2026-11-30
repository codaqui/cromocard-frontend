import type { RouteObject } from 'react-router';

import { paths } from '@/routes/paths';

export const sellerListingsRoutes: RouteObject[] = [
  {
    path: paths.seller.listings,
    lazy: async () => ({
      Component: (await import('./pages/MyListingsPage/MyListingsPage')).MyListingsPage,
    }),
  },
];
