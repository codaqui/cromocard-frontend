import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PriceRangeFilter } from './PriceRangeFilter';

function renderFilter(summary?: string) {
  const onApply = vi.fn();
  render(<PriceRangeFilter value={{ minPrice: '10' }} summary={summary} onApply={onApply} />);
  return onApply;
}

const open = () => userEvent.click(screen.getByRole('button', { name: /Preço:/ }));

describe('PriceRangeFilter', () => {
  it('CA5: aplica a faixa de R$ 100 a R$ 2.000 e fecha o painel', async () => {
    const onApply = renderFilter();
    await open();

    await userEvent.clear(screen.getByLabelText('De (R$)'));
    await userEvent.type(screen.getByLabelText('De (R$)'), '100');
    await userEvent.type(screen.getByLabelText('Até (R$)'), '2000,50');
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(onApply).toHaveBeenCalledWith({ minPrice: '100', maxPrice: '2000.50' });
    expect(screen.queryByLabelText('De (R$)')).not.toBeInTheDocument();
  });

  it('CA5: recusa mínimo maior que o máximo', async () => {
    const onApply = renderFilter();
    await open();

    await userEvent.clear(screen.getByLabelText('De (R$)'));
    await userEvent.type(screen.getByLabelText('De (R$)'), '500');
    await userEvent.type(screen.getByLabelText('Até (R$)'), '100');
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));

    expect(screen.getByRole('alert')).toHaveTextContent(
      'O preço mínimo não pode passar do máximo.',
    );
    expect(onApply).not.toHaveBeenCalled();
  });

  it('R9: campos vazios voltam para "Qualquer valor"; Esc fecha', async () => {
    const onApply = renderFilter('A partir de R$ 10');
    expect(screen.getByRole('button', { name: /A partir de R\$ 10/ })).toBeInTheDocument();
    await open();

    await userEvent.clear(screen.getByLabelText('De (R$)'));
    await userEvent.click(screen.getByRole('button', { name: 'Aplicar' }));
    expect(onApply).toHaveBeenCalledWith({ minPrice: undefined, maxPrice: undefined });

    await open();
    await userEvent.keyboard('{Escape}');
    expect(screen.queryByLabelText('De (R$)')).not.toBeInTheDocument();
  });
});
