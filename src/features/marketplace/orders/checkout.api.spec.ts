import { beforeEach, describe, expect, it, vi } from 'vitest';

import { listingDetailApi } from '../listings/listing-detail.api';
import { checkoutApi } from './checkout.api';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

describe('checkoutApi', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('R25: lê o detalhe público do anúncio', async () => {
    await listingDetailApi.get('l1');

    expect(api.get).toHaveBeenCalledWith('/listings/l1');
  });

  it('CA1: lê o checkout do anúncio e cota o frete para o endereço escolhido', async () => {
    await checkoutApi.get('l1');
    await checkoutApi.quote('l1', 'a1');

    expect(api.get).toHaveBeenCalledWith('/listings/l1/checkout');
    expect(api.post).toHaveBeenCalledWith('/listings/l1/shipping-quotes', { addressId: 'a1' });
  });

  it('CA25: cadastra o endereço novo em /me/addresses', async () => {
    const address = {
      label: 'Casa',
      zipCode: '01310200',
      street: 'Rua',
      number: '1',
      neighborhood: 'B',
      city: 'C',
      state: 'SP',
    };

    await checkoutApi.createAddress(address);

    expect(api.post).toHaveBeenCalledWith('/me/addresses', address);
  });

  it('CA2: cria o pedido com o anúncio, o endereço, o frete e o CPF', async () => {
    const body = { listingId: 'l1', addressId: 'a1', shippingServiceId: '2', cpf: '52998224725' };

    await checkoutApi.placeOrder(body);

    expect(api.post).toHaveBeenCalledWith('/orders', body);
  });

  it('CA3/CA11: lê o pedido e cancela a volta da Stripe', async () => {
    await checkoutApi.getOrder('o1');
    await checkoutApi.cancelCheckout('o1');

    expect(api.get).toHaveBeenCalledWith('/orders/o1');
    expect(api.post).toHaveBeenCalledWith('/orders/o1/cancel-checkout');
  });
});
