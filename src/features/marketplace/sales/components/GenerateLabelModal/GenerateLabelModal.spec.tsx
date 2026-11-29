import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { LabelMode } from '../../hooks/useSalesPage';
import type { SaleDetail } from '../../sales.types';
import { agencies, generatedLabel, NOW, saleDetailWith, saleWith } from '../../test/salesFixtures';
import { GenerateLabelModal } from './GenerateLabelModal';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

const onClose = vi.fn();

function serve(detail: SaleDetail, extra: Record<string, unknown> = {}) {
  api.get.mockImplementation((url: string) => {
    if (url.endsWith('/agencies')) return Promise.resolve(agencies);
    if (url.endsWith('/shipping-label'))
      return Promise.resolve(extra.print ?? { url: 'https://etiqueta/1' });
    return Promise.resolve(detail);
  });
}

function renderModal(mode: LabelMode = 'generate', sale = saleWith()) {
  return renderWithProviders({
    user: { id: 'elisa', role: 'SELLER' },
    initialPath: '/vendedor/pedidos',
    routes: [
      {
        path: '/vendedor/pedidos',
        element: <GenerateLabelModal sale={sale} mode={mode} onClose={onClose} />,
      },
    ],
  });
}

const dialog = () => screen.getByRole('dialog');
const footerClose = () => screen.getAllByRole('button', { name: 'Fechar' }).at(-1) as HTMLElement;
const user = () => userEvent.setup({ advanceTimers: vi.advanceTimersByTime });

