import { describe, expect, it } from 'vitest';

import { albumRequestSchema, emptyAlbumRequest } from './album-request.schemas';

const filled = {
  ...emptyAlbumRequest,
  title: ' Panini Brasileirão 2026 ',
  year: '2026',
  publisher: 'Panini',
  categoryId: 'cat-futebol',
};

const messagesOf = (input: unknown) => {
  const result = albumRequestSchema.safeParse(input);
  return result.success ? [] : result.error.issues.map(({ message }) => message);
};

describe('albumRequestSchema', () => {
  it('CA3: sem os obrigatórios, pede nome, ano, editora e franquia com "Informe o <campo>."', () => {
    expect(messagesOf(emptyAlbumRequest)).toEqual([
      'Informe o nome do álbum.',
      'Informe o ano.',
      'Informe a editora.',
      'Informe a franquia.',
    ]);
  });

  it('CA2: sem os opcionais, manda nulo no total, no link, no idioma e na capa', () => {
    expect(albumRequestSchema.parse(filled)).toEqual({
      title: 'Panini Brasileirão 2026',
      year: 2026,
      publisher: 'Panini',
      categoryId: 'cat-futebol',
      totalCards: null,
      referenceUrl: null,
      languageCode: null,
      coverUrl: null,
    });
  });

  it('R3: converte o total de cartas e mantém link, idioma e capa', () => {
    const album = albumRequestSchema.parse({
      ...filled,
      totalCards: '420',
      referenceUrl: 'https://panini.com.br',
      languageCode: 'pt-BR',
      coverUrl: 'https://cdn/capa.png',
    });

    expect(album).toMatchObject({
      totalCards: 420,
      referenceUrl: 'https://panini.com.br',
      languageCode: 'pt-BR',
      coverUrl: 'https://cdn/capa.png',
    });
  });

  it('R4: recusa total zero, ano sem 4 dígitos e link sem http', () => {
    expect(messagesOf({ ...filled, totalCards: '0', year: '26', referenceUrl: 'panini' })).toEqual([
      'Informe o total de cartas em números.',
      'Informe o ano com 4 dígitos.',
      'Informe um link que comece com http:// ou https://.',
    ]);
  });
});
