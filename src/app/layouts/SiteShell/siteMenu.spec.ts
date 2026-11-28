import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';

import { mainMenuFor } from './siteMenu';

const homeOf = (role?: Parameters<typeof mainMenuFor>[0]) =>
  mainMenuFor(role).find(({ label }) => label === 'Início')?.to;

describe('mainMenuFor', () => {
  it('R2: o "Início" do cliente e do vendedor abre o resumo da coleção', () => {
    expect([homeOf('CUSTOMER'), homeOf('SELLER')]).toEqual([paths.dashboard, paths.dashboard]);
  });

  it('o visitante e o administrador continuam indo para a home pública', () => {
    expect([homeOf(), homeOf('ADMIN')]).toEqual([paths.home, paths.home]);
  });
});
