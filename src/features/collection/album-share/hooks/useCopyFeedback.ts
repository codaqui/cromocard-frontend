import { useEffect, useState } from 'react';

export const COPIED_FEEDBACK_MS = 2000;

type CopyState = 'idle' | 'copied' | 'failed';

/** "Copiar Link" troca para "Link copiado" por 2 segundos (R6, L9); sem área de transferência, avisa a falha. */
export function useCopyFeedback() {
  const [state, setState] = useState<CopyState>('idle');

  useEffect(() => {
    if (state !== 'copied') return undefined;
    const timer = setTimeout(() => setState('idle'), COPIED_FEEDBACK_MS);
    return () => clearTimeout(timer);
  }, [state]);

  const copy = (text: string) =>
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(text))
      .then(
        () => setState('copied'),
        () => setState('failed'),
      );

  return { copied: state === 'copied', failed: state === 'failed', copy };
}
