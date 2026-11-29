import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

import { sellerAccountRoutes } from './seller-account';

export const marketplaceRoutes: RouteObject[] = [
  underConstructionRoute({
    path: paths.listingDetail,
    title: 'Detalhe do anúncio',
    story: 'CCD079',
  }),
];

export const sellerRoutes: RouteObject[] = [
  ...sellerAccountRoutes,
  underConstructionRoute({ path: paths.seller.store, title: 'Loja pública', story: 'CCD080' }),
];
