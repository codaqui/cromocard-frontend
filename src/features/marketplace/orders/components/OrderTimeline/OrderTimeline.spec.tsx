import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { OrderTimeline } from './OrderTimeline';

describe('OrderTimeline', () => {
  it('R6: marca as etapas concluídas e deixa as pendentes sem texto', () => {
    render(
      <OrderTimeline
        steps={[
          { key: 'paid', label: 'Pago', done: true, detail: '18/11/2026 às 14:32' },
          { key: 'shipped', label: 'Enviado', done: false, detail: null },
        ]}
      />,
    );

    const [paid, shipped] = screen.getAllByRole('listitem');
    expect(paid).toHaveAttribute('data-done', 'true');
    expect(paid).toHaveTextContent('✓Pago18/11/2026 às 14:32');
    expect(shipped).toHaveAttribute('data-done', 'false');
    expect(shipped).toHaveTextContent('•Enviado');
  });
});
