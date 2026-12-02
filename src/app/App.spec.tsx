import { render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useApplyAccessibility } from '@/features/accessibility';

import { App } from './App';

vi.mock('./router', () => ({ router: {} }));
vi.mock('@/contexts/AuthProvider', () => ({
  AuthProvider: ({ children }: { children: ReactNode }) => children,
}));
vi.mock('react-router/dom', () => ({
  RouterProvider: function RoutesProbe() {
    useApplyAccessibility();
    return null;
  },
}));

describe('App', () => {
  afterEach(() => localStorage.clear());

  it('CCD038 R8: as rotas ficam dentro das preferências de acessibilidade gravadas no navegador', () => {
    localStorage.setItem('cromocard.a11y', JSON.stringify({ fontScale: 'large' }));

    render(<App />);

    expect(document.documentElement).toHaveAttribute('data-font-scale', 'large');
  });
});
