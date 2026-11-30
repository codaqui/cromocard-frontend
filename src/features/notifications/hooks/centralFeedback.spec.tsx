import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useCentralFeedback } from './centralFeedback';

describe('useCentralFeedback', () => {
  it('fora do CentralFeedbackProvider avisa que falta o provedor', () => {
    expect(() => renderHook(() => useCentralFeedback())).toThrow(
      'useCentralFeedback precisa do CentralFeedbackProvider.',
    );
  });
});
