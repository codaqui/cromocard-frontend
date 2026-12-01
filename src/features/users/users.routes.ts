import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const usersRoutes: RouteObject[] = [
  {
    path: paths.profile,
    lazy: async () => ({
      Component: (await import('./pages/ProfilePage/ProfilePage')).ProfilePage,
    }),
  },
];

export const usersPublicRoutes: RouteObject[] = [
  {
    path: paths.publicProfile,
    lazy: async () => ({
      Component: (await import('./pages/PublicProfilePage/PublicProfilePage')).PublicProfilePage,
    }),
  },
  underConstructionRoute({
    path: paths.profileReport,
    title: 'Denunciar perfil',
    story: 'CCD050',
  }),
];

export const usersBackofficeRoutes: RouteObject[] = [
  {
    path: paths.backoffice.users,
    lazy: async () => ({
      Component: (await import('./pages/UsersListPage/UsersListPage')).UsersListPage,
    }),
  },
  {
    path: paths.backoffice.userDetail,
    lazy: async () => ({
      Component: (await import('./pages/UserDetailPage/UserDetailPage')).UserDetailPage,
    }),
  },
];
