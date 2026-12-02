import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { albumShareApi } from '../../album-share.api';
import { COPA_SHARE } from '../../album-share.fixtures';
import { type ShareableAlbum, ShareProgressButton } from './ShareProgressButton';

vi.mock('../../album-share.api', () => ({
  albumShareApi: { get: vi.fn(), setShowMissing: vi.fn(), shared: vi.fn() },
}));

const api = vi.mocked(albumShareApi);
const MODAL = 'COMPARTILHAR PROGRESSO DO ÁLBUM';
const ALERT = 'Compartilhar um álbum vazio?';

const albumWith = (totalCards: number, owned: number): ShareableAlbum => ({
  albumId: 'copa',
  title: 'Copa do Mundo 2026',
  totalCards,
  counts: { owned },
});

function renderButton(album: ShareableAlbum) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
  render(<ShareProgressButton album={album} label="Compartilhar progresso" />, { wrapper });
  return userEvent.setup();
}

beforeEach(() => {
  vi.clearAllMocks();
  api.get.mockResolvedValue(COPA_SHARE);
});

describe('ShareProgressButton', () => {
  it('CA1: com progresso, abre direto o modal de compartilhar', async () => {
    const user = renderButton(albumWith(54, 44));

    await user.click(screen.getByRole('button', { name: 'Compartilhar progresso' }));

    expect(await screen.findByRole('dialog', { name: MODAL })).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('CA4: com o álbum em 0%, pergunta antes; "Cancelar" fecha sem compartilhar', async () => {
    const user = renderButton(albumWith(54, 0));

    await user.click(screen.getByRole('button', { name: 'Compartilhar progresso' }));
    expect(screen.getByRole('alertdialog', { name: ALERT })).toHaveTextContent(
      'O álbum "Copa do Mundo 2026" ainda está em 0%',
    );
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(screen.queryByRole('dialog', { name: MODAL })).not.toBeInTheDocument();
    expect(api.get).not.toHaveBeenCalled();
  });

  it('CA5: "Compartilhar mesmo assim" abre o modal com 0%', async () => {
    const counts = {
      ...COPA_SHARE.counts,
      owned: 0,
      missing: 54,
      duplicateCards: 0,
      extraCopies: 0,
    };
    api.get.mockResolvedValue({ ...COPA_SHARE, counts, highlights: [] });
    const user = renderButton(albumWith(54, 0));

    await user.click(screen.getByRole('button', { name: 'Compartilhar progresso' }));
    await user.click(screen.getByRole('button', { name: 'Compartilhar mesmo assim' }));

    expect(await screen.findByText('0% Concluído')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('R7: 1 de 200 arredonda para 0%, mas não é álbum vazio: abre direto o modal', async () => {
    const user = renderButton(albumWith(200, 1));

    await user.click(screen.getByRole('button', { name: 'Compartilhar progresso' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('dialog', { name: MODAL })).toBeInTheDocument();
  });

  it('L13: sem total de cartas, o alerta do 0% não abre', async () => {
    const user = renderButton(albumWith(0, 0));

    await user.click(screen.getByRole('button', { name: 'Compartilhar progresso' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('dialog', { name: MODAL })).toBeInTheDocument();
  });

  it('CA8: "Fechar" fecha o modal e o botão continua na página', async () => {
    const user = renderButton(albumWith(54, 44));

    await user.click(screen.getByRole('button', { name: 'Compartilhar progresso' }));
    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });
    await user.click(screen.getAllByRole('button', { name: 'Fechar' })[1]!);

    expect(screen.queryByRole('dialog', { name: MODAL })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Compartilhar progresso' })).toBeInTheDocument();
  });
});
