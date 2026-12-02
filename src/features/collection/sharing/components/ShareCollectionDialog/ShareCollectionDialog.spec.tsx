import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { downloadFile } from '@/lib/download-file';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { CollectionSharing } from '../../sharing.types';
import { ShareCollectionDialog } from './ShareCollectionDialog';

const api = vi.hoisted(() => ({
  getSummary: vi.fn(),
  listMyAlbums: vi.fn(),
  updatePrivacy: vi.fn(),
  getSharing: vi.fn(),
  generateShareLink: vi.fn(),
}));

vi.mock('@/features/collection/collection.api', () => ({
  collectionApi: {
    getSummary: api.getSummary,
    listMyAlbums: api.listMyAlbums,
    updatePrivacy: api.updatePrivacy,
  },
}));

vi.mock('../../sharing.api', () => ({
  sharingApi: {
    getSharing: api.getSharing,
    generateShareLink: api.generateShareLink,
  },
}));

vi.mock('@/lib/download-file', () => ({ downloadFile: vi.fn() }));

const SUMMARY = {
  collector: { firstName: 'Gabriel', memberSince: '2026-10-01' },
  activeAlbums: 4,
  averageProgress: 72,
  cards: { total: 264, owned: 184, missing: 80, extraCopies: 28 },
  ownedLast7Days: 0,
  estimatedValue: { amount: '0.00', variationPercent: null },
  featuredAlbum: null,
};

const ALBUMS = [
  { albumId: 'copa', title: 'Copa do Mundo 2026', progressPercentage: 82.4 },
  { albumId: 'destinos', title: 'Destinos Brilhantes', progressPercentage: 60 },
];

const PUBLIC: CollectionSharing = { isPublic: true, shareLink: null, username: 'gabriel12' };
const SHARE_URL = `${window.location.origin}/u/gabriel12`;
const onClose = vi.fn();

function givenSharing(sharing: Partial<CollectionSharing>) {
  api.getSharing.mockResolvedValue({ ...PUBLIC, ...sharing });
}

function renderDialog() {
  renderWithProviders({
    routes: [{ path: '/', element: <ShareCollectionDialog open onClose={onClose} /> }],
    initialPath: '/',
    user: { id: 'user-1', role: 'CUSTOMER' },
  });
}

const button = (name: string) => screen.getByRole('button', { name });
const linkField = () => screen.findByRole('textbox', { name: 'Link público da coleção' });
const networks = () => ['WhatsApp', 'X', 'Facebook'].map(button);

beforeEach(() => {
  vi.clearAllMocks();
  api.getSummary.mockResolvedValue(SUMMARY);
  api.listMyAlbums.mockResolvedValue(ALBUMS);
  givenSharing({});
  api.generateShareLink.mockResolvedValue({ ...PUBLIC, shareLink: 'gabriel12' });
});

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

