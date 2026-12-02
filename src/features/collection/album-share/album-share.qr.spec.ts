import { create } from 'qrcode';
import { describe, expect, it } from 'vitest';

import { qrMatrixOf, qrPathOf } from './album-share.qr';

const URL = 'https://cromocard.com.br/u/elisa.raras/albuns/copa';

describe('qrPathOf', () => {
  it('R13: desenha um quadrado por módulo escuro, linha a linha', () => {
    const modules = { size: 2, get: (row: number, column: number) => (row === column ? 1 : 0) };

    expect(qrPathOf(modules)).toBe('M0 0h1v1h-1zM1 1h1v1h-1z');
  });
});

describe('qrMatrixOf', () => {
  it('R13: o QR codifica o link recebido, com correção M', async () => {
    const expected = create(URL, { errorCorrectionLevel: 'M' }).modules;

    const matrix = await qrMatrixOf(URL);

    expect(matrix).toEqual({ size: expected.size, path: qrPathOf(expected) });
  });
});
