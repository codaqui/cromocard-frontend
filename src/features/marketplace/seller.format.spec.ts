import { describe, expect, it } from 'vitest';

import { locationOf } from './seller.format';

describe('locationOf', () => {
  it('R25: cidade e UF do vendedor, ou nada', () => {
    expect([locationOf({ city: 'São Paulo', state: 'SP' }), locationOf(null)]).toEqual([
      'São Paulo - SP',
      null,
    ]);
  });
});
