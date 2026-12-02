import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { albumRemovedState, useAlbumRemovedNotice } from './useAlbumRemovedNotice';

function Notice() {
  const { message, dismiss } = useAlbumRemovedNotice();
  return (
    <>
      <p>{message ?? 'sem aviso'}</p>
      <button type="button" onClick={dismiss}>
        Fechar aviso
      </button>
    </>
  );
}

function renderNotice(initialState?: unknown) {
  return renderWithProviders({
    routes: [{ path: '/albuns', element: <Notice /> }],
    initialPath: '/albuns?aba=todos',
    initialState,
  });
}

describe('useAlbumRemovedNotice (CCD011)', () => {
  it('R10: depois de remover, o estado da navegação traz o aviso', () => {
    renderNotice(albumRemovedState);

    expect(screen.getByText('Álbum removido da sua coleção')).toBeInTheDocument();
  });

  it('sem o estado, ou com outro estado, não há aviso', () => {
    renderNotice({ notice: 'outro' });

    expect(screen.getByText('sem aviso')).toBeInTheDocument();
  });

  it('fechar o aviso limpa o estado sem sair da página', async () => {
    const router = renderNotice(albumRemovedState);

    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.getByText('sem aviso')).toBeInTheDocument();
    expect(router.state.location).toMatchObject({
      pathname: '/albuns',
      search: '?aba=todos',
      state: null,
    });
    expect(router.state.historyAction).toBe('REPLACE');
  });
});
