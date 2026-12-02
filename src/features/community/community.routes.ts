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
  {
    path: paths.communities,
    lazy: async () => ({
      Component: (await import('./groups/pages/CommunitiesPage/CommunitiesPage')).CommunitiesPage,
    }),
  },
  underConstructionRoute({ path: paths.newGroup, title: 'Criar grupo', story: 'CCD043' }),
  {
    path: paths.group,
    lazy: async () => ({
      Component: (await import('./groups/pages/GroupPage/GroupPage')).GroupPage,
    }),
  },
];
