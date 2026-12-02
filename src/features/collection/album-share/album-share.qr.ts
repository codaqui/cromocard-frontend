export interface QrModules {
  size: number;
  get(row: number, column: number): number;
}

export interface QrMatrix {
  size: number;
  /** Um caminho SVG com um quadrado de 1 × 1 por módulo escuro do código. */
  path: string;
}

const indexes = (size: number) => Array.from({ length: size }, (_, index) => index);

export function qrPathOf(modules: QrModules): string {
  return indexes(modules.size)
    .flatMap((row) =>
      indexes(modules.size)
        .filter((column) => modules.get(row, column) === 1)
        .map((column) => `M${String(column)} ${String(row)}h1v1h-1z`),
    )
    .join('');
}

/** O QR do link, gerado no navegador pela `qrcode` (ADR-094), carregada só quando o modal abre. */
export async function qrMatrixOf(url: string): Promise<QrMatrix> {
  const { create } = await import('qrcode');
  const { modules } = create(url, { errorCorrectionLevel: 'M' });
  return { size: modules.size, path: qrPathOf(modules) };
}
