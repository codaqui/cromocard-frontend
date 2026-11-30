import { describe, expect, it } from 'vitest';

import {
  cardOptionLabel,
  catalogHelpOf,
  lastEditLabelOf,
  sellerListingErrorOf,
} from './listings.labels';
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
  it.each([
    [
      'LISTING_HAS_PENDING_ORDER',
      'Este anúncio tem uma compra em andamento e não pode ser pausado agora',
    ],
    ['LISTING_HAS_OPEN_ORDERS', 'Este anúncio tem pedidos em andamento e não pode ser excluído'],
    ['STRIPE_ACCOUNT_NOT_READY', 'Não foi possível reativar: sua conta está com restrição'],
  ])('L11: o erro %s mostra o texto aprovado', (code, text) => {
    expect(sellerListingErrorOf({ code, message: 'da API' })).toBe(text);
  });

  it('usa a mensagem da API para os outros erros', () => {
    expect(sellerListingErrorOf({ code: 'X', message: 'Falhou' })).toBe('Falhou');
    expect(sellerListingErrorOf({ message: 'Sem código' })).toBe('Sem código');
  });

  it('R3: mostra a última edição com data e hora', () => {
    expect(lastEditLabelOf('2026-11-30T12:42:00.000Z')).toMatch(
      /^Última edição: \d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}$/,
    );
  });
});
