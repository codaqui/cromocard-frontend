import type { RouteObject } from 'react-router';

import { paths } from '@/routes/paths';

export const adminOrdersRoutes: RouteObject[] = [
  {
    path: paths.backoffice.orders,
    lazy: async () => ({
      Component: (await import('./pages/AdminOrdersPage/AdminOrdersPage')).AdminOrdersPage,
    }),
  },
];
