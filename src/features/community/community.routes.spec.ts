import { describe, expect, it } from 'vitest';

import { communityBackofficeRoutes, communityRoutes } from './community.routes';

type LazyRoute = () => Promise<{ Component?: { name: string } }>;

const LAZY_LOAD_TIMEOUT_MS = 30_000;

describe('communityRoutes', () => {
  it('CCD039 R2: tem Comunidades, Criar grupo em construção e a página do grupo', () => {
    expect(communityRoutes.map(({ path }) => path)).toEqual([
      '/comunidades',
      '/comunidades/novo',
      '/comunidades/:id',
    ]);
  });

  it(
    'carrega Comunidades e a página do grupo sob demanda',
    async () => {
      const [communities, , group] = communityRoutes;
      const pages = await Promise.all(
        [communities, group].map((route) => (route?.lazy as LazyRoute)()),
      );
      expect(pages.map(({ Component }) => Component?.name)).toEqual([
        'CommunitiesPage',
        'GroupPage',
      ]);
    },
    LAZY_LOAD_TIMEOUT_MS,
  );
});

describe('communityBackofficeRoutes', () => {
  it('carrega a gestão de comunidades do BackOffice sob demanda', async () => {
    const [admin] = communityBackofficeRoutes;

    const { Component } = await (admin?.lazy as LazyRoute)();

    expect(admin?.path).toBe('/backoffice/communities');
    expect(Component?.name).toBe('CommunityAdminPage');
  });
});
