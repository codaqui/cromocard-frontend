import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { adminOrdersApi } from '../../admin-orders.api';
import type { AdminOrderDetail } from '../../admin-orders.types';
import { completedOrder, deliveredOrder } from '../../test/adminOrderFixtures';
import { ReleaseNowDialog } from './ReleaseNowDialog';

vi.mock('../../admin-orders.api', () => ({
  adminOrdersApi: { release: vi.fn() },
}));

const api = vi.mocked(adminOrdersApi);
const onClose = vi.fn();
const onDone = vi.fn();

function renderDialog(order: AdminOrderDetail = deliveredOrder) {
  renderWithProviders({
    routes: [
      { path: '/', element: <ReleaseNowDialog order={order} onClose={onClose} onDone={onDone} /> },
    ],
    initialPath: '/',
    user: { id: 'admin-1', role: 'ADMIN' },
  });
}

const confirmButton = () => screen.getByRole('button', { name: 'Liberar agora' });

describe('ReleaseNowDialog (CCD111)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA17: mostra o líquido, o @ do vendedor, a taxa e quando usar', () => {
    renderDialog();

    expect(
      screen.getByRole('alertdialog', { name: 'Liberar o pagamento agora?' }),
    ).toHaveTextContent(
      'R$ 1.662,50 vão para a conta Stripe de @slabvault_br (R$ 1.750,00 da carta menos a taxa de 5%). O pedido fica Concluído e não pode mais ser cancelado.Use quando o comprador confirmou fora da plataforma ou quando o repasse automático falhou.',
    );
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeVisible();
  });

  it('R18: o vendedor sem nome de usuário aparece pelo nome', () => {
    renderDialog({ ...deliveredOrder, seller: { ...deliveredOrder.seller, username: null } });

    expect(screen.getByText(/vão para a conta Stripe de Slab Vault Trading \(/)).toBeVisible();
  });

  it('CA6: libera e devolve o aviso de sucesso', async () => {
    api.release.mockResolvedValue(completedOrder);
    renderDialog();

    await userEvent.click(confirmButton());

    await waitFor(() =>
      expect(onDone).toHaveBeenCalledWith({
        message: 'Pagamento do pedido #PED-10482 liberado.',
        detail: 'O vendedor foi avisado por e-mail.',
      }),
    );
    expect(api.release).toHaveBeenCalledWith('o-10482');
  });

  it('CA26: com a conta do vendedor não pronta, mostra o texto do admin e não fecha', async () => {
    api.release.mockRejectedValue(
      new ApiError({
        status: 422,
        code: 'STRIPE_ACCOUNT_NOT_READY',
        message: 'O vendedor ainda não pode receber pagamentos.',
      }),
    );
    renderDialog();

    await userEvent.click(confirmButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A conta Stripe do vendedor não está pronta',
    );
    expect(onDone).not.toHaveBeenCalled();
  });

  it('CA27: com a Stripe recusando a transferência, mostra o erro da API', async () => {
    api.release.mockRejectedValue(
      new ApiError({
        status: 502,
        code: 'PAYMENT_PROVIDER_ERROR',
        message: 'A Stripe recusou a transferência. Tente de novo.',
      }),
    );
    renderDialog();

    await userEvent.click(confirmButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'A Stripe recusou a transferência. Tente de novo.',
    );
    expect(screen.getByRole('alertdialog')).toBeVisible();
  });

  it('Voltar fecha sem liberar', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(api.release).not.toHaveBeenCalled();
  });
});
