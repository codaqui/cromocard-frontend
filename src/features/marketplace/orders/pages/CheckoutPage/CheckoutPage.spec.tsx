import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { Checkout } from '../../checkout.types';
import { checkout, LISTING_ID, options, order } from '../../test/checkoutFixtures';
import { CheckoutPage } from './CheckoutPage';

const api = vi.hoisted(() => ({ get: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

const assign = vi.fn();
const noShipping = new ApiError({ status: 422, code: 'NO_SHIPPING_AVAILABLE', message: 'x' });

function withCheckout(
  data: Checkout = checkout,
  quote: (addressId: string) => Promise<unknown> = () => Promise.resolve(options),
) {
  api.get.mockResolvedValue(data);
  api.post.mockImplementation((url: string, body?: { addressId?: string }) => {
    if (url.endsWith('/shipping-quotes')) return quote(body?.addressId ?? '');
    return Promise.resolve({
      order: order('AWAITING_PAYMENT'),
      checkoutUrl: 'https://checkout.stripe.test/s',
    });
  });
}

function renderPage() {
  return renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: `/anuncios/${LISTING_ID}/checkout`,
    routes: [
      { path: '/anuncios/:id/checkout', element: <CheckoutPage /> },
      { path: '/anuncios/:id', element: <p>Detalhe do anúncio</p> },
    ],
  });
}

async function openAddressModal() {
  await userEvent.click(await screen.findByRole('button', { name: '+ Cadastrar novo endereço' }));
  return screen.getByRole('dialog', { name: 'Novo endereço' });
}

async function fillAddress(dialog: HTMLElement, fields: Record<string, string>) {
  for (const [label, value] of Object.entries(fields)) {
    await userEvent.type(within(dialog).getByLabelText(label), value);
  }
}

const fullAddress = {
  'Nome do endereço': 'Studio Campinas',
  CEP: '13010000',
  Rua: 'Rua das Flores',
  Número: '45',
  'Complemento (opcional)': 'Sala 2',
  Bairro: 'Centro',
  Cidade: 'Campinas',
  UF: 'SP',
};

const addressPosts = () => api.post.mock.calls.filter(([url]) => url === '/me/addresses');

const summary = () => screen.getByRole('complementary', { name: 'Resumo' });
const payButton = () => screen.getByRole('button', { name: 'Ir para o pagamento' });

describe('CheckoutPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.stubGlobal('location', { ...window.location, assign });
    withCheckout();
  });

  afterEach(() => vi.unstubAllGlobals());

  it('CA1: mostra a carta, o vendedor, os endereços com o principal escolhido e as opções de frete', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { level: 1, name: 'Checkout' })).toBeVisible();
    expect(screen.getByRole('radio', { name: /Apartamento Bela Vista/ })).toBeChecked();
    expect(await screen.findByRole('radio', { name: /Correios SEDEX/ })).not.toBeChecked();
    expect(screen.getByText('Entrega em até 2 dias úteis')).toBeVisible();
    expect(within(summary()).getByText('tiago_trocas')).toBeVisible();
    expect(within(summary()).getAllByText('R$ 1.750,00')).toHaveLength(2);
    expect(payButton()).toBeDisabled();
  });

  it('CA1: ao escolher o frete, o resumo mostra carta, frete e total', async () => {
    renderPage();

    await userEvent.click(await screen.findByRole('radio', { name: /Correios SEDEX/ }));

    expect(within(summary()).getByText('R$ 38,40')).toBeVisible();
    expect(within(summary()).getByText('R$ 1.788,40')).toBeVisible();
    expect(payButton()).toBeEnabled();
  });

  it('CA15: enquanto a cotação não responde, o bloco do frete mostra o carregamento', async () => {
    withCheckout(checkout, () => new Promise(() => undefined));
    renderPage();

    expect(await screen.findByText('Calculando o frete…')).toBeVisible();
    expect(payButton()).toBeDisabled();
  });

  it('CA10: endereço sem frete mostra o aviso com o CEP, o frete "—" e não segue', async () => {
    withCheckout(checkout, (addressId) =>
      addressId === 'sitio' ? Promise.reject(noShipping) : Promise.resolve(options),
    );
    renderPage();

    await userEvent.click(await screen.findByRole('radio', { name: /Sítio/ }));

    expect(await screen.findByText('Não há frete disponível para o CEP 69900-000.')).toBeVisible();
    expect(
      screen.getByText('Escolha um endereço com frete disponível para continuar.'),
    ).toBeVisible();
    expect(within(summary()).getByText('—')).toBeVisible();
    expect(payButton()).toBeDisabled();
  });

  it.each([
    [
      'SHIPPING_PROVIDER_ERROR',
      'Não foi possível calcular o frete agora. Tente novamente em instantes.',
      'CA23',
    ],
    [
      'SELLER_WITHOUT_ADDRESS',
      'Este vendedor ainda não pode enviar cartas. Escolha outro anúncio desta carta.',
      'CA26',
    ],
  ])('%s: mostra o aviso próprio e não segue para o pagamento', async (code, message) => {
    withCheckout(checkout, () => Promise.reject(new ApiError({ status: 502, code, message: 'x' })));
    renderPage();

    expect(await screen.findByText(message)).toBeVisible();
    expect(screen.queryByText(/Não há frete disponível/)).not.toBeInTheDocument();
    expect(payButton()).toBeDisabled();
  });

  it('CA5: sem CPF, "Ir para o pagamento" mostra o erro no campo e não cria o pedido', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: /Correios SEDEX/ }));

    await userEvent.click(payButton());

    expect(screen.getByText('Informe o CPF.')).toBeVisible();
    expect(api.post).not.toHaveBeenCalledWith('/orders', expect.anything());
  });

  it('CA2: com CPF e frete, cria o pedido e vai para a página da Stripe', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: /Correios SEDEX/ }));
    await userEvent.type(screen.getByRole('textbox', { name: 'CPF do comprador' }), '52998224725');

    await userEvent.click(payButton());

    expect(screen.getByRole('textbox', { name: 'CPF do comprador' })).toHaveValue('529.982.247-25');
    expect(api.post).toHaveBeenCalledWith('/orders', {
      listingId: LISTING_ID,
      addressId: 'casa',
      shippingServiceId: '2',
      cpf: '529.982.247-25',
    });
    await vi.waitFor(() => expect(assign).toHaveBeenCalledWith('https://checkout.stripe.test/s'));
  });

  it('CA5: com CPF no cadastro, o bloco do CPF some e o frete vira o passo 2', async () => {
    withCheckout({ ...checkout, cpfRequired: false });
    renderPage();

    expect(await screen.findByRole('heading', { name: '2. Frete' })).toBeVisible();
    expect(screen.queryByText('CPF do comprador')).not.toBeInTheDocument();
  });

  it('CA27: CPF de outra conta (409 CPF_TAKEN) mostra o texto da spec no campo', async () => {
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: /Correios SEDEX/ }));
    await userEvent.type(screen.getByRole('textbox', { name: 'CPF do comprador' }), '52998224725');
    const message = 'Já existe um usuário cadastrado com este CPF';
    api.post.mockRejectedValueOnce(
      new ApiError({
        status: 409,
        code: 'CPF_TAKEN',
        message,
        details: [{ field: 'cpf', message }],
      }),
    );

    await userEvent.click(payButton());

    expect(await screen.findByText('Este CPF já está em uso em outra conta.')).toBeVisible();
    expect(screen.queryByText(message)).not.toBeInTheDocument();
  });

  it('CA9: se a carta esgotou antes do pagamento, volta ao anúncio', async () => {
    withCheckout({ ...checkout, cpfRequired: false });
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: /Correios PAC/ }));
    api.post.mockRejectedValueOnce(
      new ApiError({ status: 422, code: 'LISTING_UNAVAILABLE', message: 'x' }),
    );

    await userEvent.click(payButton());

    expect(await screen.findByText('Detalhe do anúncio')).toBeVisible();
  });

  it('R17: outro erro ao criar o pedido mostra o aviso no resumo', async () => {
    withCheckout({ ...checkout, cpfRequired: false });
    renderPage();
    await userEvent.click(await screen.findByRole('radio', { name: /Correios PAC/ }));
    api.post.mockRejectedValueOnce(
      new ApiError({ status: 502, code: 'PAYMENT_PROVIDER_ERROR', message: 'x' }),
    );

    await userEvent.click(payButton());

    expect(
      await screen.findByText('Não foi possível abrir o pagamento. Tente novamente.'),
    ).toBeVisible();
  });

  it('CA8: anúncio que não pode ser comprado mostra que a carta não está disponível', async () => {
    api.get.mockRejectedValue(new ApiError({ status: 422, code: 'OWN_LISTING', message: 'x' }));
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Esta carta não está mais disponível.' }),
    ).toBeVisible();
    expect(
      screen.getByText('O anúncio esgotou, foi pausado ou não pode ser comprado por você.'),
    ).toBeVisible();
    expect(screen.getByRole('link', { name: 'Voltar ao anúncio' })).toBeVisible();
  });

  it('CA8: anúncio que não existe (404) também mostra que a carta não está disponível', async () => {
    api.get.mockRejectedValue(
      new ApiError({ status: 404, code: 'LISTING_NOT_FOUND', message: 'x' }),
    );
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Esta carta não está mais disponível.' }),
    ).toBeVisible();
  });

  it('falha ao carregar o checkout mostra o erro, e não que a carta esgotou', async () => {
    api.get.mockRejectedValue(new ApiError({ status: 500, code: 'INTERNAL', message: 'x' }));
    renderPage();

    expect(
      await screen.findByText(
        'Não foi possível carregar o checkout. Tente novamente em instantes.',
      ),
    ).toBeVisible();
    expect(screen.queryByText('Esta carta não está mais disponível.')).not.toBeInTheDocument();
  });

  it('CA25: cadastra um endereço novo no modal, que já vem escolhido e é cotado', async () => {
    withCheckout({ ...checkout, addresses: [], defaultAddressId: null });
    const created = {
      ...checkout.addresses[0],
      id: 'novo',
      label: 'Studio Campinas',
      zipCode: '13010-000',
    };
    renderPage();
    expect(
      await screen.findAllByText('Cadastre um endereço para ver as opções de frete.'),
    ).toHaveLength(2);
    api.post.mockImplementation((url: string) =>
      Promise.resolve(url === '/me/addresses' ? created : options),
    );
    api.get.mockResolvedValue({ ...checkout, addresses: [created], defaultAddressId: 'novo' });

    await userEvent.click(screen.getByRole('button', { name: '+ Cadastrar novo endereço' }));
    const dialog = screen.getByRole('dialog', { name: 'Novo endereço' });
    await userEvent.type(within(dialog).getByLabelText('Nome do endereço'), 'Studio Campinas');
    await userEvent.type(within(dialog).getByLabelText('CEP'), '13010000');
    await userEvent.type(within(dialog).getByLabelText('Rua'), 'Rua das Flores');
    await userEvent.type(within(dialog).getByLabelText('Número'), '45');
    await userEvent.type(within(dialog).getByLabelText('Bairro'), 'Centro');
    await userEvent.type(within(dialog).getByLabelText('Cidade'), 'Campinas');
    await userEvent.type(within(dialog).getByLabelText('UF'), 'SP');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar endereço' }));

    expect(await screen.findByRole('radio', { name: /Studio Campinas/ })).toBeChecked();
    expect(api.post).toHaveBeenCalledWith('/listings/' + LISTING_ID + '/shipping-quotes', {
      addressId: 'novo',
    });
  });

  it('CA25: campo obrigatório vazio ou CEP inválido mostra o erro e nada é gravado', async () => {
    renderPage();
    const dialog = await openAddressModal();
    await fillAddress(dialog, { CEP: '1301' });

    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar endereço' }));

    expect(await within(dialog).findByText('CEP inválido.')).toBeVisible();
    expect(within(dialog).getAllByText('Campo obrigatório.').length).toBeGreaterThan(0);
    expect(addressPosts()).toHaveLength(0);
  });

  it('CA25: envia o complemento e, se a API falhar, avisa no modal sem fechar', async () => {
    renderPage();
    const dialog = await openAddressModal();
    api.post.mockRejectedValue(new ApiError({ status: 500, code: 'INTERNAL', message: 'x' }));
    await fillAddress(dialog, fullAddress);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar endereço' }));

    expect(
      await within(dialog).findByText('Não foi possível salvar o endereço. Tente novamente.'),
    ).toBeVisible();
    expect(addressPosts()[0]?.[1]).toMatchObject({ complement: 'Sala 2', zipCode: '13010000' });
  });

  it('CA25: o erro de validação da API vai para o campo', async () => {
    renderPage();
    const dialog = await openAddressModal();
    api.post.mockRejectedValue(
      new ApiError({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'x',
        details: [{ field: 'zipCode', message: 'CEP não encontrado.' }],
      }),
    );
    await fillAddress(dialog, fullAddress);

    await userEvent.click(within(dialog).getByRole('button', { name: 'Salvar endereço' }));

    expect(await within(dialog).findByText('CEP não encontrado.')).toBeVisible();
    expect(
      within(dialog).queryByText('Não foi possível salvar o endereço. Tente novamente.'),
    ).not.toBeInTheDocument();
  });

  it('CA25: enquanto salva, o botão fica desabilitado e um segundo clique não grava de novo', async () => {
    renderPage();
    const dialog = await openAddressModal();
    api.post.mockReturnValue(new Promise(() => undefined));
    await fillAddress(dialog, fullAddress);
    const save = within(dialog).getByRole('button', { name: 'Salvar endereço' });

    await userEvent.click(save);
    await userEvent.click(save);

    expect(save).toBeDisabled();
    expect(addressPosts()).toHaveLength(1);
  });
});
