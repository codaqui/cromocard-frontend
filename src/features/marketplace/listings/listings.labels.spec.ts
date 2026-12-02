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

describe('textos da gestão de anúncios', () => {
  const NOW = new Date(2026, 10, 30, 15, 0);
  const editedAt = (day: number, hour: number, minute: number) =>
    new Date(2026, 10, day, hour, minute).toISOString();

  it('L17: editado hoje mostra "hoje às HH:mm", como no Figma', () => {
    expect(lastEditLabelOf(editedAt(30, 9, 42), NOW)).toBe('Última edição: hoje às 09:42');
  });

  it('L17: editado na véspera mostra "ontem às HH:mm", mesmo com menos de 24 horas', () => {
    expect(lastEditLabelOf(editedAt(29, 23, 5), NOW)).toBe('Última edição: ontem às 23:05');
  });

  it('L17: editado antes de ontem mostra a data', () => {
    expect(lastEditLabelOf(editedAt(27, 8, 0), NOW)).toBe('Última edição: 27/11/2026 às 08:00');
  });
});
