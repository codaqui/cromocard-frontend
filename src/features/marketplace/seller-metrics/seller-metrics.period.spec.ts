import { describe, expect, it } from 'vitest';

import {
  salesCountLabel,
  unitsAndRevenueLabel,
  variationLabel,
  weekdayOf,
} from './seller-metrics.labels';
import {
  axisTicksOf,
  dayMonthOf,
  periodQueryOf,
  rangeLabelOf,
  todayKey,
} from './seller-metrics.period';

describe('periodQueryOf', () => {
  it('envia o período pré-definido', () => {
    expect(periodQueryOf({ preset: '7d' })).toEqual({ period: '7d' });
  });

  it('envia o intervalo personalizado do começo ao fim do dia em Brasília', () => {
    expect(periodQueryOf({ from: '2026-11-01', to: '2026-11-15' })).toEqual({
      from: '2026-11-01T00:00:00-03:00',
      to: '2026-11-15T23:59:59-03:00',
    });
  });
});

describe('rangeLabelOf', () => {
  const now = new Date('2026-12-01T15:00:00.000Z');

  it('mostra "Hoje" quando o intervalo termina hoje', () => {
    expect(rangeLabelOf({ from: '2026-11-01T03:00:00.000Z', to: now.toISOString() }, now)).toBe(
      'Intervalo: 01 Nov, 2026 - Hoje',
    );
  });

  it('mostra a data final quando o intervalo acaba antes', () => {
    expect(
      rangeLabelOf({ from: '2026-10-01T03:00:00.000Z', to: '2026-10-15T23:00:00.000Z' }, now),
    ).toBe('Intervalo: 01 Out, 2026 - 15 Out, 2026');
  });
});

describe('textos das vendas', () => {
  it('conta as vendas no singular e no plural', () => {
    expect(salesCountLabel(1)).toBe('1 venda concluída');
    expect(salesCountLabel(3)).toBe('3 vendas concluídas');
  });

  it('mostra a variação com sinal', () => {
    expect(variationLabel(18.4)).toBe('+18,4%');
    expect(variationLabel(-5)).toBe('-5%');
    expect(variationLabel(0)).toBe('0%');
  });

  it('mostra unidades e o dia da semana', () => {
    expect(unitsAndRevenueLabel(1, 'R$ 10,00')).toBe('1 unidade (R$ 10,00)');
    expect(unitsAndRevenueLabel(2, 'R$ 20,00')).toBe('2 unidades (R$ 20,00)');
    expect(weekdayOf('2026-11-28')).toBe('Sábado');
    expect(weekdayOf('2026-11-30')).toBe('Segunda');
  });
});

describe('eixo do gráfico', () => {
  it('escreve o dia e o mês e marca hoje', () => {
    expect(dayMonthOf('2026-11-01')).toBe('01 Nov');
    expect(todayKey(new Date('2026-12-01T02:00:00.000Z'))).toBe('2026-11-30');
    expect(axisTicksOf(['2026-11-20', '2026-11-21'], '2026-11-21')).toEqual([
      { date: '2026-11-20', label: '20 Nov', isToday: false },
      { date: '2026-11-21', label: 'Hoje (21 Nov)', isToday: true },
    ]);
  });

  it('mostra no máximo sete marcas espalhadas pelo período', () => {
    const dates = Array.from(
      { length: 30 },
      (_, index) => `2026-11-${String(index + 1).padStart(2, '0')}`,
    );
    const ticks = axisTicksOf(dates, '2026-12-25').map(({ label }) => label);

    expect(ticks).toHaveLength(7);
    expect(ticks[0]).toBe('01 Nov');
    expect(ticks.at(-1)).toBe('30 Nov');
    expect(axisTicksOf([], '2026-12-25')).toEqual([]);
  });

  it('não repete a chave quando o mesmo dia e mês aparecem em anos diferentes', () => {
    const ticks = axisTicksOf(['2025-01-01', '2025-07-01', '2026-01-01'], '2026-12-25');

    expect(ticks.map(({ label }) => label)).toEqual(['01 Jan', '01 Jul', '01 Jan']);
    expect(new Set(ticks.map(({ date }) => date)).size).toBe(3);
  });
});
