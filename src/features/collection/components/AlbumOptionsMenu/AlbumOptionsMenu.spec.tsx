import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { collectionApi } from '../../collection.api';
import { AlbumOptionsMenu } from './AlbumOptionsMenu';

vi.mock('../../collection.api', () => ({ collectionApi: { removeAlbum: vi.fn() } }));

const removeAlbum = vi.mocked(collectionApi.removeAlbum);

function renderMenu() {
  renderWithProviders({
    routes: [{ path: '/', element: <AlbumOptionsMenu albumId="a1" title="Copa do Mundo" /> }],
    initialPath: '/',
  });
  return screen.getByRole('button', { name: 'Opções do álbum Copa do Mundo' });
}

async function openRemoval() {
  const trigger = renderMenu();
  await userEvent.click(trigger);
  await userEvent.click(screen.getByRole('menuitem', { name: 'Remover da minha coleção' }));
  return trigger;
}

beforeEach(() => {
  removeAlbum.mockReset().mockResolvedValue(undefined);
});

describe('AlbumOptionsMenu', () => {
  it('CA12: abre "Resetar progresso", que leva à página em construção, e "Remover da minha coleção"', async () => {
    await userEvent.click(renderMenu());

    expect(screen.getByRole('menuitem', { name: 'Resetar progresso' })).toHaveAttribute(
      'href',
      '/albuns/a1/resetar',
    );
    expect(screen.getByRole('menuitem', { name: 'Remover da minha coleção' })).toBeEnabled();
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

describe('AlbumOptionsMenu — remover (CCD011)', () => {
  it('CA1: "Remover da minha coleção" fecha o menu e abre o modal com o aviso das marcações', async () => {
    await openRemoval();

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    const dialog = screen.getByRole('alertdialog', { name: 'Remover o álbum da sua coleção?' });
    expect(dialog).toHaveTextContent(
      'Copa do Mundo sai da sua lista de álbuns e as marcações das cartas são apagadas.',
    );
  });

  it('CA4: "Cancelar" fecha o modal sem remover e devolve o foco ao botão do menu', async () => {
    const trigger = await openRemoval();

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(removeAlbum).not.toHaveBeenCalled();
    expect(trigger).toHaveFocus();
  });

  it('CA4: o "✕" fecha o modal sem remover', async () => {
    await openRemoval();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar' }));

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(removeAlbum).not.toHaveBeenCalled();
  });
});
