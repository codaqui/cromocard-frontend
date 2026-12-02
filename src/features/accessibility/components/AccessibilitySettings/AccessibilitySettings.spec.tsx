import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ACCESSIBILITY_STORAGE_KEY } from '../../accessibility.storage';
import { AccessibilityProvider } from '../../contexts/AccessibilityProvider';
import { useApplyAccessibility } from '../../hooks/useApplyAccessibility';
import { AccessibilitySettings } from './AccessibilitySettings';

function ProfileWithSettings() {
  useApplyAccessibility();
  return <AccessibilitySettings />;
}

function renderSettings() {
  render(<ProfileWithSettings />, { wrapper: AccessibilityProvider });
}

function storedPreferences() {
  return JSON.parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY) ?? '{}') as unknown;
}

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe('AccessibilitySettings', () => {
  it('CA1: sem escolhas, mostra 100%, "Nenhum (Visão Padrão)", alto contraste e animações desligados', () => {
    renderSettings();

    expect(screen.getByRole('heading', { name: 'Acessibilidade' })).toBeInTheDocument();
    expect(
      screen.getByText('Ajuste o tamanho do texto, o contraste e as animações.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'Padrão (100%)' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('combobox', { name: 'Filtro para Daltonismo' })).toHaveValue('none');
    expect(screen.getByRole('switch', { name: 'Modo de Alto Contraste' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(screen.getByRole('switch', { name: 'Redução de Animações' })).toHaveAttribute(
      'aria-checked',
      'false',
    );
  });

  it('CA2: ligar o alto contraste vale na hora e não muda as outras opções', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('switch', { name: 'Modo de Alto Contraste' }));

    expect(document.documentElement).toHaveAttribute('data-contrast', 'high');
    expect(screen.getByRole('radio', { name: 'Padrão (100%)' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getByRole('combobox', { name: 'Filtro para Daltonismo' })).toHaveValue('none');
    expect(storedPreferences()).toMatchObject({ highContrast: true });
  });

  it('CA3: escolher "Deuteranopia" ajusta as cores na hora', async () => {
    renderSettings();

    await userEvent.selectOptions(
      screen.getByRole('combobox', { name: 'Filtro para Daltonismo' }),
      'Deuteranopia',
    );

    expect(document.documentElement).toHaveAttribute('data-color-filter', 'deuteranopia');
  });

  it('CA8: "Grande (115%)" aumenta o texto e troca o rótulo à direita', async () => {
    renderSettings();

    await userEvent.click(screen.getByRole('radio', { name: 'Grande (115%)' }));

    expect(document.documentElement).toHaveAttribute('data-font-scale', 'large');
    expect(screen.getByRole('radio', { name: 'Grande (115%)' })).toHaveAttribute(
      'aria-checked',
      'true',
    );
    expect(screen.getAllByText('Grande (115%)')).toHaveLength(2);
  });

  it('CA9: com o sistema pedindo menos movimento, começa ligado; desligar grava a escolha', async () => {
    vi.stubGlobal(
      'matchMedia',
      vi.fn(() => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })),
    );
    renderSettings();
    const reducedMotion = screen.getByRole('switch', { name: 'Redução de Animações' });
    expect(reducedMotion).toHaveAttribute('aria-checked', 'true');

    await userEvent.click(reducedMotion);

    expect(reducedMotion).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement).not.toHaveAttribute('data-reduced-motion');
    expect(storedPreferences()).toMatchObject({ reducedMotion: false });
  });
});
