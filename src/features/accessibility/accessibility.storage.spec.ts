import { afterEach, describe, expect, it, vi } from 'vitest';

import {
  ACCESSIBILITY_STORAGE_KEY,
  readPreferences,
  writePreferences,
} from './accessibility.storage';
import { DEFAULT_PREFERENCES } from './accessibility.types';

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('accessibility.storage', () => {
  it('CA6: o que foi gravado volta na próxima visita', () => {
    const saved = {
      fontScale: 'large',
      colorFilter: 'tritanopia',
      highContrast: true,
      reducedMotion: false,
    } as const;

    writePreferences(saved);

    expect(readPreferences()).toEqual(saved);
  });

  it('sem nada gravado, vale o padrão', () => {
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('troca cada valor desconhecido pelo padrão e mantém os válidos', () => {
    localStorage.setItem(
      ACCESSIBILITY_STORAGE_KEY,
      JSON.stringify({ fontScale: 'gigante', colorFilter: 'protanopia', highContrast: 'sim' }),
    );

    expect(readPreferences()).toEqual({ ...DEFAULT_PREFERENCES, colorFilter: 'protanopia' });
  });

  it('JSON inválido ou que não é objeto volta ao padrão', () => {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, '{quebrado');
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES);

    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, '42');
    expect(readPreferences()).toEqual(DEFAULT_PREFERENCES);
  });

  it('armazenamento indisponível não quebra a leitura nem a gravação', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('cheio');
    });

    expect(() => writePreferences(DEFAULT_PREFERENCES)).not.toThrow();
  });
});
