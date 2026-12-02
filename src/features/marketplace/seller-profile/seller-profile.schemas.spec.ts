import { describe, expect, it } from 'vitest';

import { storeAddressLabel } from './seller-profile.labels';
import { sellerProfileSchema } from './seller-profile.schemas';

const valid = { storeName: 'Elisa Cartas Raras', bio: 'Cartas raras', avatarUrl: null };

describe('sellerProfileSchema', () => {
  it('CA1: aceita nome, bio e logo e tira os espaços das pontas', () => {
    const parsed = sellerProfileSchema.parse({
      ...valid,
      storeName: '  Loja Nova  ',
      avatarUrl: 'http://localhost:9000/avatars/logo.png',
    });

    expect(parsed).toEqual({
      storeName: 'Loja Nova',
      bio: 'Cartas raras',
      avatarUrl: 'http://localhost:9000/avatars/logo.png',
    });
  });

  it('CA4: recusa nome vazio ou acima de 160 e bio acima de 300', () => {
    const errorOf = (values: object) =>
      sellerProfileSchema.safeParse({ ...valid, ...values }).error?.issues[0]?.message;

    expect(errorOf({ storeName: '   ' })).toBe('Informe o nome da loja');
    expect(errorOf({ storeName: 'a'.repeat(161) })).toBe('Use até 160 caracteres');
    expect(errorOf({ bio: 'b'.repeat(301) })).toBe('Use até 300 caracteres');
  });

  it('bio vazia vai como nula', () => {
    expect(sellerProfileSchema.parse({ ...valid, bio: '  ' }).bio).toBeNull();
  });

  it('R2: escreve o endereço da loja com o nome de usuário', () => {
    expect(storeAddressLabel('elisa.raras')).toBe(
      'Endereço da loja: cromocard.com.br/u/elisa.raras',
    );
    expect(storeAddressLabel(null)).toBe('Endereço da loja: cromocard.com.br/u/');
  });
});
