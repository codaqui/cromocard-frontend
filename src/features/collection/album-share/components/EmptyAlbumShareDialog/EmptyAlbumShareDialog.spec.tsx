import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { EmptyAlbumShareDialog } from './EmptyAlbumShareDialog';

function renderDialog() {
  const onCancel = vi.fn();
  const onConfirm = vi.fn();
  render(
    <EmptyAlbumShareDialog
      open
      albumTitle="Copa do Mundo 2026"
      onCancel={onCancel}
      onConfirm={onConfirm}
    />,
  );
  return { onCancel, onConfirm, user: userEvent.setup() };
}

describe('EmptyAlbumShareDialog', () => {
  it('CA4: pergunta se compartilha o álbum vazio, com o título do álbum', () => {
    renderDialog();

    const alert = screen.getByRole('alertdialog', { name: 'Compartilhar um álbum vazio?' });
    expect(alert).toHaveTextContent(
      'O álbum "Copa do Mundo 2026" ainda está em 0%: nenhuma carta foi marcada como possuo. Quer compartilhar mesmo assim?',
    );
  });

  it('CA4: "Cancelar" e "✕" fecham sem compartilhar', async () => {
    const { onCancel, onConfirm, user } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));
    await user.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(onCancel).toHaveBeenCalledTimes(2);
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it('CA5: "Compartilhar mesmo assim" segue para o modal', async () => {
    const { onConfirm, user } = renderDialog();

    await user.click(screen.getByRole('button', { name: 'Compartilhar mesmo assim' }));

    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
