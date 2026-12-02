import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EMPTY_SUMMARY, salesSummaryOf } from '../../sales-summary.fixture';
import { SalesSummaryCards } from './SalesSummaryCards';

const card = (name: string) => screen.getByRole('region', { name });

describe('SalesSummaryCards', () => {
  it('CA1, CA13: mostra o total, as vendas concluídas e a variação', () => {
    render(<SalesSummaryCards summary={salesSummaryOf()} />);

    expect(card('Total de Vendas')).toHaveTextContent(
      'Volume financeiroTotal de VendasR$ 600,00+20%3 vendas concluídas',
    );
    expect(screen.getByText('+20%')).toHaveAttribute('data-tone', 'success');
  });

  it('CA13: a queda contra o período anterior aparece em vermelho', () => {
    const sales = { revenue: '400.00', count: 2, units: 2, variationPercent: -20 };
    render(<SalesSummaryCards summary={salesSummaryOf({ sales })} />);

    expect(screen.getByText('-20%')).toHaveAttribute('data-tone', 'danger');
  });

  it('CA12: mostra o liberado no mês e o valor a liberar', () => {
    render(<SalesSummaryCards summary={salesSummaryOf()} inventory={<p>Inventário</p>} />);

    expect(card('Liberado no mês')).toHaveTextContent('R$ 300,00A liberar: R$ 200,00');
    expect(screen.getByText('Inventário')).toBeInTheDocument();
  });

  it('CA3: sem vendas mostra tudo zerado e sem variação', () => {
    render(<SalesSummaryCards summary={EMPTY_SUMMARY} />);

    expect(card('Total de Vendas')).toHaveTextContent('R$ 0,000 vendas concluídas');
    expect(card('Total de Vendas')).not.toHaveTextContent('%');
  });
});
