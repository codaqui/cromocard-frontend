import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { adminOrdersApi } from '../../admin-orders.api';
import { canceledOrder, deliveredOrder } from '../../test/adminOrderFixtures';
import { CancelRefundDialog } from './CancelRefundDialog';

vi.mock('../../admin-orders.api', () => ({
  adminOrdersApi: { cancel: vi.fn() },
}));

const api = vi.mocked(adminOrdersApi);
const onClose = vi.fn();
const onDone = vi.fn();

function renderDialog() {
  renderWithProviders({
    routes: [
      {
        path: '/',
        element: <CancelRefundDialog order={deliveredOrder} onClose={onClose} onDone={onDone} />,
      },
    ],
    initialPath: '/',
    user: { id: 'admin-1', role: 'ADMIN' },
  });
}

const reasonField = () => screen.getByLabelText('Motivo (obrigatório)');
const confirmButton = () => screen.getByRole('button', { name: 'Cancelar e reembolsar' });

function apiError(status: number, code: string, message: string) {
  return new ApiError({ status, code, message });
}

describe('CancelRefundDialog (CCD111)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('CA15: pergunta com o número do pedido e avisa que o comprador recebe o total de volta', () => {
    renderDialog();

    expect(
      screen.getByRole('alertdialog', { name: 'Cancelar e reembolsar o pedido #PED-10482?' }),
    ).toHaveTextContent(
      'O comprador recebe de volta R$ 1.788,40 (carta e frete) no cartão usado na compra. O pedido fica Cancelado e nada é transferido ao vendedor. Essa ação não pode ser desfeita.',
    );
    expect(reasonField()).toHaveAttribute(
      'placeholder',
      'Descreva o motivo do cancelamento (o comprador e o vendedor recebem este texto por e-mail)',
    );
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeVisible();
  });

  it('CA5, CA16: sem motivo, mostra que ele é obrigatório e não cancela', async () => {
    renderDialog();

    await userEvent.click(confirmButton());

    expect(await screen.findByText('O motivo é obrigatório.')).toBeVisible();
    expect(api.cancel).not.toHaveBeenCalled();
  });

  it('CA5: com 2 caracteres, pede pelo menos 3 e não cancela', async () => {
    renderDialog();

    await userEvent.type(reasonField(), 'ab');
    await userEvent.click(confirmButton());

    expect(await screen.findByText('O motivo precisa ter pelo menos 3 caracteres.')).toBeVisible();
    expect(api.cancel).not.toHaveBeenCalled();
  });

  it('R10: o motivo não passa de 255 caracteres', async () => {
    renderDialog();

    await userEvent.type(reasonField(), 'x'.repeat(260));

    expect(reasonField()).toHaveValue('x'.repeat(255));
  });

  it('CA4: cancela com o motivo sem os espaços das pontas e devolve o aviso de sucesso', async () => {
    api.cancel.mockResolvedValue(canceledOrder);
    renderDialog();

    await userEvent.type(reasonField(), '  Carta chegou trocada.  ');
    await userEvent.click(confirmButton());

    await waitFor(() =>
      expect(onDone).toHaveBeenCalledWith({
        message: 'Pedido #PED-10482 cancelado e reembolsado.',
        detail: 'O comprador e o vendedor foram avisados por e-mail.',
      }),
    );
    expect(api.cancel).toHaveBeenCalledWith('o-10482', 'Carta chegou trocada.');
  });

  it('R20: enquanto cancela, o botão fica em espera e não aceita um segundo clique', async () => {
    api.cancel.mockReturnValue(new Promise(() => undefined));
    renderDialog();
    await userEvent.type(reasonField(), 'Carta chegou trocada.');

    await userEvent.click(confirmButton());

    const waiting = await screen.findByRole('button', { name: 'Aguarde…' });
    expect(waiting).toBeDisabled();
    await userEvent.click(waiting);
    expect(api.cancel).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Voltar' })).toBeDisabled();
  });

  it.each([
    {
      ca: 'CA11',
      error: apiError(
        502,
        'PAYMENT_PROVIDER_ERROR',
        'A Stripe recusou o reembolso. Tente de novo.',
      ),
    },
    {
      ca: 'CA23',
      error: apiError(
        502,
        'SHIPPING_PROVIDER_ERROR',
        'O Melhor Envio não respondeu. Tente de novo.',
      ),
    },
    {
      ca: 'CA8',
      error: apiError(422, 'ORDER_ALREADY_CLOSED', 'Pedido encerrado: não há ações disponíveis.'),
    },
  ])('$ca: mostra o erro da API no diálogo e não fecha', async ({ error }) => {
    const { message } = error;
    api.cancel.mockRejectedValue(error);
    renderDialog();
    await userEvent.type(reasonField(), 'Carta chegou trocada.');

    await userEvent.click(confirmButton());

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
    expect(onDone).not.toHaveBeenCalled();
    expect(screen.getByRole('alertdialog')).toBeVisible();
  });

  it('Voltar fecha sem cancelar', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Voltar' }));

    expect(onClose).toHaveBeenCalledOnce();
    expect(api.cancel).not.toHaveBeenCalled();
  });
});
