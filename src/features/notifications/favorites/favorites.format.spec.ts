import { describe, expect, it } from 'vitest';

import { formatFavoritePrice, formatMemberCount, groupInitials } from './favorites.format';

describe('formatFavoritePrice', () => {
  it('R12: mostra o preço sempre com centavos, como no Figma', () => {
    expect(formatFavoritePrice('1790.00')).toBe('R$ 1.790,00');
    expect(formatFavoritePrice('720.5')).toBe('R$ 720,50');
  });
});

describe('groupInitials (CCD057, L10)', () => {
  it('R12: usa as duas primeiras palavras, pulando "de", "da", "do", "das", "dos" e "e"', () => {
    expect(groupInitials('Mestres de Kanto TCG')).toBe('MK');
    expect(groupInitials('Trocas da Copa 2026')).toBe('TC');
    expect(groupInitials('Amigos do Bairro')).toBe('AB');
    expect(groupInitials('Clube das Figurinhas')).toBe('CF');
    expect(groupInitials('Turma dos Cards')).toBe('TC');
    expect(groupInitials('Trocas e Vendas')).toBe('TV');
  });

  it('R12: segue a regra decidida mesmo onde o exemplo do Figma é outro', () => {
    expect(groupInitials('Colecionadores Panini Prizm Brasil')).toBe('CP');
    expect(groupInitials('Vintage TCG Graders')).toBe('VT');
  });

  it('R12: pula as palavras que não começam com letra', () => {
    expect(groupInitials('Copa 2026 - Trocas RJ')).toBe('CT');
    expect(groupInitials('2026 Mundial')).toBe('M');
  });

  it('R12: ignora maiúsculas nas palavras puladas e mantém o acento da inicial', () => {
    expect(groupInitials('Liga De Ônix')).toBe('LÔ');
    expect(groupInitials('  ética   e colecionismo ')).toBe('ÉC');
  });

  it('R12: com uma palavra só, mostra uma inicial', () => {
    expect(groupInitials('Pokémon')).toBe('P');
  });
});

describe('formatMemberCount (CCD057, L10)', () => {
  it('R12: mostra "1 membro" no singular', () => {
    expect(formatMemberCount(1)).toBe('1 membro');
  });

  it('R12: mostra o plural com o separador de milhar do pt-BR', () => {
    expect(formatMemberCount(0)).toBe('0 membros');
    expect(formatMemberCount(142)).toBe('142 membros');
    expect(formatMemberCount(2380)).toBe('2.380 membros');
  });
});
