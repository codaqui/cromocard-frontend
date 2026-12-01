import { describe, expect, it } from 'vitest';

import { chipsOf, priceRangeLabel, withoutChip } from './explore.chips';

const options = {
  categories: [{ id: 'c1', name: 'Pokémon' }],
  conditions: [{ id: 'n1', name: 'Near Mint' }],
};

const nbsp = (text?: string) => text?.replace(/\s/g, ' ');

describe('explore.chips', () => {
  it('CA3, CA5, CA14: uma etiqueta por filtro, com o nome da opção', () => {
    const chips = chipsOf(
      {
        q: 'chari',
        categoryId: 'c1',
        conditionId: 'n1',
        minPrice: '100',
        maxPrice: '2000',
        sort: 'price',
      },
      options,
    );

    expect(chips.map(({ key, label }) => [key, nbsp(label)])).toEqual([
      ['q', 'chari'],
      ['categoryId', 'Pokémon'],
      ['conditionId', 'Near Mint'],
      ['price', 'R$ 100 – R$ 2.000'],
    ]);
  });

  it('R12: sem filtro não há etiqueta; categoria desconhecida também não', () => {
    expect(chipsOf({ sort: '-createdAt' }, options)).toEqual([]);
    expect(chipsOf({ categoryId: 'outra', sort: '-createdAt' }, options)).toEqual([]);
  });

  it('R9: faixa aberta de um lado', () => {
    expect(nbsp(priceRangeLabel({ minPrice: '100', sort: '-createdAt' }))).toBe(
      'A partir de R$ 100',
    );
    expect(nbsp(priceRangeLabel({ maxPrice: '50.5', sort: '-createdAt' }))).toBe('Até R$ 50,50');
  });

  it('R12: o "✕" remove só aquele filtro; o de preço tira mínimo e máximo', () => {
    const filters = { categoryId: 'c1', minPrice: '1', maxPrice: '2', sort: 'price' as const };

    expect(withoutChip(filters, 'categoryId')).toMatchObject({
      categoryId: undefined,
      minPrice: '1',
    });
    expect(withoutChip(filters, 'price')).toMatchObject({
      categoryId: 'c1',
      minPrice: undefined,
      maxPrice: undefined,
      sort: 'price',
    });
  });

  it('CA9: mostra o chip "Vendedor: <nome>" e desfaz o filtro do vendedor', () => {
    const filters = {
      sellerId: '0190a000-0000-7000-8000-000000000001',
      sellerName: 'tiago_trocas',
      sort: '-createdAt' as const,
    };

    expect(chipsOf(filters, options)).toEqual([{ key: 'seller', label: 'Vendedor: tiago_trocas' }]);
    expect(withoutChip(filters, 'seller')).toEqual({ sort: '-createdAt' });
  });
});
