import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

import { sellerListingsRoutes } from './listings';
import { ordersRoutes } from './orders/orders.routes';
import { salesRoutes } from './sales/sales.routes';
import { sellerAccountRoutes } from './seller-account';

export const marketplaceRoutes: RouteObject[] = [
  {
    path: paths.listingDetail,
    lazy: async () => ({
      Component: (await import('./listings/pages/ListingDetailPage/ListingDetailPage'))
        .ListingDetailPage,
    }),
  },
];

export const marketplaceCustomerRoutes: RouteObject[] = [
  ...ordersRoutes,
  underConstructionRoute({
    path: paths.listingContact,
    title: 'Entrar em contato',
    story: 'CCD073',
  }),
  underConstructionRoute({
    path: paths.listingReport,
    title: 'Denunciar anúncio',
    story: 'CCD082',
  }),
  underConstructionRoute({
    path: paths.orderConfirmReceipt,
    title: 'Confirmar recebimento',
    story: 'CCD110',
  }),
];

export const sellerRoutes: RouteObject[] = [
  ...sellerAccountRoutes,
  ...sellerListingsRoutes,
  ...salesRoutes,
  underConstructionRoute({ path: paths.seller.store, title: 'Loja pública', story: 'CCD080' }),
];
