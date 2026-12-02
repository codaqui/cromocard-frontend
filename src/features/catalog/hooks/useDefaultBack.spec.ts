import { describe, expect, it } from 'vitest';

import { defaultBackOf } from './useDefaultBack';

const BACK_URL = 'https://hml-api.cromocard.com.br/uploads/cards/verso_pokemon.png';
const root = { id: 'pokemon', parentCategoryId: null };
const child = { id: 'base-set', parentCategoryId: 'pokemon' };
const defaults = [{ id: 'pokemon', name: 'Pokémon', backImageUrl: BACK_URL }];

describe('defaultBackOf', () => {
  it('CCD106 CA5: usa o verso padrão da própria franquia', () => {
    expect(defaultBackOf({ categoryId: 'pokemon', categories: [root], defaults })).toEqual({
      url: BACK_URL,
      description: 'Verso padrão da franquia Pokémon, usado quando nenhum verso é enviado.',
    });
  });

  it('CCD106 CA11: a subcategoria sem verso usa o da categoria raiz', () => {
    const categories = [root, child];

    expect(defaultBackOf({ categoryId: 'base-set', categories, defaults })?.url).toBe(BACK_URL);
  });

  it('CCD106 R9: sem franquia ou sem verso cadastrado, não há verso padrão', () => {
    const noBack = [{ id: 'pokemon', name: 'Pokémon', backImageUrl: null }];

    expect(defaultBackOf({ categoryId: '', categories: [root], defaults })).toBeUndefined();
    expect(
      defaultBackOf({ categoryId: 'pokemon', categories: [root], defaults: noBack }),
    ).toBeUndefined();
  });

  it('não entra em laço quando a categoria aponta para ela mesma', () => {
    const loop = [{ id: 'yugioh', parentCategoryId: 'yugioh' }];

    expect(defaultBackOf({ categoryId: 'yugioh', categories: loop, defaults })).toBeUndefined();
  });
});
