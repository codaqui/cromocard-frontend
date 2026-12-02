import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { marketplaceCustomerRoutes, marketplaceRoutes, sellerRoutes } from './marketplace.routes';

type LazyRoute = { lazy?: unknown };

const componentOf = async ({ lazy }: LazyRoute) => {
  const load = lazy as () => Promise<{ Component?: { name: string } }>;
  return (await load()).Component?.name;
};

describe('sellerRoutes', () => {
  it('junta as rotas da conta de recebimento, Meus Anúncios (CCD076), Pedidos e envios (CCD109) e a loja pública em construção (CCD080)', async () => {
    expect(sellerRoutes.map(({ path }) => path)).toEqual([
      paths.seller.overview,
      paths.seller.stripeReturn,
      paths.seller.stripeRefresh,
      paths.seller.listings,
      paths.seller.sales,
      paths.seller.store,
    ]);
    expect(await componentOf(sellerRoutes[4] ?? {})).toBe('SalesPage');
  });
});

describe('marketplaceRoutes', () => {
  it('R25: o detalhe do anúncio é público e abre a página real', async () => {
    expect(marketplaceRoutes.map(({ path }) => path)).toEqual([paths.listingDetail]);
    expect(await componentOf(marketplaceRoutes[0] ?? {})).toBe('ListingDetailPage');
  });

  it('R3/R30 e CCD077: checkout, Meus pedidos, detalhe e resultado são do cliente; as ações de outras stories ficam em construção', async () => {
    expect(marketplaceCustomerRoutes.map(({ path }) => path)).toEqual([
      paths.checkout,
      paths.myOrders,
      paths.orderDetail,
      paths.paymentResult,
      paths.listingContact,
      paths.listingReport,
      paths.orderConfirmReceipt,
    ]);
    const pages = await Promise.all(marketplaceCustomerRoutes.slice(0, 4).map(componentOf));
    expect(pages).toEqual(['CheckoutPage', 'MyOrdersPage', 'OrderDetailPage', 'PaymentResultPage']);
  });
});
