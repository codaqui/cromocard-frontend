import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { KpiCard } from './KpiCard';

describe('KpiCard', () => {
  it('mostra o indicador como região nomeada pelo rótulo', () => {
    render(<KpiCard label="Usuários ativos" value="1.284" hint="Últimos 30 dias" />);

    const card = screen.getByRole('region', { name: 'Usuários ativos' });
    expect(card).toHaveTextContent('1.284');
    expect(card).toHaveTextContent('Últimos 30 dias');
  });

  it('na variante embutida, destaca o valor e pinta a dica de verde', () => {
    render(
      <KpiCard
        label="Valor estimado"
        value="R$ 10"
        hint="+1% em 30 dias"
        hintTone="positive"
        variant="inset"
        valueTone="highlight"
      />,
    );

    const card = screen.getByRole('region', { name: 'Valor estimado' });
    expect(card.className).toMatch(/inset/);
    expect(screen.getByText('R$ 10').className).toMatch(/highlight/);
    expect(screen.getByText('+1% em 30 dias').className).toMatch(/positive/);
  });

  it('mostra o ícone e o tom de alerta no valor', () => {
    const { container } = render(
      <KpiCard
        label="Cartas faltantes"
        value={80}
        unit="para fechar"
        valueTone="warning"
        icon="folder"
        hintTone="accent"
        hint="no álbum"
      />,
    );

    expect(screen.getByRole('region', { name: 'Cartas faltantes' }).className).toMatch(/withIcon/);
    expect(container.querySelector('svg')).not.toBeNull();
    expect(screen.getByText('80').className).toMatch(/warning/);
    expect(screen.getByText('no álbum').className).toMatch(/accent/);
  });

  it('não mostra a dica quando não há', () => {
    render(<KpiCard label="Cartas cadastradas" value={42} />);

    expect(screen.getByRole('region', { name: 'Cartas cadastradas' })).toHaveTextContent(
      /^Cartas cadastradas42$/,
    );
  });

  it('mostra a unidade e a tendência', () => {
    render(
      <KpiCard
        label="Total de usuários"
        value="48.920"
        unit="ativos"
        trend={{ label: '+12,4%', tone: 'success' }}
      />,
    );

    const card = screen.getByRole('region', { name: 'Total de usuários' });
    expect(card).toHaveTextContent('48.920 ativos');
    expect(screen.getByText('+12,4%')).toHaveAttribute('data-tone', 'success');
  });
});
