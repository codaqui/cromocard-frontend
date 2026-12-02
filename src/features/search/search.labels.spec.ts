import { describe, expect, it } from 'vitest';

import { searchLabels } from './search.labels';

describe('searchLabels', () => {
  it('R5: monta o resumo com o plural de cada grupo', () => {
    expect(searchLabels.summary({ cards: 842, users: 36, groups: 12, albums: 5 })).toBe(
      '842 cartas, 36 usuários, 12 grupos e 5 álbuns',
    );
    expect(searchLabels.summary({ cards: 1, users: 1, groups: 1, albums: 1 })).toBe(
      '1 carta, 1 usuário, 1 grupo e 1 álbum',
    );
  });

  it('R6: a aba mostra o nome e a contagem entre parênteses', () => {
    expect(searchLabels.tab('tudo', 895)).toBe('Tudo (895)');
    expect(searchLabels.tab('albuns', 1500)).toBe('Álbuns (1.500)');
  });

  it('R11: a linha do álbum junta a categoria e as cartas, sem categoria quando não há', () => {
    expect(searchLabels.albumMeta('Pokémon', 1198)).toBe('Pokémon • 1.198 cartas');
    expect(searchLabels.albumMeta(undefined, 1)).toBe('1 carta');
  });
});
