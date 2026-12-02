import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { listingsApi } from '../../listings.api';
import { conditions, sellerListingDetail } from '../../test/listingsFixtures';
import { EditListingModal } from './EditListingModal';

vi.mock('../../listings.api', () => ({
  listingsApi: {
    getMine: vi.fn(),
    update: vi.fn(),
    listConditions: vi.fn(),
    uploadPhoto: vi.fn(),
  },
}));

const onClose = vi.fn();
const onSaved = vi.fn();
const normalize = (text: string | null) => text?.replace(/\s/g, ' ');

function renderModal(focusQuantity = false) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <EditListingModal
        listingId="listing-1"
        focusQuantity={focusQuantity}
        onClose={onClose}
        onSaved={onSaved}
      />
    </QueryClientProvider>,
  );
}

const priceField = () => screen.findByLabelText('Preço de Venda (R$)');
const save = () => userEvent.click(screen.getByRole('button', { name: 'Salvar Alterações' }));

async function typePrice(price: string) {
  const field = await priceField();
  await userEvent.clear(field);
  if (price) await userEvent.type(field, price);
}

describe('EditListingModal', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingsApi.getMine).mockResolvedValue(sellerListingDetail());
    vi.mocked(listingsApi.listConditions).mockResolvedValue(conditions);
    vi.mocked(listingsApi.update).mockResolvedValue(sellerListingDetail({ price: '1790.00' }));
  });

  it('R3: abre com os dados atuais, a carta só para leitura e a última edição', async () => {
    renderModal();

    expect(await priceField()).toHaveValue('1.850,00');
    expect(screen.getByLabelText('Carta do catálogo')).toHaveAttribute('readonly');
    expect(screen.getByLabelText('Carta do catálogo')).toHaveValue(
      'Charizard VMAX Shiny - Destinos Brilhantes',
    );
    expect(screen.getByLabelText('Quantidade Disponível')).toHaveValue('2');
    expect(screen.getByLabelText('Descrição do Anúncio')).toHaveValue('Carta perfeita');
    expect(
      screen.getByText(/^Última edição: (hoje|ontem|\d{2}\/\d{2}\/\d{4}) às \d{2}:\d{2}$/),
    ).toBeInTheDocument();
  });

  it('CA2: muda o preço, mostra taxa e líquido e salva sem a carta', async () => {
    renderModal();
    await typePrice('1790,00');

    expect(normalize(screen.getByText(/R\$ 89,50/).textContent)).toContain('R$ 89,50');
    expect(normalize(screen.getByText(/R\$ 1\.700,50/).textContent)).toContain('R$ 1.700,50');
    await save();

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(vi.mocked(listingsApi.update).mock.calls[0]).toEqual([
      'listing-1',
      {
        conditionId: 'condition-1',
        price: '1790.00',
        availableQuantity: 2,
        description: 'Carta perfeita',
        photoUrls: ['https://cdn/frente.png', 'https://cdn/verso.png'],
      },
    ]);
  });

  it('R4: apagar a descrição envia o campo vazio, que a API grava como sem descrição', async () => {
    renderModal();
    await userEvent.clear(await screen.findByLabelText('Descrição do Anúncio'));
    await save();

    await waitFor(() => expect(onSaved).toHaveBeenCalled());
    expect(vi.mocked(listingsApi.update).mock.calls[0]?.[1]).toMatchObject({ description: '' });
  });

  it('CA3: preço vazio pede o preenchimento e nada é gravado', async () => {
    renderModal();
    await typePrice('');
    await save();

    expect(await screen.findByText('Preencha este campo')).toBeInTheDocument();
    expect(listingsApi.update).not.toHaveBeenCalled();
  });

  it('CA3: preço zero mostra o valor inválido', async () => {
    renderModal();
    await typePrice('0');
    await save();

    expect(
      await screen.findByText('Por favor, insira um valor válido maior que zero'),
    ).toBeInTheDocument();
  });

  it('CA21: as fotos atuais mostram "✓ Foto atual mantida" e Descartar fecha sem salvar', async () => {
    renderModal();
    await priceField();

    expect(screen.getAllByText('✓ Foto atual mantida')).toHaveLength(2);
    expect(screen.getAllByText('Clique para trocar a foto')).toHaveLength(2);
    await userEvent.click(screen.getByRole('button', { name: 'Descartar' }));

    expect(onClose).toHaveBeenCalled();
    expect(listingsApi.update).not.toHaveBeenCalled();
  });

  it('CA21: trocar a foto frontal deixa só a do verso como mantida', async () => {
    vi.mocked(listingsApi.uploadPhoto).mockResolvedValue({ key: 'k', url: 'https://cdn/nova.png' });
    renderModal();
    await priceField();

    const file = new File(['x'], 'nova.png', { type: 'image/png' });
    await userEvent.upload(screen.getByLabelText('Enviar Foto Frontal'), file);

    expect(await screen.findByText('Foto 1 Carregada')).toBeInTheDocument();
    expect(screen.getAllByText('✓ Foto atual mantida')).toHaveLength(1);
  });

  it('CA20: vindo de "Repor estoque", o foco fica na quantidade', async () => {
    renderModal(true);

    await waitFor(() => expect(screen.getByLabelText('Quantidade Disponível')).toHaveFocus());
  });

  it('mostra o erro da API no formulário', async () => {
    vi.mocked(listingsApi.update).mockRejectedValue(
      new ApiError({ status: 422, code: 'INVALID_LISTING_STATUS', message: 'Status inválido' }),
    );
    renderModal();
    await priceField();
    await save();

    expect(await screen.findByText('Status inválido')).toBeInTheDocument();
  });

  it('mostra o erro quando o anúncio não carrega e tenta de novo', async () => {
    vi.mocked(listingsApi.getMine).mockRejectedValue(new Error('falhou'));
    renderModal();

    expect(await screen.findByText('Não foi possível carregar o anúncio')).toBeInTheDocument();
    vi.mocked(listingsApi.getMine).mockResolvedValue(sellerListingDetail());
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(await priceField()).toHaveValue('1.850,00');
  });

  it('anúncio sem álbum, sem condição e sem descrição abre com os campos vazios', async () => {
    vi.mocked(listingsApi.getMine).mockResolvedValue(
      sellerListingDetail({
        card: { id: 'c', name: 'Mox Diamond', frontImageUrl: null, album: null },
        condition: null,
        description: null,
      }),
    );
    renderModal();

    expect(await screen.findByLabelText('Carta do catálogo')).toHaveValue('Mox Diamond');
    expect(screen.getByLabelText('Descrição do Anúncio')).toHaveValue('');
    await save();
    expect(await screen.findByText('Preencha este campo')).toBeInTheDocument();
  });
});
