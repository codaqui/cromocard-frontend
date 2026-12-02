import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { albumDetailKeys } from '../../album-detail.keys';
import { albumFilterApi } from '../../album-filter/album-filter.api';
import type { AlbumCategoryOption } from '../../album-filter/album-filter.types';
import { SelectionFilter } from './SelectionFilter';

vi.mock('../../album-filter/album-filter.api', () => ({
  albumFilterApi: { categories: vi.fn() },
}));

const selection = (id: string, name: string, ownedCount: number): AlbumCategoryOption => ({
  id,
  name,
  parentCategoryId: 'futebol',
  ownedCount,
});

const SELECTIONS = [selection('argentina', 'Argentina', 1), selection('brasil', 'Brasil', 3)];

function renderFilter(selectedId?: string) {
  vi.mocked(albumFilterApi.categories).mockResolvedValue(SELECTIONS);
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const onSelect = vi.fn();
  render(
    <QueryClientProvider client={queryClient}>
      <SelectionFilter albumId="copa" selectedId={selectedId} onSelect={onSelect} />
    </QueryClientProvider>,
  );
  return { queryClient, onSelect };
}

const openList = async (value = 'Todas as seleções') =>
  userEvent.click(await screen.findByRole('button', { name: `Filtrar por seleção: ${value}` }));

const optionNamed = (name: RegExp) => screen.getByRole('menuitemradio', { name });

describe('SelectionFilter', () => {
  it('CCD034 R2: a lista abre com o foco na primeira opção e as setas percorrem as opções', async () => {
    renderFilter();
    await openList();

    expect(optionNamed(/Todas as seleções/)).toHaveFocus();
    await userEvent.keyboard('{ArrowDown}');
    expect(optionNamed(/Argentina/)).toHaveFocus();
    await userEvent.keyboard('{ArrowUp}{ArrowUp}');
    expect(optionNamed(/Brasil/)).toHaveFocus();
  });

  it('CCD034 R7: recarregar as seleções com a lista aberta mantém o foco na opção atual', async () => {
    const { queryClient } = renderFilter();
    await openList();
    await userEvent.keyboard('{ArrowDown}{ArrowDown}');

    act(() => {
      queryClient.setQueryData(albumDetailKeys.categories('copa'), [
        selection('argentina', 'Argentina', 2),
        selection('brasil', 'Brasil', 3),
      ]);
    });

    expect(await screen.findByRole('menuitemradio', { name: /2 figurinhas/ })).toBeInTheDocument();
    expect(optionNamed(/Brasil/)).toHaveFocus();
  });

  it('CCD034 R2: Enter numa opção escolhe a seleção, fecha a lista e devolve o foco ao botão', async () => {
    const { onSelect } = renderFilter();
    await openList();

    await userEvent.keyboard('{ArrowDown}{Enter}');

    expect(onSelect).toHaveBeenCalledWith('argentina');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Filtrar por seleção/ })).toHaveFocus();
  });

  it('CCD034 R2: a opção da seleção escolhida fica marcada e as outras não', async () => {
    renderFilter('brasil');
    await openList('Brasil');

    expect(optionNamed(/Brasil/)).toHaveAttribute('aria-checked', 'true');
    expect(optionNamed(/Argentina/)).toHaveAttribute('aria-checked', 'false');
    expect(optionNamed(/Todas as seleções/)).toHaveAttribute('aria-checked', 'false');
  });
});
