import { screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { albumShareApi } from '../../album-share.api';
import { COPA_SHARED } from '../../album-share.fixtures';
import { SharedAlbumPage } from './SharedAlbumPage';

vi.mock('../../album-share.api', () => ({
  albumShareApi: { get: vi.fn(), setShowMissing: vi.fn(), shared: vi.fn() },
}));

const api = vi.mocked(albumShareApi);

function renderPage(path = '/u/elisa.raras/albuns/copa') {
  renderWithProviders({
    routes: [{ path: paths.sharedAlbum, element: <SharedAlbumPage /> }],
    initialPath: path,
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe('SharedAlbumPage', () => {
  it('CA6: sem login, mostra o progresso do álbum e a lista das faltantes', async () => {
    api.shared.mockResolvedValue(COPA_SHARED);

    renderPage();

    expect(await screen.findByRole('article', { name: 'Copa do Mundo 2026' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { level: 1, name: 'PROGRESSO DO ÁLBUM' }),
    ).toBeInTheDocument();
    const missing = within(screen.getByRole('region', { name: 'CARTAS FALTANTES' }));
    expect(missing.getByText('2 cartas para completar')).toBeInTheDocument();
    expect(missing.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      'Nº 09Kylian Mbappé',
      'Nº 11Harry Kane',
    ]);
    expect(missing.getByRole('img', { name: 'Harry Kane' })).toHaveAttribute(
      'src',
      'https://cdn/kane.png',
    );
    expect(api.shared).toHaveBeenCalledWith('elisa.raras', 'copa');
  });

  it('CA14: com a opção desligada, mostra só o progresso', async () => {
    api.shared.mockResolvedValue({ ...COPA_SHARED, missingCards: null });

    renderPage();

    await screen.findByRole('article', { name: 'Copa do Mundo 2026' });
    expect(screen.queryByText('CARTAS FALTANTES')).not.toBeInTheDocument();
  });

  it('R9: com o álbum completo, diz que não falta nenhuma carta', async () => {
    api.shared.mockResolvedValue({ ...COPA_SHARED, missingCards: [] });

    renderPage();

    expect(
      await screen.findByText('Nenhuma carta faltando: o álbum está completo.'),
    ).toBeInTheDocument();
  });

  it('CA13: com a coleção privada, a página responde que o álbum não foi encontrado', async () => {
    api.shared.mockRejectedValue(
      new ApiError({
        status: 404,
        code: 'SHARED_ALBUM_NOT_FOUND',
        message: 'Álbum não encontrado',
      }),
    );

    renderPage();

    expect(await screen.findByText('Álbum não encontrado')).toBeInTheDocument();
    expect(
      screen.getByText('O link não existe ou a coleção não está pública.'),
    ).toBeInTheDocument();
  });

  it('ADR-041: mostra o carregando e, se a API falhar, o erro', async () => {
    api.shared.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Falhou' }),
    );

    renderPage();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o progresso do álbum.',
    );
  });
});
