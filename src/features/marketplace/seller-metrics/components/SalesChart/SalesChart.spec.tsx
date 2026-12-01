import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { EMPTY_SUMMARY, salesSummaryOf } from '../../sales-summary.fixture';
import { SalesChart } from './SalesChart';

const empty = {
  message: 'Crie seu primeiro anúncio.',
  action: <button type="button">Criar Novo Anúncio</button>,
};

const valueAfter = (label: string) => screen.getByText(label).nextElementSibling;

describe('SalesChart', () => {
  it('CA13: mostra o melhor dia com o dia da semana e as vendas de hoje', () => {
    render(<SalesChart summary={salesSummaryOf()} empty={empty} />);

    expect(valueAfter('Melhor Dia do Mês')).toHaveTextContent('Domingo (R$ 300,00)');
    expect(valueAfter('Vendas Realizadas Hoje')).toHaveTextContent('1 unidade (R$ 200,00)');
    expect(valueAfter('Melhor dia')).toHaveTextContent('R$ 300,00 • 1 un.');
  });

  it('CA4: alterna entre faturamento e unidades sem recarregar', async () => {
    render(<SalesChart summary={salesSummaryOf()} empty={empty} />);
    expect(screen.getByRole('img', { name: 'Faturamento (R$)' })).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Unidades Vendidas' }));

    expect(screen.getByRole('button', { name: 'Unidades Vendidas' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('img', { name: 'Unidades Vendidas' })).toBeInTheDocument();
    expect(valueAfter('Melhor dia')).toHaveTextContent('R$ 300,00 • 1 un.');
  });

  it('CA3, CA14: quem nunca vendeu vê o incentivo e a ação', () => {
    render(<SalesChart summary={EMPTY_SUMMARY} empty={empty} />);

    expect(screen.getByText('Crie seu primeiro anúncio.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Criar Novo Anúncio' })).toBeInTheDocument();
    expect(valueAfter('Melhor Dia do Mês')).toHaveTextContent('—');
    expect(screen.queryByRole('img')).not.toBeInTheDocument();
  });

  it('quem já vendeu e não vendeu no período vê só o aviso do período', () => {
    render(<SalesChart summary={{ ...EMPTY_SUMMARY, hasSalesEver: true }} empty={empty} />);

    expect(screen.getByText('Nenhuma venda no período.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Criar Novo Anúncio' })).not.toBeInTheDocument();
  });
});
