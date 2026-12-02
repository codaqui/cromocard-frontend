import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { downloadFile } from '@/lib/download-file';

import { COPA_CARD } from './album-share.fixtures';
import { downloadShareImage, type ImagePalette, paletteOf } from './album-share.image';
import { shareSnapshotOf } from './album-share.snapshot';

vi.mock('@/lib/download-file', () => ({ downloadFile: vi.fn() }));

const palette: ImagePalette = {
  background: '#020f1b',
  eyebrow: '#47d6ff',
  text: '#d5e4f5',
  muted: '#c0c6d6',
  highlight: '#00d2ff',
  track: '#283643',
  fontFamily: 'Plus Jakarta Sans',
};

const NOW = new Date(2026, 11, 1, 15, 0);

interface Rect {
  color: string;
  width: number;
}

function fakeContext() {
  const texts: { text: string; color: string }[] = [];
  const rects: Rect[] = [];
  const context = {
    font: '',
    fillStyle: '',
    textBaseline: '',
    fillText(text: string) {
      texts.push({ text, color: this.fillStyle });
    },
    fillRect(_x: number, _y: number, width: number) {
      rects.push({ color: this.fillStyle, width });
    },
  };
  return { context, texts, rects };
}

let canvas: ReturnType<typeof fakeContext>;
let toBlob: MockInstance<HTMLCanvasElement['toBlob']>;

beforeEach(() => {
  vi.mocked(downloadFile).mockReset();
  canvas = fakeContext();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    canvas.context as unknown as CanvasRenderingContext2D,
  );
  toBlob = vi
    .spyOn(HTMLCanvasElement.prototype, 'toBlob')
    .mockImplementation((callback) => callback(new Blob(['png'], { type: 'image/png' })));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('downloadShareImage', () => {
  it('R12: desenha os campos do cartão num PNG e baixa com o nome do álbum', async () => {
    await downloadShareImage(shareSnapshotOf(COPA_CARD, NOW), palette, 'progresso-copa.png');

    expect(canvas.texts.map(({ text }) => text)).toEqual([
      'ÁLBUM OFICIAL • CromoCard',
      'Copa do Mundo 2026',
      'Colecionador: @elisa.raras',
      'VALOR ESTIMADO R$\u00a012.785,00',
      '81% Concluído (44 de 54 cartas)',
      'Faltam 10 cartas para completar',
      '44 no álbum (81%) • 10 faltantes • 6 repetidas',
      'Lionel Messi • Nº 10 • R$\u00a04.250',
      'Vinicius Jr • Nº 07 • R$\u00a01.890,50',
      'Escudo • R$\u00a0380',
      'Atualizado hoje às 14:32',
    ]);
    const [blob, fileName] = vi.mocked(downloadFile).mock.calls[0]!;
    expect(blob.type).toBe('image/png');
    expect(fileName).toBe('progresso-copa.png');
  });

  it('R12: a barra do progresso é proporcional ao percentual', async () => {
    await downloadShareImage(shareSnapshotOf(COPA_CARD, NOW), palette, 'p.png');

    const [, track, fill] = canvas.rects;
    expect(track?.color).toBe(palette.track);
    expect(fill?.color).toBe(palette.highlight);
    expect(fill!.width / track!.width).toBeCloseTo(0.81);
  });

  it('L13: sem total, a imagem sai sem a barra e sem o "Faltam"', async () => {
    const card = { ...COPA_CARD, totalCards: 0, username: null };

    await downloadShareImage(shareSnapshotOf(card, NOW), palette, 'p.png');

    expect(canvas.rects).toHaveLength(1);
    expect(canvas.texts.map(({ text }) => text)).toContain('Progresso indisponível');
    expect(canvas.texts.map(({ text }) => text)).not.toContain('Colecionador: @elisa.raras');
  });

  it('R12: sem canvas no navegador, falha sem baixar nada', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);

    await expect(
      downloadShareImage(shareSnapshotOf(COPA_CARD, NOW), palette, 'p.png'),
    ).rejects.toThrow('Canvas indisponível');
    expect(downloadFile).not.toHaveBeenCalled();
  });

  it('R12: se o navegador não gerar o PNG, falha sem baixar nada', async () => {
    toBlob.mockImplementation((callback) => callback(null));

    await expect(
      downloadShareImage(shareSnapshotOf(COPA_CARD, NOW), palette, 'p.png'),
    ).rejects.toThrow('PNG não gerado');
    expect(downloadFile).not.toHaveBeenCalled();
  });
});

describe('paletteOf', () => {
  it('R12: lê as cores da imagem dos tokens do tema', () => {
    const element = document.createElement('div');
    element.style.setProperty('--color-highlight', ' #00d2ff ');
    document.body.append(element);

    expect(paletteOf(element).highlight).toBe('#00d2ff');
    element.remove();
  });
});
