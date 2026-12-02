import { describe, expect, it, vi } from 'vitest';

import { paths } from '@/routes/paths';

import { publicRoutes } from './public.routes';

vi.mock('./help/pages/HelpCenterPage/HelpCenterPage', () => ({ HelpCenterPage: () => null }));
vi.mock('./how-it-works/pages/HowItWorksPage/HowItWorksPage', () => ({
  HowItWorksPage: () => null,
}));
vi.mock('./home/pages/HomeIndex/HomeIndex', () => ({ HomeIndex: () => null }));
vi.mock('./explore/pages/ExploreMarketplacePage/ExploreMarketplacePage', () => ({
  ExploreMarketplacePage: () => null,
}));

async function componentNameOf(route: { lazy?: unknown }) {
  const lazy = route.lazy as () => Promise<{ Component: { name: string } }>;
  return (await lazy()).Component.name;
}

describe('public.routes', () => {
  it('CA1 e CA5: a Central de ajuda e o Como funciona abrem nos caminhos públicos', async () => {
    const routeOf = (path: string) => publicRoutes.find((route) => route.path === path)!;
    expect(await componentNameOf(routeOf(paths.help))).toBe('HelpCenterPage');
    expect(await componentNameOf(routeOf(paths.howItWorks))).toBe('HowItWorksPage');
  });

  it('CCD001 R1: a rota índice abre a Home, e os termos ficam em construção', async () => {
    const index = publicRoutes.find((route) => route.index)!;

    expect(await componentNameOf(index)).toBe('HomeIndex');
    expect(publicRoutes.map((route) => route.path)).toContain(paths.terms);
  });

  it('CCD078 CA1, CA9: /marketplace abre o Explorar marketplace, sem login', async () => {
    const marketplace = publicRoutes.find((route) => route.path === paths.marketplace)!;

    expect(await componentNameOf(marketplace)).toBe('ExploreMarketplacePage');
  });
});
