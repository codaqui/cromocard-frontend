import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { aFavoriteGroup } from '../../favorites.fixtures';
import type { FavoriteGroup } from '../../favorites.types';
import { FavoriteGroupsList } from './FavoriteGroupsList';

const kanto = aFavoriteGroup('kanto', 'Mestres de Kanto TCG', { memberCount: 142 });
const panini = aFavoriteGroup('panini', 'Colecionadores Panini Prizm Brasil', {
  memberCount: 2380,
  muted: true,
});
const vintage = aFavoriteGroup('vintage', 'Vintage TCG Graders', { memberCount: 1 });

interface ListOptions {
  isSearching?: boolean;
  removingId?: string;
}

function renderList(
  favorites: FavoriteGroup[],
  { isSearching = false, removingId }: ListOptions = {},
) {
  const onRemove = vi.fn();
  const router = renderWithProviders({
    initialPath: '/favoritos/grupos',
    routes: [
      {
        path: '/favoritos/grupos',
        element: (
          <FavoriteGroupsList
            favorites={favorites}
            isSearching={isSearching}
            removingId={removingId}
            onRemove={onRemove}
          />
        ),
      },
      { path: '/comunidades/:id', element: <p>Chat do grupo</p> },
      { path: '/comunidades', element: <p>Comunidades</p> },
    ],
  });
  return { onRemove, router };
}

const cards = () => within(screen.getByRole('list', { name: 'Grupos' })).getAllByRole('listitem');
const card = (index: number) => cards()[index] as HTMLElement;

describe('FavoriteGroupsList', () => {
  it('CA6: mostra cada grupo na ordem recebida, com as iniciais, o nome e os membros', () => {
    renderList([kanto, panini, vintage]);

    expect(cards().map((item) => within(item).getAllByRole('link')[0]?.textContent)).toEqual([
      'Mestres de Kanto TCG',
      'Colecionadores Panini Prizm Brasil',
      'Vintage TCG Graders',
    ]);
    expect(within(card(0)).getByText('MK')).toBeVisible();
    expect(within(card(0)).getByText('142 membros')).toBeVisible();
    expect(within(card(1)).getByText('CP')).toBeVisible();
    expect(within(card(1)).getByText('2.380 membros')).toBeVisible();
    expect(within(card(2)).getByText('VT')).toBeVisible();
    expect(within(card(2)).getByText('1 membro')).toBeVisible();
  });

  it('CA6: o nome do grupo leva ao chat do grupo', async () => {
    const { router } = renderList([kanto, panini]);

    await userEvent.click(screen.getByRole('link', { name: 'Colecionadores Panini Prizm Brasil' }));

    expect(router.state.location.pathname).toBe('/comunidades/panini');
  });

  it('CA6: "Abrir chat" leva ao chat do grupo', async () => {
    const { router } = renderList([kanto, panini]);

    await userEvent.click(within(card(0)).getByRole('link', { name: 'Abrir chat' }));

    expect(router.state.location.pathname).toBe('/comunidades/kanto');
  });

  it('CA11: mostra "Silenciado" no grupo silenciado e "Notificações ativas" no outro', () => {
    renderList([kanto, panini]);

    expect(within(card(0)).getByText('Notificações ativas')).toBeVisible();
    expect(within(card(0)).queryByText('Silenciado')).not.toBeInTheDocument();
    expect(within(card(1)).getByText('Silenciado')).toBeVisible();
    expect(within(card(1)).queryByText('Notificações ativas')).not.toBeInTheDocument();
  });

  it('CA11: a chave é só leitura e selecioná-la não muda nada', async () => {
    const { onRemove, router } = renderList([panini]);

    await userEvent.click(within(card(0)).getByText('Silenciado'));

    expect(within(card(0)).getByText('Silenciado')).toBeVisible();
    expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    expect(onRemove).not.toHaveBeenCalled();
    expect(router.state.location.pathname).toBe('/favoritos/grupos');
  });

  it('CA2: o ♥ pede a remoção do grupo', async () => {
    const { onRemove } = renderList([kanto, panini]);

    await userEvent.click(
      screen.getByRole('button', { name: 'Remover Mestres de Kanto TCG dos favoritos' }),
    );

    expect(onRemove).toHaveBeenCalledWith(kanto);
  });

  it('desabilita só o ♥ do grupo que está sendo removido', () => {
    renderList([kanto, panini], { removingId: 'panini' });

    expect(
      screen.getByRole('button', {
        name: 'Remover Colecionadores Panini Prizm Brasil dos favoritos',
      }),
    ).toBeDisabled();
    expect(
      screen.getByRole('button', { name: 'Remover Mestres de Kanto TCG dos favoritos' }),
    ).toBeEnabled();
  });

  it('CA14: sem grupos favoritados, mostra o vazio e "Explorar comunidades" abre /comunidades', async () => {
    const { router } = renderList([]);

    expect(screen.getByText('Você ainda não favoritou nenhum grupo.')).toBeVisible();
    await userEvent.click(screen.getByRole('link', { name: 'Explorar comunidades' }));

    expect(router.state.location.pathname).toBe('/comunidades');
  });

  it('CA13: na busca sem resultado, avisa e não oferece explorar', () => {
    renderList([], { isSearching: true });

    expect(screen.getByText('Nenhum grupo favoritado corresponde à busca.')).toBeVisible();
    expect(screen.queryByText('Você ainda não favoritou nenhum grupo.')).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Explorar comunidades' })).not.toBeInTheDocument();
  });
});
