import { downloadFile } from '@/lib/download-file';

import type { ShareSnapshot } from './album-share.snapshot';

export interface ImagePalette {
  background: string;
  eyebrow: string;
  text: string;
  muted: string;
  highlight: string;
  track: string;
  fontFamily: string;
}

const SCALE = 2;
const px = (value: number) => value * SCALE;

const WIDTH = px(720);
const PADDING = px(32);
const BAR_HEIGHT = px(8);

interface TextRow {
  text: string;
  size: number;
  weight: number;
  color: keyof ImagePalette;
}

const paletteTokens: Record<keyof ImagePalette, string> = {
  background: '--color-surface-sunken',
  eyebrow: '--color-eyebrow',
  text: '--color-text',
  muted: '--color-label',
  highlight: '--color-highlight',
  track: '--color-neutral-soft',
  fontFamily: '--font-family',
};

/** As cores e a fonte da imagem saem dos tokens do tema, lidos do elemento onde o cartão aparece. */
export function paletteOf(element: Element): ImagePalette {
  const style = getComputedStyle(element);
  const entries = Object.entries(paletteTokens).map(([key, token]) => [
    key,
    style.getPropertyValue(token).trim(),
  ]);
  return Object.fromEntries(entries) as ImagePalette;
}

type RowStyle = Omit<TextRow, 'text'>;

const rowStyles = {
  eyebrow: { size: px(11), weight: 700, color: 'eyebrow' },
  title: { size: px(20), weight: 700, color: 'text' },
  collector: { size: px(13), weight: 400, color: 'muted' },
  value: { size: px(14), weight: 700, color: 'text' },
  progress: { size: px(22), weight: 700, color: 'highlight' },
  remaining: { size: px(13), weight: 500, color: 'text' },
  totals: { size: px(14), weight: 600, color: 'text' },
  highlight: { size: px(13), weight: 500, color: 'muted' },
  updated: { size: px(12), weight: 400, color: 'muted' },
} satisfies Record<string, RowStyle>;

const row = (text: string, style: RowStyle): TextRow => ({ text, ...style });

interface Painter {
  context: CanvasRenderingContext2D;
  palette: ImagePalette;
}

const optional = (text: string | null, style: RowStyle) =>
  text === null ? [] : [row(text, style)];

function headRowsOf(snapshot: ShareSnapshot): TextRow[] {
  return [
    row(snapshot.eyebrow, rowStyles.eyebrow),
    row(snapshot.title, rowStyles.title),
    ...optional(snapshot.collector, rowStyles.collector),
    row(snapshot.value, rowStyles.value),
    row(snapshot.progress, rowStyles.progress),
    ...optional(snapshot.remaining, rowStyles.remaining),
  ];
}

function tailRowsOf(snapshot: ShareSnapshot): TextRow[] {
  return [
    row(snapshot.totals, rowStyles.totals),
    ...snapshot.highlights.map((text) => row(text, rowStyles.highlight)),
    row(snapshot.updated, rowStyles.updated),
  ];
}

const lineHeightOf = ({ size }: TextRow) => Math.round(size * 1.6);
const heightOfRows = (rows: TextRow[]) => rows.reduce((total, r) => total + lineHeightOf(r), 0);
const barBlock = (snapshot: ShareSnapshot) =>
  snapshot.fill === null ? 0 : BAR_HEIGHT + PADDING / 2;

function drawRows({ context, palette }: Painter, rows: TextRow[], top: number) {
  return rows.reduce((y, current) => {
    context.font = `${String(current.weight)} ${String(current.size)}px ${palette.fontFamily}`;
    context.fillStyle = palette[current.color];
    context.fillText(current.text, PADDING, y);
    return y + lineHeightOf(current);
  }, top);
}

function drawBar({ context, palette }: Painter, fill: number, top: number) {
  const width = WIDTH - 2 * PADDING;
  context.fillStyle = palette.track;
  context.fillRect(PADDING, top, width, BAR_HEIGHT);
  context.fillStyle = palette.highlight;
  context.fillRect(PADDING, top, width * fill, BAR_HEIGHT);
}

function canvasBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('PNG não gerado'))),
      'image/png',
    );
  });
}

function paint(painter: Painter, snapshot: ShareSnapshot) {
  const afterHead = drawRows(painter, headRowsOf(snapshot), PADDING);
  if (snapshot.fill !== null) drawBar(painter, snapshot.fill, afterHead);
  drawRows(painter, tailRowsOf(snapshot), afterHead + barBlock(snapshot));
}

/** Desenha o cartão do progresso num PNG, no navegador e sem servidor (R12, L1), e baixa o arquivo. */
export async function downloadShareImage(
  snapshot: ShareSnapshot,
  palette: ImagePalette,
  fileName: string,
): Promise<void> {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas indisponível');
  const height = heightOfRows([...headRowsOf(snapshot), ...tailRowsOf(snapshot)]);
  Object.assign(canvas, { width: WIDTH, height: height + barBlock(snapshot) + 2 * PADDING });
  context.fillStyle = palette.background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.textBaseline = 'top';
  paint({ context, palette }, snapshot);
  downloadFile(await canvasBlob(canvas), fileName);
}
