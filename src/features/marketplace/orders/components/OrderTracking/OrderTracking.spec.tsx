import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { orderWith } from '../../test/orderFixtures';
import { OrderTracking } from './OrderTracking';

describe('OrderTracking', () => {
  it('R11: cancelado sem motivo informado mostra o traço e nenhuma linha do tempo', () => {
    render(
      <OrderTracking
        order={orderWith({ status: 'CANCELED', cancelReason: null, trackingUrl: null })}
      />,
    );

    expect(screen.getByText('Pedido cancelado')).toBeVisible();
    expect(screen.getByText('Motivo: —.')).toBeVisible();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('R11: reembolso sem data não promete data de reembolso', () => {
    render(
      <OrderTracking
        order={orderWith({
          status: 'CANCELED',
          cancelReason: 'x',
          refunded: true,
          refundedAt: null,
          trackingUrl: null,
        })}
      />,
    );

    expect(screen.queryByText(/reembolsado/)).not.toBeInTheDocument();
  });
});
