import type { RouteObject } from 'react-router';

import { underConstructionRoute } from '@/components/UnderConstructionPage/underConstructionRoute';
import { paths } from '@/routes/paths';

export const ordersRoutes: RouteObject[] = [
  underConstructionRoute({ path: paths.checkout, title: 'Checkout', story: 'CCD072' }),
  underConstructionRoute({ path: paths.paymentResult, title: 'Pagamento', story: 'CCD072' }),
];
