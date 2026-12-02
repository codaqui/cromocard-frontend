import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { collectionApi } from '../../collection.api';
import { useAlbumRemovedNotice } from '../../hooks/useAlbumRemovedNotice';
import { RemoveAlbumDialog } from './RemoveAlbumDialog';

vi.mock('../../collection.api', () => ({ collectionApi: { removeAlbum: vi.fn() } }));

const removeAlbum = vi.mocked(collectionApi.removeAlbum);
const onClose = vi.fn();
const album = { albumId: 'a1', title: 'Copa do Mundo 2026' };

function AlbumsPage() {
  return <p>{useAlbumRemovedNotice().message ?? 'Meus álbuns'}</p>;
}

function renderDialog(target: typeof album | null = album) {
  return renderWithProviders({
    routes: [
      { path: '/', element: <RemoveAlbumDialog album={target} onClose={onClose} /> },
      { path: paths.albums, element: <AlbumsPage /> },
    ],
    initialPath: '/',
  });
}

beforeEach(() => {
  onClose.mockReset();
  removeAlbum.mockReset().mockResolvedValue(undefined);
});

describe('RemoveAlbumDialog', () => {
  it('sem álbum para remover, não mostra o modal', () => {
    renderDialog(null);

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('CA1: mostra o título, o texto do frame com o nome do álbum e os botões', () => {
    renderDialog();

    const dialog = screen.getByRole('alertdialog', { name: 'Remover o álbum da sua coleção?' });
    expect(dialog).toHaveTextContent(
      'Copa do Mundo 2026 sai da sua lista de álbuns e as marcações das cartas são apagadas. O álbum continua no catálogo: você pode adicioná-lo de novo quando quiser.',
    );
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remover álbum' })).toBeInTheDocument();
  });

  it('CA4: "Cancelar" e o "✕" fecham sem chamar a API', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));
    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(onClose).toHaveBeenCalledTimes(2);
    expect(removeAlbum).not.toHaveBeenCalled();
  });

  it('CA2 e CA10: confirmar remove o álbum e leva a Meus álbuns com o aviso', async () => {
    const router = renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Remover álbum' }));

    expect(await screen.findByText('Álbum removido da sua coleção')).toBeInTheDocument();
    expect(removeAlbum.mock.calls[0]?.[0]).toBe('a1');
    expect(router.state.location.pathname).toBe(paths.albums);
    expect(router.state.historyAction).toBe('REPLACE');
  });

  it('enquanto remove, os botões ficam desabilitados e o modal não fecha', async () => {
    removeAlbum.mockReturnValue(new Promise(() => undefined));
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Remover álbum' }));

    expect(await screen.findByRole('button', { name: 'Aguarde…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Fechar' })).toBeDisabled();
  });

  it('CA6: com a API fora do ar, mostra a mensagem de erro e continua aberto', async () => {
    removeAlbum.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Falha ao remover o álbum.' }),
    );
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Remover álbum' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Falha ao remover o álbum.');
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });
});
