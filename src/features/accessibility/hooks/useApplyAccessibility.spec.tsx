import { render, screen } from '@testing-library/react';
import { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { AccessibilityProvider } from '../contexts/AccessibilityProvider';
import { ACCESSIBILITY_STORAGE_KEY } from '../accessibility.storage';
import type { AccessibilityPreferences } from '../accessibility.types';
import { useAccessibility } from './useAccessibility';
import { useApplyAccessibility } from './useApplyAccessibility';

type Changes = Partial<AccessibilityPreferences>;

function useChanges(changes?: Changes) {
  const { update } = useAccessibility();
  useEffect(() => {
    if (changes) update(changes);
  }, [changes, update]);
}

function SiteLayout({ changes }: { changes?: Changes }) {
  useApplyAccessibility();
  useChanges(changes);
  return <p>site</p>;
}

function BackOfficeLayout() {
  useChanges();
  return <p>backoffice</p>;
}

function attributesOfRoot() {
  const root = document.documentElement;
  return {
    fontScale: root.getAttribute('data-font-scale'),
    colorFilter: root.getAttribute('data-color-filter'),
    contrast: root.getAttribute('data-contrast'),
    reducedMotion: root.getAttribute('data-reduced-motion'),
  };
}

function mockSystemReducedMotion(matches: boolean) {
  vi.stubGlobal(
    'matchMedia',
    vi.fn(() => ({ matches, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
  );
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('useApplyAccessibility', () => {
  it('CA2 e CA3: alto contraste e filtro entram no <html> na hora, um sem mexer no outro', () => {
    const { rerender } = render(<SiteLayout />, { wrapper: AccessibilityProvider });

    rerender(<SiteLayout changes={{ highContrast: true }} />);
    expect(attributesOfRoot()).toEqual({
      fontScale: null,
      colorFilter: null,
      contrast: 'high',
      reducedMotion: null,
    });

    rerender(<SiteLayout changes={{ colorFilter: 'deuteranopia' }} />);
    expect(attributesOfRoot()).toMatchObject({ contrast: 'high', colorFilter: 'deuteranopia' });
  });

  it('CA5: voltar tudo ao padrão tira os atributos', () => {
    const all = {
      fontScale: 'large',
      colorFilter: 'protanopia',
      highContrast: true,
      reducedMotion: true,
    } as const;
    const none = {
      fontScale: 'default',
      colorFilter: 'none',
      highContrast: false,
      reducedMotion: false,
    } as const;
    const { rerender } = render(<SiteLayout changes={all} />, { wrapper: AccessibilityProvider });
    expect(attributesOfRoot().fontScale).toBe('large');

    rerender(<SiteLayout changes={none} />);

    expect(attributesOfRoot()).toEqual({
      fontScale: null,
      colorFilter: null,
      contrast: null,
      reducedMotion: null,
    });
  });

  it('CA6: as escolhas gravadas valem ao abrir o site de novo', () => {
    localStorage.setItem(
      ACCESSIBILITY_STORAGE_KEY,
      JSON.stringify({ highContrast: true, fontScale: 'extraLarge' }),
    );

    render(<SiteLayout />, { wrapper: AccessibilityProvider });

    expect(attributesOfRoot()).toMatchObject({ contrast: 'high', fontScale: 'extraLarge' });
  });

  it('CA10: o BackOffice não aplica as preferências e sair do site as tira do <html>', () => {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify({ highContrast: true }));
    const { unmount } = render(<SiteLayout />, { wrapper: AccessibilityProvider });
    expect(attributesOfRoot().contrast).toBe('high');

    unmount();
    render(<BackOfficeLayout />, { wrapper: AccessibilityProvider });

    expect(screen.getByText('backoffice')).toBeInTheDocument();
    expect(attributesOfRoot().contrast).toBeNull();
  });

  it('CA9: sem escolha salva segue o sistema; a escolha do cliente vale depois', () => {
    mockSystemReducedMotion(true);
    const { rerender } = render(<SiteLayout />, { wrapper: AccessibilityProvider });
    expect(attributesOfRoot().reducedMotion).toBe('true');

    rerender(<SiteLayout changes={{ reducedMotion: false }} />);

    expect(attributesOfRoot().reducedMotion).toBeNull();
    expect(JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? '{}')).toMatchObject({
      reducedMotion: false,
    });
  });

  it('useAccessibility fora do provider avisa o erro', () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    expect(() => render(<SiteLayout />)).toThrow('AccessibilityProvider');
  });
});
