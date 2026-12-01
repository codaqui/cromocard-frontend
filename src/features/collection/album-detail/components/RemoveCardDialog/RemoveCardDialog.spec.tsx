import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { AlbumCard } from '../../album-detail.types';
import { RemoveCardDialog } from './RemoveCardDialog';

const VINICIUS = {
  cardId: 'vinicius',
  name: 'Vinicius Jr',
  status: 'DUPLICATE',
  quantity: 3,
} as AlbumCard;

function renderDialog(card: AlbumCard | null) {
  const onConfirm = vi.fn();
  const onCancel = vi.fn();
  renderWithProviders({
    routes: [
      {
        path: '/',
        element: <RemoveCardDialog card={card} onConfirm={onConfirm} onCancel={onCancel} />,
      },
    ],
    initialPath: '/',
  });
  return { onConfirm, onCancel };
}

describe('RemoveCardDialog', () => {
  it('R9 e L8: pergunta "Remover <carta> da sua coleção?" e explica que a carta fica faltante', () => {
    renderDialog(VINICIUS);

    const dialog = screen.getByRole('alertdialog', { name: 'Remover Vinicius Jr da sua coleção?' });
    expect(dialog).toHaveTextContent(
      'Vinicius Jr fica como faltante neste álbum e a quantidade volta a 0. Você pode marcá-la de novo quando quiser.',
    );
  });

  it('CA8: "Cancelar" não remove nada', async () => {
    const { onConfirm, onCancel } = renderDialog(VINICIUS);

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('CA8: "Remover carta" confirma a remoção', async () => {
    const { onConfirm } = renderDialog(VINICIUS);
    const dialog = screen.getByRole('alertdialog');

    await userEvent.click(within(dialog).getByRole('button', { name: 'Remover carta' }));

    expect(onConfirm).toHaveBeenCalledOnce();
  });

  it('R9: sem carta escolhida, o modal fica fechado', () => {
    renderDialog(null);

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
