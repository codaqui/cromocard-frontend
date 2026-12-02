import { describe, expect, it } from 'vitest';

import { cardPreviewOf, cardSentSummaryOf } from './card-request.summary';
import { emptyCardRequest, LOOSE_CARD } from './card-request.schemas';
import { cardRequestOptions, FRONT_URL } from './test/customerRequestFixtures';

const values = {
  ...emptyCardRequest,
  name: ' Lionel Messi - Golden Ball ',
  number: 'GB-10',
  releaseYear: '2026',
  albumId: 'album-copa',
  categoryId: 'cat-futebol',
  rarityId: 'rar-lendaria',
  languageId: 'lang-pt',
  frontImageUrl: FRONT_URL,
};

describe('cardPreviewOf', () => {
  it('R13 e L14: mostra a foto, o nome, o álbum com a franquia, a editora, o ano e a raridade', () => {
    expect(cardPreviewOf(values, cardRequestOptions)).toEqual({
      eyebrow: 'Panini',
      year: 2026,
      imageUrl: FRONT_URL,
      footnote: 'Lendária',
      name: 'Lionel Messi - Golden Ball',
      details: 'Copa do Mundo 2026 • Futebol',
    });
  });

  it('R13: a carta avulsa mostra "CARTA AVULSA" e a franquia escolhida', () => {
    const preview = cardPreviewOf(
      { ...values, albumId: LOOSE_CARD, categoryId: 'cat-pokemon', releaseYear: '20' },
      cardRequestOptions,
    );

    expect(preview).toMatchObject({ eyebrow: 'CARTA AVULSA', year: null, details: 'Pokémon' });
  });

  it('R13: antes de preencher, a prévia fica vazia', () => {
    expect(cardPreviewOf({}, cardRequestOptions)).toEqual({
      eyebrow: '',
      year: null,
      imageUrl: '',
      footnote: null,
      name: '',
      details: '',
    });
  });

  it('L14: álbum sem editora mostra o título em cima', () => {
    expect(cardPreviewOf({ albumId: 'album-livre' }, cardRequestOptions).eyebrow).toBe(
      'Álbum sem franquia',
    );
  });
});

describe('cardSentSummaryOf', () => {
  it('L15 e L16: resume a franquia, o álbum com o ano, as etiquetas e as fotos', () => {
    expect(cardSentSummaryOf(values, cardRequestOptions)).toMatchObject({
      franchise: 'Futebol',
      name: 'Lionel Messi - Golden Ball',
      details: 'Copa do Mundo 2026 — Panini • 2026',
      chips: ['Português (Brasil)', 'Futebol', '#GB-10'],
      photosLabel: '1 Foto Anexada (Frente)',
    });
  });

  it('L16: com o verso, conta as duas fotos; sem álbum nem ano, os detalhes ficam vazios', () => {
    const summary = cardSentSummaryOf(
      { ...values, albumId: LOOSE_CARD, releaseYear: '', backImageUrl: FRONT_URL },
      cardRequestOptions,
    );

    expect(summary).toMatchObject({
      details: '',
      photosLabel: '2 Fotos Anexadas (Frente e Verso)',
    });
  });
});
