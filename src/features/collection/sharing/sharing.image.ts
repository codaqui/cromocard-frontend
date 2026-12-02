import { downloadFile } from '@/lib/download-file';

export interface CollectionSnapshot {
  initials: string;
  eyebrow: string;
  totals: string;
  progress: string;
}

export interface ImagePalette {
  background: string;
  avatar: string;
  avatarText: string;
  eyebrow: string;
  text: string;
  muted: string;
  fontFamily: string;
}

type MeasureText = (text: string) => number;

const SCALE = 2;
const px = (value: number) => value * SCALE;

const box = { width: px(542), padding: px(18), avatar: px(64), gap: px(16), rowGap: px(6) };
const fonts = { initials: px(22), eyebrow: px(11), totals: px(16), progress: px(12) };
const PROGRESS_LINE = px(15);
const TEXT_LEFT = box.padding + box.avatar + box.gap;
const TEXT_WIDTH = box.width - TEXT_LEFT - box.padding;

const paletteTokens: Record<keyof ImagePalette, string> = {
  background: '--color-surface-sunken',
  avatar: '--color-info-soft',
  avatarText: '--color-info',
  eyebrow: '--color-eyebrow',
  text: '--color-text',
  muted: '--color-label',
  fontFamily: '--font-family',
};

/** As cores e a fonte da imagem saem dos tokens do tema, lidos do elemento onde o resumo aparece. */
export function paletteOf(element: Element): ImagePalette {
  const style = getComputedStyle(element);
  const entries = Object.entries(paletteTokens).map(([key, token]) => [
    key,
    style.getPropertyValue(token).trim(),
  ]);
  return Object.fromEntries(entries) as ImagePalette;
}

/** Quebra o texto em linhas que cabem na largura, palavra a palavra. */
export function wrapLines(text: string, maxWidth: number, measure: MeasureText): string[] {
  return text.split(' ').reduce<string[]>((lines, word) => {
    const current = lines.at(-1);
    const candidate = current === undefined ? word : `${current} ${word}`;
    if (current === undefined || measure(candidate) <= maxWidth) {
      return [...lines.slice(0, -1), candidate];
    }
    return [...lines, word];
  }, []);
}

const fontOf = (size: number, weight: number, family: string) => `${weight} ${size}px ${family}`;

function progressLinesOf(
  context: CanvasRenderingContext2D,
  snapshot: CollectionSnapshot,
  palette: ImagePalette,
) {
  context.font = fontOf(fonts.progress, 400, palette.fontFamily);
  return wrapLines(snapshot.progress, TEXT_WIDTH, (text) => context.measureText(text).width);
}

function heightOf(lines: string[]): number {
  const text = fonts.eyebrow + fonts.totals + 2 * box.rowGap + lines.length * PROGRESS_LINE;
  return Math.max(box.avatar, text) + 2 * box.padding;
}

function drawAvatar(context: CanvasRenderingContext2D, initials: string, palette: ImagePalette) {
  const radius = box.avatar / 2;
  const center = { x: box.padding + radius, y: context.canvas.height / 2 };
  context.fillStyle = palette.avatar;
  context.beginPath();
  context.arc(center.x, center.y, radius, 0, 2 * Math.PI);
  context.fill();
  context.fillStyle = palette.avatarText;
  context.font = fontOf(fonts.initials, 600, palette.fontFamily);
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillText(initials, center.x, center.y);
}

interface TextRow {
  text: string;
  size: number;
  weight: number;
  color: string;
}

function rowsOf(snapshot: CollectionSnapshot, lines: string[], palette: ImagePalette): TextRow[] {
  return [
    {
      text: snapshot.eyebrow.toUpperCase(),
      size: fonts.eyebrow,
      weight: 700,
      color: palette.eyebrow,
    },
    { text: snapshot.totals, size: fonts.totals, weight: 700, color: palette.text },
    ...lines.map((text) => ({ text, size: fonts.progress, weight: 400, color: palette.muted })),
  ];
}

function drawRows(context: CanvasRenderingContext2D, rows: TextRow[], palette: ImagePalette) {
  context.textAlign = 'left';
  context.textBaseline = 'top';
  rows.reduce((top, { text, size, weight, color }, index) => {
    context.font = fontOf(size, weight, palette.fontFamily);
    context.fillStyle = color;
    context.fillText(text, TEXT_LEFT, top);
    return top + (index < 2 ? size + box.rowGap : PROGRESS_LINE);
  }, box.padding);
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG não gerado'))),
      'image/png',
    );
  });
}

/** Desenha o resumo do modal num PNG (R13, L7) e baixa o arquivo. */
export async function downloadCollectionImage(
  snapshot: CollectionSnapshot,
  palette: ImagePalette,
  fileName: string,
): Promise<void> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas indisponível');
  const lines = progressLinesOf(context, snapshot, palette);
  Object.assign(canvas, { width: box.width, height: heightOf(lines) });
  context.fillStyle = palette.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  drawAvatar(context, snapshot.initials, palette);
  drawRows(context, rowsOf(snapshot, lines, palette), palette);
  downloadFile(await canvasBlob(canvas), fileName);
}
