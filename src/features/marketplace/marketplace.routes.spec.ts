import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { marketplaceCustomerRoutes, marketplaceRoutes, sellerRoutes } from './marketplace.routes';

describe('sellerRoutes', () => {
  it('junta as rotas da conta de recebimento e a loja pública em construção (CCD080)', () => {
    expect(sellerRoutes.map(({ path }) => path)).toEqual([
      paths.seller.overview,
      paths.seller.stripeReturn,
      paths.seller.stripeRefresh,
      paths.seller.store,
    ]);
  });
});

type LazyRoute = { lazy?: unknown };

const componentOf = async ({ lazy }: LazyRoute) => {
  const load = lazy as () => Promise<{ Component?: { name: string } }>;
  return (await load()).Component?.name;
};

describe('marketplaceRoutes', () => {
  it('R25: o detalhe do anúncio é público e abre a página real', async () => {
    expect(marketplaceRoutes.map(({ path }) => path)).toEqual([paths.listingDetail]);
    expect(await componentOf(marketplaceRoutes[0] ?? {})).toBe('ListingDetailPage');
  });

  it('R3/R30: checkout e resultado são do cliente; as ações de outras stories ficam em construção', async () => {
    expect(marketplaceCustomerRoutes.map(({ path }) => path)).toEqual([
      paths.checkout,
      paths.paymentResult,
      paths.listingFavorite,
      paths.listingContact,
      paths.listingReport,
      paths.orderDetail,
    ]);
    const pages = await Promise.all(marketplaceCustomerRoutes.slice(0, 2).map(componentOf));
    expect(pages).toEqual(['CheckoutPage', 'PaymentResultPage']);
  });
});