describe('GenerateLabelModal (CCD109)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ now: NOW, shouldAdvanceTime: true });
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('CA2, CA17: mostra o pedido, a carta, o comprador, o endereço, o frete, o pacote, o remetente e o valor líquido', async () => {
    serve(saleDetailWith());
    renderModal();

    expect(await screen.findByText('Charizard VMAX Shiny #SV107')).toBeVisible();
    const modal = within(dialog());
    expect(modal.getByRole('heading', { name: 'Gerar etiqueta' })).toBeVisible();
    expect(modal.getByText('Pedido #PED-88241 • prazo para envio: 46h')).toBeVisible();
    expect(modal.getByText('Comprador: Ana Beatriz L. • R$ 1.750,00')).toBeVisible();
    expect(modal.getByText('Pagamento retido')).toBeVisible();
    expect(modal.getByText('Ana Beatriz Lima')).toBeVisible();
    expect(modal.getByText('Rua Augusta, 1200 - Apto 81 - Consolação')).toBeVisible();
    expect(modal.getByText('São Paulo - SP • CEP 01304-001')).toBeVisible();
    expect(modal.getByText('Correios SEDEX • R$ 38,40 pago pelo comprador')).toBeVisible();
    expect(
      modal.getByText('Envelope 16 × 11 × 2 cm, 100 g • valor declarado R$ 1.750,00'),
    ).toBeVisible();
    expect(
      modal.getByText('Remetente: seu endereço principal (Rua Augusta, 900 - São Paulo - SP)'),
    ).toBeVisible();
    expect(
      modal.getByText(
        /O valor líquido de R\$ 1\.662,50 \(menos a taxa de 5%\).*ou 7 dias após a entrega\./,
      ),
    ).toBeVisible();
    expect(modal.queryByRole('combobox', { name: 'Agência de postagem' })).toBeNull();
  });

  it('CA3, CA18: confirma, compra a etiqueta e mostra "Etiqueta gerada" com o código e o prazo para postar', async () => {
    serve(saleDetailWith());
    api.post.mockResolvedValue(generatedLabel);
    renderModal();

    await user().click(await screen.findByRole('button', { name: 'Gerar etiqueta' }));

    expect(await screen.findByRole('heading', { name: 'Etiqueta gerada' })).toBeVisible();
    expect(api.post).toHaveBeenCalledWith('/sales/sale-1/shipping-label', {});
    const tracking = within(screen.getByRole('region', { name: 'Código de rastreio' }));
    expect(tracking.getByText('AA123456789BR • Correios SEDEX')).toBeVisible();
    expect(
      tracking.getByText(
        'Imprima a etiqueta, cole no envelope e poste até 21/11/2026. O comprador recebe o código por e-mail.',
      ),
    ).toBeVisible();
    expect(footerClose()).toHaveTextContent('Fechar');
  });

  it('CA4: "Imprimir etiqueta" abre o link numa nova aba', async () => {
    serve(saleDetailWith());
    api.post.mockResolvedValue(generatedLabel);
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderModal();
    const actor = user();

    await actor.click(await screen.findByRole('button', { name: 'Gerar etiqueta' }));
    await actor.click(await screen.findByRole('button', { name: 'Imprimir etiqueta' }));

    await vi.waitFor(() =>
      expect(open).toHaveBeenCalledWith('https://etiqueta/1', '_blank', 'noopener,noreferrer'),
    );
  });

  it('avisa quando a etiqueta não abre', async () => {
    serve(saleDetailWith({ status: 'SHIPPED', trackingCode: 'AA1' }));
    api.get.mockImplementation((url: string) =>
      url.endsWith('/shipping-label')
        ? Promise.reject(new Error('falhou'))
        : Promise.resolve(saleDetailWith({ trackingCode: 'AA1' })),
    );
    renderModal('details', saleWith({ status: 'DELIVERED' }));

    await user().click(await screen.findByRole('button', { name: 'Imprimir etiqueta' }));

    expect(
      await screen.findByText('Não foi possível abrir a etiqueta agora. Tente novamente.'),
    ).toBeVisible();
  });

  it('CA5: a recusa mostra o motivo e deixa tentar de novo', async () => {
    serve(saleDetailWith());
    api.post.mockRejectedValueOnce(
      new ApiError({
        status: 422,
        code: 'SHIPPING_LABEL_REJECTED',
        message: 'recusada',
        details: [{ field: 'reason', message: 'A transportadora não atende o CEP de destino.' }],
      }),
    );
    renderModal();

    await user().click(await screen.findByRole('button', { name: 'Gerar etiqueta' }));

    expect(
      await screen.findByText(
        'O Melhor Envio recusou a etiqueta: A transportadora não atende o CEP de destino.',
      ),
    ).toBeVisible();
    expect(screen.getByRole('button', { name: 'Gerar etiqueta' })).toBeEnabled();
  });

  it.each([
    [
      new ApiError({
        status: 422,
        code: 'SENDER_DATA_REQUIRED',
        message: 'x',
        details: [{ field: 'phone', message: 'x' }],
      }),
      'Para gerar a etiqueta, complete no seu Perfil: telefone.',
    ],
    [
      new ApiError({ status: 502, code: 'SHIPPING_PROVIDER_ERROR', message: 'x' }),
      'Não foi possível gerar a etiqueta agora. Tente novamente.',
    ],
    [
      new ApiError({ status: 422, code: 'SHIPPING_LABEL_REJECTED', message: 'x' }),
      'O Melhor Envio recusou a etiqueta: Não foi possível gerar a etiqueta agora. Tente novamente.',
    ],
  ])('mostra a mensagem de cada falha da compra (%#)', async (error, message) => {
    serve(saleDetailWith());
    api.post.mockRejectedValueOnce(error);
    renderModal();

    await user().click(await screen.findByRole('button', { name: 'Gerar etiqueta' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(message);
  });

  it('CA10: com a compra em andamento, o botão fica em carregamento e não compra de novo', async () => {
    serve(saleDetailWith());
    api.post.mockReturnValue(new Promise(() => undefined));
    renderModal();
    const actor = user();

    await actor.click(await screen.findByRole('button', { name: 'Gerar etiqueta' }));
    const busy = await screen.findByRole('button', { name: 'Gerando etiqueta…' });
    await actor.click(busy);

    expect(busy).toBeDisabled();
    expect(api.post).toHaveBeenCalledTimes(1);
  });

  it('CA19: no pedido da Jadlog, só habilita com a agência escolhida e a leva na compra', async () => {
    serve(saleDetailWith({ shippingMethod: 'Jadlog .Package', requiresAgency: true }));
    api.post.mockResolvedValue({ ...generatedLabel, shippingMethod: 'Jadlog .Package' });
    renderModal();
    const actor = user();

    const agency = await screen.findByRole('combobox', { name: 'Agência de postagem' });
    expect(screen.getByRole('button', { name: 'Gerar etiqueta' })).toBeDisabled();
    await actor.selectOptions(agency, '102');
    await actor.click(screen.getByRole('button', { name: 'Gerar etiqueta' }));

    expect(api.post).toHaveBeenCalledWith('/sales/sale-1/shipping-label', { agencyId: '102' });
  });

  it('CA19: sem agência na cidade, avisa e não deixa confirmar', async () => {
    serve(saleDetailWith({ requiresAgency: true }));
    api.get.mockImplementation((url: string) =>
      Promise.resolve(url.endsWith('/agencies') ? [] : saleDetailWith({ requiresAgency: true })),
    );
    renderModal();

    expect(await screen.findByText(/Não há agência da Jadlog na cidade/)).toBeVisible();
    expect(screen.getByRole('button', { name: 'Gerar etiqueta' })).toBeDisabled();
  });

  it('avisa quando as agências não carregam', async () => {
    api.get.mockImplementation((url: string) =>
      url.endsWith('/agencies')
        ? Promise.reject(new Error('falhou'))
        : Promise.resolve(saleDetailWith({ requiresAgency: true })),
    );
    renderModal();

    expect(
      await screen.findByText(
        'Não foi possível carregar as agências agora. Tente de novo em instantes.',
      ),
    ).toBeVisible();
  });

  it('CA20: sem telefone do vendedor, avisa com o link para o Perfil e não deixa confirmar', async () => {
    serve(saleDetailWith({ senderMissing: ['phone'] }));
    renderModal();

    expect(
      await screen.findByText(/Para gerar a etiqueta, complete no seu Perfil: telefone\./),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Ir para o Perfil' })).toHaveAttribute(
      'href',
      '/profile',
    );
    expect(screen.getByRole('button', { name: 'Gerar etiqueta' })).toBeDisabled();
  });

  it('CA16: "Ver detalhes" mostra o pedido concluído só para leitura, com o código e a impressão', async () => {
    serve(saleDetailWith({ status: 'COMPLETED', trackingCode: 'PB246813579BR' }));
    renderModal('details', saleWith({ status: 'COMPLETED' }));

    expect(await screen.findByRole('heading', { name: 'Detalhes do pedido' })).toBeVisible();
    const modal = within(dialog());
    expect(modal.getByText('Pedido #PED-88241 • Entregue • Pagamento liberado')).toBeVisible();
    expect(modal.getByText('PB246813579BR • Correios SEDEX')).toBeVisible();
    expect(modal.getByText('Pagamento liberado')).toBeVisible();
    expect(modal.getByRole('button', { name: 'Imprimir etiqueta' })).toBeVisible();
    expect(modal.queryByRole('button', { name: 'Gerar etiqueta' })).toBeNull();
    await user().click(footerClose());
    expect(onClose).toHaveBeenCalled();
  });

  it('mostra o carregamento e o erro do pedido', async () => {
    api.get.mockRejectedValue(new Error('falhou'));
    renderModal('details', saleWith({ status: 'DELIVERED' }));

    expect(screen.getByText('Carregando o pedido…')).toBeVisible();
    expect(await screen.findByText('Não foi possível carregar o pedido.')).toBeVisible();
  });

  it('o pedido sem prazo restante mostra o prazo vencido, e "Cancelar" fecha o modal', async () => {
    serve(saleDetailWith());
    renderModal('generate', saleWith({ shipBy: null }));

    expect(await screen.findByText('Pedido #PED-88241 • prazo de envio vencido')).toBeVisible();
    await user().click(screen.getByRole('button', { name: 'Cancelar' }));
    expect(onClose).toHaveBeenCalled();
  });
});
