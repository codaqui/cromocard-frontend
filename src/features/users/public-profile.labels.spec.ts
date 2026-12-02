import { describe, expect, it } from 'vitest';

import { memberSinceLabel, profileSubtitle, sellerListingsTitle } from './public-profile.labels';

describe('public-profile.labels', () => {
  it('L6: "desde <mês> de <ano>" da criação da conta', () => {
    expect(memberSinceLabel('2026-03-04T12:00:00.000Z')).toBe('desde mar. de 2026');
  });

  it('CA4: junta "cidade - UF" e o "desde"', () => {
    expect(
      profileSubtitle({
        location: { city: 'São Paulo', state: 'SP' },
        memberSince: '2026-03-04T12:00:00.000Z',
      }),
    ).toBe('São Paulo - SP • desde mar. de 2026');
  });

  it('R5: sem endereço principal, mostra só o "desde"', () => {
    expect(profileSubtitle({ location: null, memberSince: '2026-03-04T12:00:00.000Z' })).toBe(
      'desde mar. de 2026',
    );
  });

  it('CA5: o título da lista traz o nome e o total', () => {
    expect(sellerListingsTitle('tiago_trocas', 1)).toBe('Anúncios ativos de tiago_trocas (1)');
    expect(sellerListingsTitle(null, 2)).toBe('Anúncios ativos de — (2)');
  });
});