describe('ShareCollectionDialog', () => {
  it('CA1: com a coleção pública, mostra o resumo, o link e as redes, e grava o link', async () => {
    renderDialog();

    expect(await linkField()).toHaveValue(`${window.location.host}/u/gabriel12`);
    expect(screen.getByText('Coleção de @gabriel12')).toBeInTheDocument();
    expect(screen.getByText('4 álbuns • 184 cartas • 28 repetidas')).toBeInTheDocument();
    expect(
      screen.getByText('Copa do Mundo 2026 82% • Destinos Brilhantes 60%'),
    ).toBeInTheDocument();
    networks().forEach((network) => expect(network).toBeEnabled());
    await waitFor(() => expect(api.generateShareLink).toHaveBeenCalledTimes(1));
  });

  it('CA2: com o link já gravado, abre o mesmo link sem gravar de novo', async () => {
    givenSharing({ shareLink: 'gabriel12' });
    renderDialog();

    expect(await linkField()).toHaveValue(`${window.location.host}/u/gabriel12`);
    expect(api.generateShareLink).not.toHaveBeenCalled();
  });

  it('CA3: "Copiar link" põe o link na área de transferência e mostra "Link copiado" por 2 segundos', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const user = userEvent.setup({ advanceTimers: (ms) => vi.advanceTimersByTime(ms) });
    renderDialog();
    await linkField();

    await user.click(button('Copiar link'));

    expect(await navigator.clipboard.readText()).toBe(SHARE_URL);
    expect(button('Link copiado')).toBeInTheDocument();
    await act(async () => {
      await vi.advanceTimersByTimeAsync(2000);
    });
    expect(button('Copiar link')).toBeInTheDocument();
  });

  it('R7: se o navegador recusar a cópia, avisa que não copiou', async () => {
    const user = userEvent.setup();
    vi.spyOn(navigator.clipboard, 'writeText').mockRejectedValue(new Error('negado'));
    renderDialog();
    await linkField();

    await user.click(button('Copiar link'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível copiar o link.');
  });

  it('CA4: "WhatsApp" abre o compartilhamento do WhatsApp com o link já preenchido numa nova aba', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    renderDialog();
    await linkField();

    await userEvent.click(button('WhatsApp'));

    const [url, target] = open.mock.calls[0] ?? [];
    expect(new URL(String(url)).searchParams.get('text')).toBe(SHARE_URL);
    expect(String(url)).toMatch(/^https:\/\/wa\.me\//);
    expect(target).toBe('_blank');
  });

  it('CA5: com a coleção privada, avisa e deixa o link e as redes desabilitados', async () => {
    givenSharing({ isPublic: false });
    renderDialog();

    expect(await linkField()).toBeDisabled();
    expect(screen.getByText('Ligue Coleção pública para compartilhar')).toBeInTheDocument();
    expect(button('Copiar link')).toBeDisabled();
    networks().forEach((network) => expect(network).toBeDisabled());
    expect(screen.getByRole('switch', { name: 'Coleção pública' })).not.toBeChecked();
    expect(api.generateShareLink).not.toHaveBeenCalled();
  });

  it('CA12: ligar "Coleção pública" libera o link e as redes e grava o link', async () => {
    givenSharing({ isPublic: false });
    api.updatePrivacy.mockResolvedValue({ isPublic: true });
    renderDialog();
    await linkField();

    await userEvent.click(screen.getByRole('switch', { name: 'Coleção pública' }));

    expect(api.updatePrivacy.mock.calls[0]?.[0]).toEqual({ isPublic: true });
    await waitFor(() => expect(button('WhatsApp')).toBeEnabled());
    expect(screen.getByRole('switch', { name: 'Coleção pública' })).toBeChecked();
    await waitFor(() => expect(api.generateShareLink).toHaveBeenCalledTimes(1));
  });

  it('R10: se a API recusar a mudança da coleção pública, mostra a mensagem dela', async () => {
    api.updatePrivacy.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'Não foi possível salvar.' }),
    );
    givenSharing({ shareLink: 'gabriel12' });
    renderDialog();
    await linkField();

    await userEvent.click(screen.getByRole('switch', { name: 'Coleção pública' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível salvar.');
  });

  it('CA13: sem nome de usuário, pede para defini-lo no Perfil, sem link', async () => {
    givenSharing({ username: null });
    renderDialog();

    expect(
      await screen.findByText('Defina um nome de usuário no Perfil para compartilhar sua coleção.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ir para o Perfil' })).toHaveAttribute(
      'href',
      '/profile',
    );
    expect(screen.getByText('Sua coleção')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Link público da coleção' })).toBeNull();
    expect(screen.queryByRole('button', { name: 'WhatsApp' })).toBeNull();
    expect(api.generateShareLink).not.toHaveBeenCalled();
  });

  it('CA8: com a API fora do ar, mostra a mensagem de erro', async () => {
    api.getSharing.mockRejectedValue(
      new ApiError({ status: 503, code: 'UNAVAILABLE', message: 'Serviço indisponível.' }),
    );
    renderDialog();

    expect(await screen.findByText('Serviço indisponível.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Link público da coleção' })).toBeNull();
  });

  it('R13: "Baixar imagem" gera o PNG do resumo e baixa colecao-gabriel12.png', async () => {
    const context = {
      font: '',
      fillStyle: '',
      measureText: (text: string) => ({ width: text.length * 12 }),
      fillText: vi.fn(),
      fillRect: vi.fn(),
      beginPath: vi.fn(),
      arc: vi.fn(),
      fill: vi.fn(),
      canvas: { height: 222 },
    };
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
      context as unknown as CanvasRenderingContext2D,
    );
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) =>
      callback(new Blob(['png'])),
    );
    renderDialog();
    await linkField();

    await userEvent.click(button('Baixar imagem'));

    await waitFor(() =>
      expect(vi.mocked(downloadFile)).toHaveBeenCalledWith(
        expect.any(Blob),
        'colecao-gabriel12.png',
      ),
    );
    expect(context.fillText).toHaveBeenCalledWith(
      '4 álbuns • 184 cartas • 28 repetidas',
      expect.any(Number),
      expect.any(Number),
    );
  });

  it('R13: sem canvas no navegador, avisa que não gerou a imagem', async () => {
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(null);
    renderDialog();
    await linkField();

    await userEvent.click(button('Baixar imagem'));

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível gerar a imagem.');
  });

  it('"Fechar" fecha o modal', async () => {
    renderDialog();
    await linkField();

    await userEvent.click(screen.getAllByRole('button', { name: 'Fechar' }).at(-1)!);

    expect(onClose).toHaveBeenCalled();
  });
});
