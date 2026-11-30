import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useScrollToListingsOnHash } from './useScrollToListingsOnHash';

function renderAt(path: string) {
  const wrapper = ({ children }: { children: ReactNode }) => (
    <MemoryRouter initialEntries={[path]}>{children}</MemoryRouter>
  );
  renderHook(() => useScrollToListingsOnHash(), { wrapper });
}

function listingsSection() {
  const scroll = vi.fn();
  const section = document.createElement('section');
  section.id = 'anuncios';
  section.scrollIntoView = scroll;
  document.body.append(section);
  return scroll;
}

describe('useScrollToListingsOnHash', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('CA6 (CCD056): "Comprar" nos favoritos abre o perfil já nos anúncios', () => {
    const scroll = listingsSection();

    renderAt('/cartas/c1#anuncios');

    expect(scroll).toHaveBeenCalledWith({ behavior: 'smooth' });
  });

  it('sem o #anuncios na URL, a página fica no topo', () => {
    const scroll = listingsSection();

    renderAt('/cartas/c1');

    expect(scroll).not.toHaveBeenCalled();
  });
});
