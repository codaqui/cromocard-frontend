import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CategoryFilter } from './CategoryFilter';

const categories = [
  { id: 'pokemon', name: 'Pokémon' },
  { id: 'futebol', name: 'Futebol' },
];

describe('CategoryFilter', () => {
  it('"Todas" vem marcada sem categoria escolhida', () => {
    render(<CategoryFilter categories={categories} onSelect={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Todas' })).toHaveAttribute('aria-pressed', 'true');
  });

  it('escolher uma categoria e voltar para "Todas"', async () => {
    const onSelect = vi.fn();
    render(<CategoryFilter categories={categories} selectedId="futebol" onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: 'Pokémon' }));
    await userEvent.click(screen.getByRole('button', { name: 'Todas' }));

    expect(screen.getByRole('button', { name: 'Futebol' })).toHaveAttribute('aria-pressed', 'true');
    expect(onSelect.mock.calls).toEqual([['pokemon'], [undefined]]);
  });
});
