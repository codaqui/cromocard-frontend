import { describe, expect, it } from 'vitest';

import { formatHighlightNumber, formatUpdatedAt, shareImageFileName } from './album-share.format';

const NOW = new Date(2026, 11, 1, 15, 0);

describe('formatUpdatedAt', () => {
  it('R15: no mesmo dia, "hoje às <hora>"', () => {
    expect(formatUpdatedAt(new Date(2026, 11, 1, 14, 32).toISOString(), NOW)).toBe('hoje às 14:32');
  });

  it('R15: em outro dia do ano, "em <dia/mês> às <hora>"', () => {
    expect(formatUpdatedAt(new Date(2026, 10, 28, 10, 5).toISOString(), NOW)).toBe(
      'em 28/11 às 10:05',
    );
  });

  it('R15: de outro ano, com o ano', () => {
    expect(formatUpdatedAt(new Date(2025, 10, 28, 10, 5).toISOString(), NOW)).toBe(
      'em 28/11/2025 às 10:05',
    );
  });
});

describe('formatHighlightNumber', () => {
  it('R14: completa com zero o número de um dígito, como no Figma', () => {
    expect(formatHighlightNumber('7')).toBe('07');
    expect(formatHighlightNumber('10')).toBe('10');
    expect(formatHighlightNumber('SV107')).toBe('SV107');
  });
});

describe('shareImageFileName', () => {
  it('R12: o PNG leva o título do álbum no nome', () => {
    expect(shareImageFileName('Copa do Mundo 2026 — Panini')).toBe(
      'progresso-copa-do-mundo-2026-panini.png',
    );
  });
});
