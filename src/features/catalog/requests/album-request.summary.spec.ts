import { describe, expect, it } from 'vitest';

import { emptyAlbumRequest } from './album-request.schemas';
import { albumPreviewOf, albumSentSummaryOf } from './album-request.summary';
import { cardRequestOptions } from './test/customerRequestFixtures';

const album = {
  ...emptyAlbumRequest,
  title: 'Panini Brasileirão 2026',
  year: '2026',
  publisher: 'Panini',
  categoryId: 'cat-futebol',
};

describe('albumPreviewOf', () => {
  it('R12: mostra a capa, o nome, a editora e a franquia, sem preço nem raridade', () => {
    expect(
      albumPreviewOf({ ...album, coverUrl: 'https://cdn/capa.png' }, cardRequestOptions),
    ).toEqual({
      eyebrow: 'Panini',
      year: 2026,
      imageUrl: 'https://cdn/capa.png',
      footnote: null,
      name: 'Panini Brasileirão 2026',
      details: 'Panini • Futebol',
    });
  });

  it('R12: com o formulário vazio, a prévia fica sem ano, sem foto e sem detalhes', () => {
    expect(albumPreviewOf({}, cardRequestOptions)).toMatchObject({
      eyebrow: '',
      year: null,
      imageUrl: '',
      name: '',
      details: '',
    });
  });
});

describe('albumSentSummaryOf', () => {
  it('R7 e L10: monta o resumo no layout da carta, com idioma, franquia e total de cartas', () => {
    const summary = albumSentSummaryOf(
      { ...album, languageCode: 'pt-BR', totalCards: '420', coverUrl: 'https://cdn/capa.png' },
      cardRequestOptions,
    );

    expect(summary).toMatchObject({
      franchise: 'Futebol',
      details: 'Panini • 2026',
      chips: ['Português (Brasil)', 'Futebol', '420 cartas'],
      photosLabel: '1 Foto Anexada (Capa)',
    });
  });

  it('CA2: sem os opcionais, os chips têm só a franquia e a capa aparece como ausente', () => {
    expect(albumSentSummaryOf(album, cardRequestOptions)).toMatchObject({
      chips: ['Futebol'],
      photosLabel: 'Sem foto da capa',
    });
  });
});
