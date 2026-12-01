import { describe, expect, it } from 'vitest';

import { cardOptionLabel, catalogHelpOf, lastEditLabelOf } from './listings.labels';
import { charizard } from './test/listingsFixtures';

const looseCard = { ...charizard, number: null, album: null, category: null };

describe('listings.labels', () => {
  it('R12: monta o nome da carta e a ajuda com a categoria e o álbum', () => {
    expect(cardOptionLabel(charizard)).toBe(
      'Charizard VMAX Shiny Secret - Shining Fates (SV107/SV122)',
    );
    expect(catalogHelpOf(charizard)).toBe(
      'Identificada no catálogo oficial Pokémon TCG • Shining Fates',
    );
  });

  it('R12: carta avulsa, sem álbum nem número, mostra só o que tem', () => {
    expect(cardOptionLabel(looseCard)).toBe('Charizard VMAX Shiny Secret');
    expect(catalogHelpOf(looseCard)).toBe('Identificada no catálogo oficial');
    expect(catalogHelpOf({ ...looseCard, category: charizard.category })).toBe(
      'Identificada no catálogo oficial Pokémon TCG',
    );
  });
});

describe('última edição do anúncio (R3)', () => {
  const now = new Date(2026, 10, 30, 18, 0);

  it('R3: editado hoje mostra "hoje às" e a hora, como no frame', () => {
    expect(lastEditLabelOf(new Date(2026, 10, 30, 9, 42).toISOString(), now)).toBe(
      'Última edição: hoje às 09:42',
    );
  });

  it('R3: editado ontem mostra "ontem às" e a hora', () => {
    expect(lastEditLabelOf(new Date(2026, 10, 29, 23, 5).toISOString(), now)).toBe(
      'Última edição: ontem às 23:05',
    );
  });

  it('R3: editado antes de ontem mostra a data e a hora', () => {
    expect(lastEditLabelOf(new Date(2026, 10, 2, 8, 0).toISOString(), now)).toBe(
      'Última edição: 02/11/2026 às 08:00',
    );
  });
});
