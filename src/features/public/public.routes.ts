import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const publicRoutes: RouteObject[] = [
  {
    index: true,
    lazy: async () => ({
      Component: (await import('./home/pages/HomeIndex/HomeIndex')).HomeIndex,
    }),
  },
  underConstructionRoute({ path: paths.marketplace, title: 'Marketplace', story: 'CCD078' }),
  underConstructionRoute({
    path: paths.terms,
    title: 'Termos de Uso e Privacidade',
    story: 'CCD003',
  }),
  {
    path: paths.help,
    lazy: async () => ({
      Component: (await import('./help/pages/HelpCenterPage/HelpCenterPage')).HelpCenterPage,
    }),
  },
  {
    path: paths.howItWorks,
    lazy: async () => ({
      Component: (await import('./how-it-works/pages/HowItWorksPage/HowItWorksPage'))
        .HowItWorksPage,
    }),
  },
];
