import type { RouteObject } from 'react-router';

import { paths } from '@/routes/paths';

export const salesRoutes: RouteObject[] = [
  {
    path: paths.seller.sales,
    lazy: async () => ({
      Component: (await import('./pages/SalesPage/SalesPage')).SalesPage,
    }),
  },
];
