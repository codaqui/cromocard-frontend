import { describe, expect, it } from 'vitest';

import { albumFilterTexts } from './album-filter.labels';

describe('albumFilterTexts.ownedCount', () => {
  it('R7: usa o singular só para uma figurinha', () => {
    expect([0, 1, 12].map(albumFilterTexts.ownedCount)).toEqual([
      '0 figurinhas',
      '1 figurinha',
      '12 figurinhas',
    ]);
  });
});
