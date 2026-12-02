import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { sellerListingsRoutes } from './listings.routes';

describe('sellerListingsRoutes', () => {
  it('R2: /vendedor/anuncios carrega a página Meus Anúncios', async () => {
    const [route] = sellerListingsRoutes;
    const lazy = route?.lazy as () => Promise<{ Component: { name: string } }>;

    expect(route?.path).toBe(paths.seller.listings);
    expect((await lazy()).Component.name).toBe('MyListingsPage');
  }, 20_000);
});
