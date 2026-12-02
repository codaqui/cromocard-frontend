import { describe, expect, it } from 'vitest';

import { cardRequestSchema, emptyCardRequest, LOOSE_CARD } from './card-request.schemas';

const filled = {
  ...emptyCardRequest,
  name: ' Lionel Messi ',
  number: 'GB-10',
  albumId: 'album-copa',
  categoryId: 'cat-futebol',
  rarityId: 'rar-lendaria',
  languageId: 'lang-pt',
  frontImageUrl: 'https://cdn/frente.png',
};

const messagesOf = (values: typeof filled): Record<string, string> => {
  const result = cardRequestSchema.safeParse(values);
  if (result.success) return {};
  return Object.fromEntries(
    result.error.issues.map(({ path, message }) => [String(path[0]), message]),
  );
};

describe('cardRequestSchema', () => {
  it('CA3: cada obrigatório vazio mostra "Informe o <campo>."', () => {
    expect(messagesOf(emptyCardRequest)).toEqual({
      name: 'Informe o nome da carta.',
      number: 'Informe o número.',
      albumId: 'Informe o álbum.',
      categoryId: 'Informe a franquia.',
      rarityId: 'Informe a raridade.',
      languageId: 'Informe o idioma.',
      frontImageUrl: 'Informe a foto da frente.',
    });
  });

  it('CA1: entrega à API o nome sem espaços, o álbum e o verso vazio como nulo', () => {
    expect(cardRequestSchema.parse({ ...filled, releaseYear: '2026' })).toEqual({
      name: 'Lionel Messi',
      number: 'GB-10',
      albumId: 'album-copa',
      categoryId: 'cat-futebol',
      rarityId: 'rar-lendaria',
      languageId: 'lang-pt',
      releaseYear: 2026,
      frontImageUrl: 'https://cdn/frente.png',
      backImageUrl: null,
    });
  });

  it('CA12: a carta avulsa vai para a API sem álbum', () => {
    expect(cardRequestSchema.parse({ ...filled, albumId: LOOSE_CARD }).albumId).toBeNull();
  });

  it('R4: o ano é opcional, mas quando informado tem 4 dígitos', () => {
    expect(cardRequestSchema.parse(filled).releaseYear).toBeNull();
    expect(messagesOf({ ...filled, releaseYear: '26' })).toEqual({
      releaseYear: 'Informe o ano com 4 dígitos.',
    });
  });

  it('R4: recusa o nome acima de 160 caracteres', () => {
    expect(messagesOf({ ...filled, name: 'a'.repeat(161) })).toHaveProperty('name');
  });
});
