import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { ExploreFilters as Filters } from '../../explore.types';
import { ExploreFilters } from './ExploreFilters';

const options = {
  categories: [{ id: 'c1', name: 'Pokémon' }],
  conditions: [
    { id: 'n1', name: 'Mint' },
    { id: 'n2', name: 'Near Mint' },
  ],
};

function renderFilters(filters: Filters = { sort: '-createdAt' }) {
  const onChange = vi.fn();
  render(<ExploreFilters filters={filters} options={options} onChange={onChange} />);
  return onChange;
}

describe('ExploreFilters', () => {
  it('CA3: escolher a categoria aplica o filtro', async () => {
    const onChange = renderFilters();

    await userEvent.selectOptions(screen.getByLabelText('Categoria:'), 'Pokémon');

    expect(onChange).toHaveBeenCalledWith({ sort: '-createdAt', categoryId: 'c1' });
  });

  it('CA4: a condição lista "Todas" e as condições na ordem da API', async () => {
    const onChange = renderFilters({ conditionId: 'n2', sort: '-createdAt' });
    const select = screen.getByLabelText('Condição:');

    expect([...select.querySelectorAll('option')].map((o) => o.textContent)).toEqual([
      'Todas',
      'Mint',
      'Near Mint',
    ]);
    await userEvent.selectOptions(select, 'Todas');
    expect(onChange).toHaveBeenCalledWith({ sort: '-createdAt', conditionId: undefined });
  });

  it('CA14: a busca aplica o termo ao confirmar, e ignora menos de 2 letras', async () => {
    const onChange = renderFilters();
    const search = screen.getByRole('searchbox', { name: 'Buscar por carta ou coleção' });

    await userEvent.type(search, ' chari {enter}');
    expect(onChange).toHaveBeenLastCalledWith({ sort: '-createdAt', q: 'chari' });

    await userEvent.clear(search);
    await userEvent.type(search, 'c{enter}');
    expect(onChange).toHaveBeenLastCalledWith({ sort: '-createdAt', q: undefined });
  });

  it('R9: o preço começa em "Qualquer valor"', () => {
    renderFilters();

    expect(screen.getByRole('button', { name: /Preço:\s*Qualquer valor/ })).toBeInTheDocument();
  });

  it('CA5: aplicar a faixa de preço mantém os outros filtros', async () => {
    const onChange = renderFilters({ categoryId: 'c1', sort: 'price' });

    await userEvent.click(screen.getByRole('button', { name: /Preço:/ }));
    await userEvent.type(screen.getByLabelText('De (R$)'), '100');
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(onChange).toHaveBeenCalledWith({
      categoryId: 'c1',
      sort: 'price',
      minPrice: '100',
      maxPrice: undefined,
    });
  });
});
