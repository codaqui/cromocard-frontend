import type { RouteObject } from 'react-router';

import { paths } from '@/routes/paths';

export const searchRoutes: RouteObject[] = [
  {
    path: paths.search,
    lazy: async () => ({
      Component: (await import('./pages/SearchPage/SearchPage')).SearchPage,
    }),
  },
];
