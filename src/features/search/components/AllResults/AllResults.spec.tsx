import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import type { SearchSummary } from '../../search.types';
import { AllResults } from './AllResults';

const EMPTY: SearchSummary = {
  listings: [],
  users: [],
  groups: [],
  albums: [],
  counts: { cards: 3, users: 0, groups: 0, albums: 0 },
};

const ALBUM = { id: 'a1', title: 'Destinos Brilhantes', category: null, totalCards: 198 };

function renderAll(summary: SearchSummary) {
  const onSelectTab = vi.fn();
  render(
    <MemoryRouter>
      <AllResults summary={summary} onSelectTab={onSelectTab} onJoin={vi.fn()} />
    </MemoryRouter>,
  );
  return onSelectTab;
}

describe('AllResults', () => {
  it('L11: grupo sem resultado não aparece', () => {
    renderAll(EMPTY);

    expect(screen.queryByRole('region')).not.toBeInTheDocument();
  });

  it('L12: só com álbuns, a seção Grupos e álbuns leva à aba Álbuns', async () => {
    const onSelectTab = renderAll({ ...EMPTY, albums: [ALBUM] });

    const section = screen.getByRole('region', { name: 'Grupos e álbuns' });
    expect(within(section).getByText('198 cartas')).toBeInTheDocument();
    await userEvent.click(within(section).getByRole('button', { name: 'Ver todos →' }));
    expect(onSelectTab).toHaveBeenCalledWith('albuns');
  });

  it('CA2: com grupos, "Ver todos →" leva à aba Grupos', async () => {
    const group = { id: 'g1', name: 'Clube', membersCount: 1, accessType: 'OPEN' as const };
    const onSelectTab = renderAll({ ...EMPTY, groups: [group] });

    expect(screen.getByText('1 membro')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Ver todos →' }));
    expect(onSelectTab).toHaveBeenCalledWith('grupos');
  });

  it('"Ver todas →" das cartas leva à aba Cartas', async () => {
    const listing = {
      id: 'l1',
      price: '10.00',
      imageUrl: null,
      card: { id: 'c1', name: 'Pikachu' },
      category: null,
      album: null,
      condition: null,
      seller: { id: 's1', username: null },
    };
    const onSelectTab = renderAll({ ...EMPTY, listings: [listing] });

    await userEvent.click(screen.getByRole('button', { name: 'Ver todas →' }));
    expect(onSelectTab).toHaveBeenCalledWith('cartas');
  });
});
