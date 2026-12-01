import { describe, expect, it } from 'vitest';

import { formatPrice, joinMeta, salesLabel } from './home.format';

describe('home.format', () => {
  it('mostra o preço sempre com centavos, como o Figma', () => {
    expect(formatPrice('380.00').replace(/\s/g, ' ')).toBe('R$ 380,00');
    expect(formatPrice('1750.5').replace(/\s/g, ' ')).toBe('R$ 1.750,50');
  });

  it('junta as partes com o ponto e ignora as vazias', () => {
    expect(joinMeta('Pokémon', 'Espada & Escudo')).toBe('Pokémon • Espada & Escudo');
    expect(joinMeta('18 vendas', null, undefined)).toBe('18 vendas');
  });

  it('usa o singular para uma venda', () => {
    expect(salesLabel(1)).toBe('1 venda');
    expect(salesLabel(18)).toBe('18 vendas');
  });
});
