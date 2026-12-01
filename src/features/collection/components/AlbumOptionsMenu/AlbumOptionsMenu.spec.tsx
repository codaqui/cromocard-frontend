import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { AlbumOptionsMenu } from './AlbumOptionsMenu';

function renderMenu() {
  renderWithProviders({
    routes: [{ path: '/', element: <AlbumOptionsMenu albumId="a1" title="Copa do Mundo" /> }],
    initialPath: '/',
  });
  return screen.getByRole('button', { name: 'Opções do álbum Copa do Mundo' });
}

describe('AlbumOptionsMenu', () => {
  it('CA12: abre "Resetar progresso" e "Remover da minha coleção", que levam às páginas em construção', async () => {
    await userEvent.click(renderMenu());

    expect(screen.getByRole('menuitem', { name: 'Resetar progresso' })).toHaveAttribute(
      'href',
      '/albuns/a1/resetar',
    );
    expect(screen.getByRole('menuitem', { name: 'Remover da minha coleção' })).toHaveAttribute(
      'href',
      '/albuns/a1/remover',
    );
  });

  it('fecha com Esc e devolve o foco ao botão', async () => {
    const trigger = renderMenu();
    await userEvent.click(trigger);

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute('aria-expanded', 'false');
  });

  it('as setas andam entre os itens', async () => {
    await userEvent.click(renderMenu());

    await userEvent.keyboard('{ArrowDown}');

    expect(screen.getByRole('menuitem', { name: 'Remover da minha coleção' })).toHaveFocus();
  });
});
