import { describe, expect, it } from 'vitest';

import { favoritesTexts as t } from './favorites.labels';

describe('favoritesTexts.album', () => {
  it('mostra a editora e o total de cartas, no singular quando é uma só', () => {
    expect(t.album.details('Panini', 680)).toBe('Panini • 680 cartas');
    expect(t.album.details(null, 1)).toBe('1 carta');
  });

  it('mostra o progresso da coleção e o aviso de remoção com o título', () => {
    expect(t.album.progress(412, 680)).toBe('412 / 680 cartas');
    expect(t.album.percentage(61)).toBe('61%');
    expect(t.album.removed('Euro 2024')).toBe('Álbum “Euro 2024” removido dos favoritos');
  });
});
