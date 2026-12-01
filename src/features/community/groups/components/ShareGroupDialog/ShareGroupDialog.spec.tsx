import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { groupShareUrlFor } from '@/routes/paths';

import { ShareGroupDialog } from './ShareGroupDialog';

const group = { id: 'g1', name: 'Mestres Pokémon' };

function renderDialog() {
  const user = userEvent.setup();
  const onClose = vi.fn();
  render(<ShareGroupDialog group={group} onClose={onClose} />);
  return { user, onClose };
}

describe('ShareGroupDialog', () => {
  it('CA8: "Copiar link" grava o link fixo do grupo na área de transferência', async () => {
    const { user } = renderDialog();
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue();

    expect(screen.getByRole('dialog', { name: 'Compartilhar grupo' })).toBeInTheDocument();
    expect(screen.getByLabelText('Link do grupo')).toHaveValue(
      `${window.location.origin}/comunidades/g1`,
    );
    await user.click(screen.getByRole('button', { name: 'Copiar link' }));

    expect(writeText).toHaveBeenCalledWith(groupShareUrlFor('g1'));
    expect(
      await screen.findByText('Link copiado para a área de transferência.'),
    ).toBeInTheDocument();
  });

  it('avisa quando o navegador não deixa copiar', async () => {
    const { user } = renderDialog();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'));

    await user.click(screen.getByRole('button', { name: 'Copiar link' }));

    expect(await screen.findByText(/Não foi possível copiar/)).toBeInTheDocument();
  });

  it('L14: não oferece QR code nem atalhos', () => {
    renderDialog();
    expect(screen.queryByText(/QR Code|WhatsApp|E-mail/)).not.toBeInTheDocument();
  });

  it('fecha pelo botão do modal', async () => {
    const { user, onClose } = renderDialog();
    await user.click(screen.getByRole('button', { name: /fechar/i }));
    expect(onClose).toHaveBeenCalled();
  });

  it('não abre sem grupo', () => {
    render(<ShareGroupDialog group={null} onClose={vi.fn()} />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
