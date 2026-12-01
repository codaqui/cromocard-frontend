import { describe, expect, it } from 'vitest';

import { albumShareTexts, shareCardTexts, sharedAlbumTexts } from './album-share.labels';

describe('shareCardTexts', () => {
  it('CA1: monta os textos do cartão de 44 de 54', () => {
    expect(shareCardTexts.collector('elisa.raras')).toBe('Colecionador: @elisa.raras');
    expect(shareCardTexts.completed(81)).toBe('81% Concluído');
    expect(shareCardTexts.ofTotal(44, 54)).toBe('(44 de 54 cartas)');
    expect(shareCardTexts.remaining(10)).toBe('Faltam 10 cartas para completar');
    expect(shareCardTexts.owned(44, 81)).toBe('44 no álbum (81%)');
    expect(shareCardTexts.missing(10)).toBe('10 faltantes');
    expect(shareCardTexts.extra(6)).toBe('6 repetidas');
    expect(shareCardTexts.highlightsCount(3)).toBe('3 cartas em destaque');
    expect(shareCardTexts.cardNumber('07')).toBe('Nº 07');
    expect(shareCardTexts.updated('hoje às 14:32')).toBe('Atualizado hoje às 14:32');
  });

  it('R3: usa o singular com uma carta só', () => {
    expect(shareCardTexts.ofTotal(1, 1)).toBe('(1 de 1 carta)');
    expect(shareCardTexts.remaining(1)).toBe('Falta 1 carta para completar');
    expect(shareCardTexts.missing(1)).toBe('1 faltante');
    expect(shareCardTexts.extra(1)).toBe('1 repetida');
    expect(shareCardTexts.highlightsCount(1)).toBe('1 carta em destaque');
  });

  it('L13: sem total, "<x> no álbum" sem o percentual', () => {
    expect(shareCardTexts.owned(3)).toBe('3 no álbum');
  });
});

describe('albumShareTexts', () => {
  it('CA4: o alerta do álbum vazio cita o título do álbum', () => {
    expect(albumShareTexts.emptyMessage('Copa do Mundo 2026')).toBe(
      'O álbum "Copa do Mundo 2026" ainda está em 0%: nenhuma carta foi marcada como possuo. Quer compartilhar mesmo assim?',
    );
  });

  it('R8: a dica da opção conta as faltantes, com o singular', () => {
    expect(albumShareTexts.showMissingHint(10)).toBe(
      'Lista as 10 cartas que faltam para completar o álbum.',
    );
    expect(albumShareTexts.showMissingHint(1)).toBe(
      'Lista a carta que falta para completar o álbum.',
    );
  });

  it('R13: o QR é descrito pelo título do álbum', () => {
    expect(albumShareTexts.qrImage('Copa')).toBe('QR Code do link do álbum Copa');
  });
});

describe('sharedAlbumTexts', () => {
  it('R9: conta as faltantes da página do link, com o singular', () => {
    expect(sharedAlbumTexts.missingCount(10)).toBe('10 cartas para completar');
    expect(sharedAlbumTexts.missingCount(1)).toBe('1 carta para completar');
  });
});
