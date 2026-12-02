import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { albumDetailApi } from '../../album-detail.api';
import type { AlbumReset } from '../../album-detail.types';
import { ResetProgressDialog } from './ResetProgressDialog';

vi.mock('../../album-detail.api', () => ({ albumDetailApi: { reset: vi.fn() } }));

const mocked = vi.mocked(albumDetailApi);
const COPA = { albumId: 'copa', title: 'Copa do Mundo 2026' };
const RESET: AlbumReset = {
  albumId: 'copa',
  resetCards: 50,
  counts: { all: 54, owned: 0, missing: 54, duplicateCards: 0, extraCopies: 0 },
};

function renderDialog() {
  const onClose = vi.fn();
  const onReset = vi.fn();
  renderWithProviders({
    routes: [
      {
        path: '/albuns/:id',
        element: <ResetProgressDialog album={COPA} onClose={onClose} onReset={onReset} />,
      },
    ],
    initialPath: '/albuns/copa',
  });
  const dialog = screen.getByRole('alertdialog', { name: 'Resetar o progresso do álbum?' });
  return { dialog, onClose, onReset };
}

describe('ResetProgressDialog', () => {
  beforeEach(() => vi.clearAllMocks());

  it('R3: mostra o título, o texto com o nome do álbum e as duas ações do frame', () => {
    const { dialog } = renderDialog();

    expect(dialog).toHaveTextContent(
      'Todas as marcações do álbum Copa do Mundo 2026 (possuo, faltante, repetida e quantidades) serão apagadas e o progresso volta a 0%. Isso não pode ser desfeito.',
    );
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeEnabled();
    expect(within(dialog).getByRole('button', { name: 'Resetar progresso' })).toBeEnabled();
  });

  it.each(['Cancelar', 'Fechar'])(
    'CA3: "%s" fecha a confirmação sem chamar a API',
    async (name) => {
      const { dialog, onClose, onReset } = renderDialog();

      await userEvent.click(within(dialog).getByRole('button', { name }));

      expect(onClose).toHaveBeenCalledOnce();
      expect(onReset).not.toHaveBeenCalled();
      expect(mocked.reset).not.toHaveBeenCalled();
    },
  );

  it('CA1: confirmar reseta o álbum e avisa quem abriu, que fecha a confirmação', async () => {
    let respond: (reset: AlbumReset) => void = () => undefined;
    mocked.reset.mockReturnValue(new Promise((resolve) => (respond = resolve)));
    const { dialog, onClose, onReset } = renderDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Resetar progresso' }));

    expect(within(dialog).getByRole('button', { name: 'Resetando…' })).toBeDisabled();
    expect(within(dialog).getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    respond(RESET);
    await waitFor(() => expect(onReset).toHaveBeenCalledOnce());
    expect(onClose).not.toHaveBeenCalled();
    expect(mocked.reset).toHaveBeenCalledWith('copa');
  });

  it('CA8: a recusa da API aparece na confirmação, que continua aberta', async () => {
    mocked.reset.mockRejectedValue(
      new ApiError({
        status: 422,
        code: 'ALBUM_HAS_NO_MARKINGS',
        message: 'O álbum não tem nenhuma carta marcada para resetar',
      }),
    );
    const { dialog, onClose } = renderDialog();

    await userEvent.click(within(dialog).getByRole('button', { name: 'Resetar progresso' }));

    expect(await within(dialog).findByRole('alert')).toHaveTextContent(
      'O álbum não tem nenhuma carta marcada para resetar',
    );
    expect(onClose).not.toHaveBeenCalled();
  });
});
