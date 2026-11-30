import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { NotificationMenu } from './NotificationMenu';

function renderMenu() {
  renderWithProviders({
    routes: [
      {
        path: '*',
        element: <NotificationMenu isRead={false} onMarkAsRead={vi.fn()} onRemove={vi.fn()} />,
      },
    ],
    initialPath: '/notificacoes',
  });
}

describe('NotificationMenu', () => {
  it('abre com o foco no primeiro item, anda com as setas e o Esc devolve o foco ao ⋮', async () => {
    renderMenu();
    const trigger = await screen.findByRole('button', { name: 'Mais ações' });

    await userEvent.click(trigger);

    expect(screen.getByRole('menuitem', { name: 'Marcar como lida' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Configurar este tipo de alerta' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Excluir notificação' })).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(screen.getByRole('menuitem', { name: 'Marcar como lida' })).toHaveFocus();

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });
});
