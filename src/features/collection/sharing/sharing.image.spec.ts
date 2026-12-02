import { afterEach, beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { downloadFile } from '@/lib/download-file';

import {
  type CollectionSnapshot,
  downloadCollectionImage,
  type ImagePalette,
  paletteOf,
  wrapLines,
} from './sharing.image';

vi.mock('@/lib/download-file', () => ({ downloadFile: vi.fn() }));

const palette: ImagePalette = {
  background: '#020f1b',
  avatar: '#153454',
  avatarText: '#a7c8ff',
  eyebrow: '#47d6ff',
  text: '#d5e4f5',
  muted: '#c0c6d6',
  fontFamily: 'Plus Jakarta Sans',
};

const snapshot: CollectionSnapshot = {
  initials: 'GA',
  eyebrow: 'Coleção de @gabriel12',
  totals: '4 álbuns • 184 cartas • 28 repetidas',
  progress:
    'Copa do Mundo 2026 82% • Destinos Brilhantes 60% • Romance Dawn 90% • Legend of Blue Eyes 57%',
};

interface DrawnText {
  text: string;
  font: string;
  color: string;
}

let getContext: MockInstance<HTMLCanvasElement['getContext']>;
let toBlob: MockInstance<HTMLCanvasElement['toBlob']>;

const lastCanvas = () => getContext.mock.contexts.at(-1) as HTMLCanvasElement;

function fakeContext() {
  const drawn: DrawnText[] = [];
  const context = {
    get canvas() {
      return lastCanvas();
    },
    font: '',
    fillStyle: '',
    textAlign: '',
    textBaseline: '',
    measureText: (text: string) => ({ width: text.length * 12 }),
    fillText(text: string) {
      drawn.push({ text, font: this.font, color: this.fillStyle });
    },
    fillRect: vi.fn(),
    beginPath: vi.fn(),
    arc: vi.fn(),
    fill: vi.fn(),
  };
  return { context, drawn };
}

let canvas: ReturnType<typeof fakeContext>;

beforeEach(() => {
  vi.mocked(downloadFile).mockReset();
  canvas = fakeContext();
  getContext = vi
    .spyOn(HTMLCanvasElement.prototype, 'getContext')
    .mockReturnValue(canvas.context as unknown as CanvasRenderingContext2D);
  toBlob = vi
    .spyOn(HTMLCanvasElement.prototype, 'toBlob')
    .mockImplementation((callback) => callback(new Blob(['png'], { type: 'image/png' })));
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('wrapLines', () => {
  const measure = (text: string) => text.length * 10;

  it('R13: quebra o texto em linhas que cabem na largura', () => {
    expect(wrapLines('Copa 82% • Romance 90%', 100, measure)).toEqual([
      'Copa 82% •',
      'Romance',
      '90%',
    ]);
  });

  it('R13: a palavra maior que a largura fica sozinha na linha', () => {
    expect(wrapLines('Supercalifragilístico 1%', 50, measure)).toEqual([
      'Supercalifragilístico',
      '1%',
    ]);
  });
});

describe('downloadCollectionImage', () => {
  it('R13: desenha o resumo do modal com as cores do tema e baixa colecao-<nome>.png', async () => {
    await downloadCollectionImage(snapshot, palette, 'colecao-gabriel12.png');

    const texts = canvas.drawn.map(({ text }) => text);
    expect(texts.slice(0, 3)).toEqual(['GA', 'COLEÇÃO DE @GABRIEL12', snapshot.totals]);
    expect(texts.slice(3).join(' ')).toBe(snapshot.progress);
    expect(canvas.drawn[1]).toMatchObject({ color: palette.eyebrow });
    expect(canvas.drawn[2]?.font).toBe('700 32px Plus Jakarta Sans');
    expect(lastCanvas().width).toBe(1084);
    expect(vi.mocked(downloadFile)).toHaveBeenCalledWith(expect.any(Blob), 'colecao-gabriel12.png');
  });

  it('R13: a imagem cresce com as linhas do progresso', async () => {
    await downloadCollectionImage({ ...snapshot, progress: 'Copa 82%' }, palette, 'a.png');
    const oneLine = lastCanvas().height;

    await downloadCollectionImage(snapshot, palette, 'b.png');

    expect(lastCanvas().height).toBeGreaterThan(oneLine);
  });

  it('R13: sem canvas no navegador, recusa e não baixa nada', async () => {
    getContext.mockReturnValue(null);

    await expect(downloadCollectionImage(snapshot, palette, 'a.png')).rejects.toThrow();
    expect(vi.mocked(downloadFile)).not.toHaveBeenCalled();
  });

  it('R13: sem o PNG gerado, recusa e não baixa nada', async () => {
    toBlob.mockImplementation((callback) => callback(null));

    await expect(downloadCollectionImage(snapshot, palette, 'a.png')).rejects.toThrow();
    expect(vi.mocked(downloadFile)).not.toHaveBeenCalled();
  });
});

describe('paletteOf', () => {
  it('R13: lê as cores e a fonte dos tokens do tema', () => {
    const element = document.createElement('div');
    element.style.setProperty('--color-eyebrow', ' #47d6ff');
    element.style.setProperty('--font-family', 'Plus Jakarta Sans');
    document.body.append(element);

    expect(paletteOf(element)).toMatchObject({
      eyebrow: '#47d6ff',
      fontFamily: 'Plus Jakarta Sans',
    });
    element.remove();
  });
});
