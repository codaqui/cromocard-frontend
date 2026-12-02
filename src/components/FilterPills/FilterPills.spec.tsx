import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FilterPills } from './FilterPills';

const items = [
  { id: 'all', label: 'Todas', count: 3 },
  { id: 'unread', label: 'Não lidas' },
];

describe('FilterPills', () => {
  it('marca a pílula ativa, mostra a contagem e avisa a troca', async () => {
    const onChange = vi.fn();
    render(<FilterPills label="Filtro" items={items} active="all" onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: 'Não lidas' }));

    expect(screen.getByRole('group', { name: 'Filtro' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Todas 3' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Não lidas' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(onChange).toHaveBeenCalledWith('unread');
  });

  it('aplica a variante pedida', () => {
    render(
      <FilterPills
        label="Filtro"
        items={items}
        active="all"
        onChange={vi.fn()}
        variant="rounded"
      />,
    );

    expect(screen.getByRole('group', { name: 'Filtro' }).className).toMatch(/rounded/);
  });
});
