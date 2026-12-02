import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { exploreApi } from '../../explore.api';
import type { PublicSeller } from '../../explore.types';
import { SellerFilter } from './SellerFilter';

vi.mock('../../explore.api', () => ({ exploreApi: { sellers: vi.fn() } }));

const seller = (username: string, overrides: Partial<PublicSeller> = {}): PublicSeller => ({
  id: `id-${username}`,
  username,
  avatarUrl: null,
  location: { city: 'São Paulo', state: 'SP' },
  activeListingsCount: 12,
  ...overrides,
});

const pageOf = (data: PublicSeller[]) => ({
  data,
  meta: { page: 1, pageSize: 8, total: data.length, totalPages: 1 },
});

function renderFilter(sellerName?: string) {
  const onSelect = vi.fn();
  render(
    <QueryClientProvider
      client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}
    >
      <SellerFilter sellerName={sellerName} onSelect={onSelect} />
    </QueryClientProvider>,
  );
  return { onSelect };
}

async function openAndSearch(term: string) {
  await userEvent.click(screen.getByRole('button', { name: /Vendedor:/ }));
  await userEvent.type(screen.getByLabelText('Buscar vendedor'), term);
}

describe('SellerFilter', () => {
  beforeEach(() => vi.clearAllMocks());

  it('CA6: mostra "Vendedor: Todos" sem vendedor escolhido', () => {
    renderFilter();
    expect(screen.getByRole('button', { name: /Vendedor:\s*Todos/ })).toBeInTheDocument();
  });

  it('CA9: mostra o nome do vendedor escolhido no botão', () => {
    renderFilter('tiago_trocas');
    expect(screen.getByRole('button', { name: /Vendedor:\s*tiago_trocas/ })).toBeInTheDocument();
  });

  it('CA1: lista os vendedores com a cidade e os anúncios ativos, e escolhe um', async () => {
    vi.mocked(exploreApi.sellers).mockResolvedValue(
      pageOf([
        seller('tiago_trocas'),
        seller('tiagocards', { location: null, activeListingsCount: 1 }),
      ]),
    );
    const { onSelect } = renderFilter();

    await openAndSearch('tiago');

    expect(await screen.findByText('São Paulo - SP • 12 anúncios ativos')).toBeInTheDocument();
    expect(screen.getByText('1 anúncio ativo')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: /tiago_trocas/ }));
    expect(onSelect).toHaveBeenCalledWith({
      sellerId: 'id-tiago_trocas',
      sellerName: 'tiago_trocas',
    });
    expect(screen.queryByLabelText('Buscar vendedor')).not.toBeInTheDocument();
  });

  it('CA5: mostra a foto do vendedor quando ele tem uma e as iniciais quando não tem', async () => {
    vi.mocked(exploreApi.sellers).mockResolvedValue(
      pageOf([
        seller('tiago_trocas', { avatarUrl: 'https://cdn/tiago.png' }),
        seller('tiagocards'),
      ]),
    );
    renderFilter();

    await openAndSearch('tiago');

    const withPhoto = await screen.findByRole('button', { name: /tiago_trocas/ });
    expect(withPhoto.querySelector('img')).toHaveAttribute('src', 'https://cdn/tiago.png');
    expect(screen.getByRole('button', { name: /tiagocards/ })).toHaveTextContent(/^TI/);
  });

  it('R3: avisa quando a busca de vendedores falha', async () => {
    vi.mocked(exploreApi.sellers).mockRejectedValue(new Error('falha de rede'));
    renderFilter();

    await openAndSearch('tiago');

    expect(await screen.findByRole('alert')).toHaveTextContent('Algo deu errado');
  });

  it('CA10: com um vendedor só, o filtro espera o clique para aplicar', async () => {
    vi.mocked(exploreApi.sellers).mockResolvedValue(pageOf([seller('trocas_br')]));
    const { onSelect } = renderFilter();

    await openAndSearch('trocas');

    expect(await screen.findByRole('button', { name: /trocas_br/ })).toBeInTheDocument();
    expect(onSelect).not.toHaveBeenCalled();
  });

  it('CA2: sem vendedor encontrado mostra "Nenhum vendedor encontrado."', async () => {
    vi.mocked(exploreApi.sellers).mockResolvedValue(pageOf([]));
    renderFilter();

    await openAndSearch('zzz');

    expect(await screen.findByText('Nenhum vendedor encontrado.')).toBeInTheDocument();
  });

  it('R3: com menos de 2 letras não busca', async () => {
    renderFilter();

    await openAndSearch('t');

    expect(exploreApi.sellers).not.toHaveBeenCalled();
  });

  it('R2: Esc fecha a busca', async () => {
    renderFilter();
    await userEvent.click(screen.getByRole('button', { name: /Vendedor:/ }));

    await userEvent.keyboard('{Escape}');

    expect(screen.queryByLabelText('Buscar vendedor')).not.toBeInTheDocument();
  });
});
