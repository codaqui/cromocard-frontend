import { useEffect, useState } from 'react';

import { type QrMatrix, qrMatrixOf } from '../album-share.qr';

interface QrState {
  url: string;
  matrix: QrMatrix;
}

/** Gera o QR do link; sem link (coleção privada ou sem nome de usuário), não há QR (R13, R16). */
export function useQrMatrix(url: string | null): QrMatrix | null {
  const [state, setState] = useState<QrState | null>(null);

  useEffect(() => {
    if (!url) return undefined;
    let current = true;
    void qrMatrixOf(url).then((matrix) => {
      if (current) setState({ url, matrix });
    });
    return () => {
      current = false;
    };
  }, [url]);

  return state && state.url === url ? state.matrix : null;
}
