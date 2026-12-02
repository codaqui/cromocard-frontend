import { render, screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { SalesSummary } from '../../sales.types';
import { salesPageWith } from '../../test/salesFixtures';
import { SalesSummaryCards } from './SalesSummaryCards';

const summaryWith = (changes: Partial<SalesSummary> = {}): SalesSummary => ({
  ...salesPageWith().meta.summary,
  ...changes,
});

const card = (name: string) => screen.getByRole('region', { name });

describe('SalesSummaryCards', () => {
  it('mostra os quatro cartões com os totais, o prazo, as transportadoras e o valor retido', () => {
    render(<SalesSummaryCards summary={summaryWith()} />);

    expect(within(card('Aguardando envio')).getByText('Prazo de até 48h')).toBeInTheDocument();
    expect(within(card('Em trânsito')).getByText('Correios e Jadlog')).toBeInTheDocument();
    expect(within(card('Entregues no mês')).getByText('+9 esta semana')).toBeInTheDocument();
    expect(within(card('Valor retido')).getByText('Liberado após a entrega')).toBeInTheDocument();
  });

  it('sem nada em trânsito, o cartão mostra o zero sem o chip das transportadoras', () => {
    render(<SalesSummaryCards summary={summaryWith({ inTransit: 0, inTransitCarriers: [] })} />);

    expect(card('Em trânsito')).toHaveTextContent(/^Em trânsito0$/);
  });
});
