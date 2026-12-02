import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FilterChips } from './FilterChips';

const chips = [
  { key: 'categoryId' as const, label: 'Pokémon' },
  { key: 'conditionId' as const, label: 'Near Mint' },
];

describe('FilterChips', () => {
  it('CA3: o "✕" da etiqueta remove só aquele filtro', async () => {
    const onRemove = vi.fn();
    render(<FilterChips chips={chips} onRemove={onRemove} onClearAll={vi.fn()} />);

    await userEvent.click(screen.getByRole('button', { name: 'Remover filtro Pokémon' }));

    expect(onRemove).toHaveBeenCalledWith('categoryId');
  });

  it('CA15: "Limpar filtros" aparece com filtro aplicado e remove todos', async () => {
    const onClearAll = vi.fn();
    render(<FilterChips chips={chips} onRemove={vi.fn()} onClearAll={onClearAll} />);

    await userEvent.click(screen.getByRole('button', { name: 'Limpar filtros' }));

    expect(onClearAll).toHaveBeenCalledOnce();
  });

  it('R17: sem filtro, não mostra etiquetas nem o link', () => {
    render(<FilterChips chips={[]} onRemove={vi.fn()} onClearAll={vi.fn()} />);

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
