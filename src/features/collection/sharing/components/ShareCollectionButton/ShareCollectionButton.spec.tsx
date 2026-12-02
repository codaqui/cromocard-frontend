import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { ShareCollectionButton } from './ShareCollectionButton';

vi.mock('@/features/collection/collection.api', () => ({
  collectionApi: {
    getSummary: vi.fn(() => new Promise(() => undefined)),
    listMyAlbums: vi.fn(() => new Promise(() => undefined)),
  },
}));

vi.mock('../../sharing.api', () => ({
  sharingApi: { getSharing: vi.fn(() => new Promise(() => undefined)) },
}));

describe('ShareCollectionButton', () => {
  it('R2: "Compartilhar coleção" abre o modal e "Fechar" fecha', async () => {
    renderWithProviders({
      routes: [
        { path: '/', element: <ShareCollectionButton>Compartilhar coleção</ShareCollectionButton> },
      ],
      initialPath: '/',
      user: { id: 'user-1', role: 'CUSTOMER' },
    });

    await userEvent.click(screen.getByRole('button', { name: 'Compartilhar coleção' }));
    const dialog = screen.getByRole('dialog', { name: 'Compartilhar coleção' });
    expect(dialog).toHaveTextContent('Carregando…');

    await userEvent.click(screen.getAllByRole('button', { name: 'Fechar' }).at(-1)!);
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
