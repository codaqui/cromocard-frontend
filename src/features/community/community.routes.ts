import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const communityBackofficeRoutes: RouteObject[] = [
  {
    path: paths.backoffice.communities,
    lazy: async () => ({
      Component: (await import('./admin/pages/CommunityAdminPage/CommunityAdminPage'))
        .CommunityAdminPage,
    }),
  },
];

export const communityRoutes: RouteObject[] = [
  underConstructionRoute({ path: paths.communities, title: 'Comunidades', story: 'CCD039' }),
  underConstructionRoute({ path: paths.groupChat, title: 'Chat do grupo', story: 'CCD044' }),
];
