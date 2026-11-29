import type { RouteObject } from 'react-router';

import { paths } from '@/routes/paths';

export const ordersRoutes: RouteObject[] = [
  {
    path: paths.checkout,
    lazy: async () => ({
      Component: (await import('./pages/CheckoutPage/CheckoutPage')).CheckoutPage,
    }),
  },
  {
    path: paths.myOrders,
    lazy: async () => ({
      Component: (await import('./pages/MyOrdersPage/MyOrdersPage')).MyOrdersPage,
    }),
  },
  {
    path: paths.orderDetail,
    lazy: async () => ({
      Component: (await import('./pages/OrderDetailPage/OrderDetailPage')).OrderDetailPage,
    }),
  },
  {
    path: paths.paymentResult,
    lazy: async () => ({
      Component: (await import('./pages/PaymentResultPage/PaymentResultPage')).PaymentResultPage,
    }),
  },
];
