import { describe, expect, it } from 'vitest';

import {
  filtersFromSearchParams,
  hasActiveFilters,
  searchParamsFromFilters,
} from './explore.search-params';

const read = (query: string) => filtersFromSearchParams(new URLSearchParams(query));

describe('explore.search-params', () => {
  it('CA6: sem parâmetros, ordena por mais recentes e não filtra', () => {
    expect(read('')).toEqual({ sort: '-createdAt' });
    expect(hasActiveFilters(read(''))).toBe(false);
  });

  it('L9: lê os filtros em pt-BR, como o link da Home (?ordem=recentes)', () => {
    expect(read('ordem=recentes')).toEqual({ sort: '-createdAt' });
    expect(
      read(
        'busca=chari&categoria=0193a1b2-0000-7000-8000-000000000001&condicao=0193a1b2-0000-7000-8000-000000000002&precoMin=100&precoMax=2000&ordem=menor-preco',
      ),
    ).toEqual({
      q: 'chari',
      categoryId: '0193a1b2-0000-7000-8000-000000000001',
      conditionId: '0193a1b2-0000-7000-8000-000000000002',
      minPrice: '100',
      maxPrice: '2000',
      sort: 'price',
    });
  });

  it('ignora ordem desconhecida, preço inválido e busca com menos de 2 letras e id que não é uuid', () => {
    expect(read('ordem=nome&precoMin=abc&busca=c&categoria=pokemon')).toEqual({
      sort: '-createdAt',
    });
  });

  it('L9: grava só o que difere do padrão', () => {
    const params = searchParamsFromFilters({
      categoryId: '0193a1b2-0000-7000-8000-000000000001',
      sort: '-price',
    });

    expect(params.toString()).toBe(
      'categoria=0193a1b2-0000-7000-8000-000000000001&ordem=maior-preco',
    );
    expect(searchParamsFromFilters({ sort: '-createdAt' }).toString()).toBe('');
  });

  it('R17: há filtro ativo com qualquer filtro preenchido, mas não só com a ordem', () => {
    expect(hasActiveFilters({ maxPrice: '10', sort: '-createdAt' })).toBe(true);
    expect(hasActiveFilters({ sort: 'price' })).toBe(false);
  });
});
