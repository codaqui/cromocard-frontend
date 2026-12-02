import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { albumShareApi } from '../../album-share.api';
import { COPA_SHARE } from '../../album-share.fixtures';
import { downloadShareImage } from '../../album-share.image';
import type { AlbumShare } from '../../album-share.types';
import { ShareProgressModal } from './ShareProgressModal';

vi.mock('../../album-share.api', () => ({
  albumShareApi: { get: vi.fn(), setShowMissing: vi.fn(), shared: vi.fn() },
}));

vi.mock('../../album-share.image', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  downloadShareImage: vi.fn(() => Promise.resolve()),
}));

const api = vi.mocked(albumShareApi);
const LINK = `${window.location.origin}/u/elisa.raras/albuns/copa`;
const writeText = vi.fn<(text: string) => Promise<void>>();
let saved: AlbumShare;

function renderModal(onClose = vi.fn()) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryClientProvider>
  );
  const user = userEvent.setup();
  Object.defineProperty(navigator, 'clipboard', { value: { writeText }, configurable: true });
  const view = render(<ShareProgressModal open albumId="copa" onClose={onClose} />, { wrapper });
  return { ...view, onClose, user };
}

const NAME = 'COMPARTILHAR PROGRESSO DO ÁLBUM';

async function dialog() {
  await screen.findByRole('article', { name: 'Copa do Mundo 2026' });
  return screen.getByRole('dialog', { name: NAME });
}

beforeEach(() => {
  vi.clearAllMocks();
  saved = COPA_SHARE;
  api.get.mockImplementation(() => Promise.resolve(saved));
  api.setShowMissing.mockImplementation((_albumId, showMissingOnShare) => {
    saved = { ...saved, showMissingOnShare };
    return Promise.resolve(saved);
  });
  writeText.mockResolvedValue();
  Object.defineProperty(navigator, 'share', { value: undefined, configurable: true });
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ShareProgressModal', () => {
  it('CA1: abre com os textos do frame, o cartão do álbum e o link público', async () => {
    renderModal();

    const modal = within(await dialog());
    expect(
      modal.getByText('Mostre o andamento da sua coleção para a comunidade'),
    ).toBeInTheDocument();
    expect(modal.getByRole('article', { name: 'Copa do Mundo 2026' })).toBeInTheDocument();
    expect(modal.getByRole('textbox', { name: 'Link público do álbum' })).toHaveValue(
      LINK.replace(/^https?:\/\//, ''),
    );
    expect(
      modal.getByText('Qualquer pessoa com o link vê o progresso do álbum.'),
    ).toBeInTheDocument();
    expect(api.get).toHaveBeenCalledWith('copa');
  });

  it('CA2: "Copiar Link" copia o link e troca para "Link copiado"', async () => {
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Copiar Link' }));

    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(modal.getByRole('button', { name: 'Link copiado' })).toBeInTheDocument();
  });

  it('R6: se a cópia falhar, avisa', async () => {
    writeText.mockRejectedValue(new Error('negado'));
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Copiar Link' }));

    expect(modal.getByRole('alert')).toHaveTextContent('Não foi possível copiar o link.');
  });

  it('CA3: "Compartilhar Link Público" abre o compartilhamento do navegador com o link', async () => {
    const share = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Compartilhar Link Público' }));

    expect(share).toHaveBeenCalledWith({ title: 'Copa do Mundo 2026', url: LINK });
    expect(writeText).not.toHaveBeenCalled();
  });

  it('CA3: sem compartilhamento no navegador, copia o link com "Link copiado"', async () => {
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Compartilhar Link Público' }));

    expect(writeText).toHaveBeenCalledWith(LINK);
    expect(modal.getAllByRole('button', { name: 'Link copiado' })).toHaveLength(1);
  });

  it('R6: sem compartilhamento e sem cópia, avisa no rodapé', async () => {
    writeText.mockRejectedValue(new Error('negado'));
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Compartilhar Link Público' }));

    expect(modal.getByRole('alert')).toHaveTextContent('Não foi possível copiar o link.');
  });

  it('CA3: WhatsApp, X e Facebook abrem a rede numa nova aba com o link', async () => {
    const open = vi.spyOn(window, 'open').mockReturnValue(null);
    const { user } = renderModal();
    const networks = within(
      within(await dialog()).getByRole('group', { name: 'Compartilhar nas redes' }),
    );

    await user.click(networks.getByRole('button', { name: 'WhatsApp' }));
    await user.click(networks.getByRole('button', { name: 'X' }));
    await user.click(networks.getByRole('button', { name: 'Facebook' }));

    const encoded = encodeURIComponent(LINK);
    expect(open.mock.calls).toEqual([
      [`https://wa.me/?text=${encoded}`, '_blank', 'noopener,noreferrer'],
      [`https://twitter.com/intent/tweet?url=${encoded}`, '_blank', 'noopener,noreferrer'],
      [`https://www.facebook.com/sharer/sharer.php?u=${encoded}`, '_blank', 'noopener,noreferrer'],
    ]);
  });

  it('R12: "Baixar imagem" gera o PNG do cartão com o nome do álbum', async () => {
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Baixar imagem' }));

    const [snapshot, , fileName] = vi.mocked(downloadShareImage).mock.calls[0]!;
    expect(snapshot.title).toBe('Copa do Mundo 2026');
    expect(fileName).toBe('progresso-copa-do-mundo-2026.png');
  });

  it('R12: se a imagem falhar, avisa', async () => {
    vi.mocked(downloadShareImage).mockRejectedValueOnce(new Error('canvas'));
    const { user } = renderModal();
    const modal = within(await dialog());

    await user.click(modal.getByRole('button', { name: 'Baixar imagem' }));

    expect(await modal.findByRole('alert')).toHaveTextContent('Não foi possível gerar a imagem.');
  });

  it('CA7: desligar a opção grava na hora e ela continua desligada ao abrir de novo', async () => {
    const { user, rerender } = renderModal();
    const modal = within(await dialog());
    const option = modal.getByRole('switch', {
      name: 'Mostrar as cartas faltantes na página do link',
    });

    expect(option).toBeChecked();
    expect(
      modal.getByText('Lista as 10 cartas que faltam para completar o álbum.'),
    ).toBeInTheDocument();
    await user.click(option);

    expect(option).not.toBeChecked();
    expect(api.setShowMissing).toHaveBeenCalledWith('copa', false);
    expect(modal.getByText('Salvo automaticamente')).toBeInTheDocument();
    rerender(<ShareProgressModal open={false} albumId="copa" onClose={vi.fn()} />);
    rerender(<ShareProgressModal open albumId="copa" onClose={vi.fn()} />);
    expect(await screen.findByRole('switch', { name: /Mostrar as cartas/ })).not.toBeChecked();
  });

  it('R8: se a gravação falhar, a opção volta e o modal avisa', async () => {
    api.setShowMissing.mockRejectedValue(new Error('offline'));
    const { user } = renderModal();
    const modal = within(await dialog());
    const option = modal.getByRole('switch', { name: /Mostrar as cartas/ });

    await user.click(option);

    expect(await modal.findByRole('alert')).toHaveTextContent('Não foi possível salvar.');
    expect(option).toBeChecked();
  });

  it('CA8: "Fechar" e "✕" fecham o modal', async () => {
    const { user, onClose } = renderModal();
    const modal = within(await dialog());

    const [closeIcon, closeButton] = modal.getAllByRole('button', { name: 'Fechar' });
    await user.click(closeIcon!);
    await user.click(closeButton!);

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('CA13: com a coleção privada, o link, o QR, as redes e a imagem ficam desabilitados', async () => {
    saved = { ...COPA_SHARE, collectionPublic: false };
    renderModal();
    const modal = within(await dialog());

    expect(modal.getByRole('status')).toHaveTextContent('Ligue Coleção pública para compartilhar');
    expect(modal.getByRole('link', { name: 'Ir para Configurações' })).toHaveAttribute(
      'href',
      '/configuracoes',
    );
    expect(modal.getByRole('textbox', { name: 'Link público do álbum' })).toHaveValue('');
    for (const name of [
      'Copiar Link',
      'Ampliar QR',
      'WhatsApp',
      'X',
      'Facebook',
      'Baixar imagem',
      'Compartilhar Link Público',
    ]) {
      expect(modal.getByRole('button', { name })).toBeDisabled();
    }
  });

  it('R16: sem nome de usuário, pede para defini-lo no Perfil', async () => {
    saved = { ...COPA_SHARE, username: null };
    renderModal();
    const modal = within(await dialog());

    expect(modal.getByRole('status')).toHaveTextContent(
      'Defina um nome de usuário no Perfil para compartilhar',
    );
    expect(modal.getByRole('link', { name: 'Ir para o Perfil' })).toHaveAttribute(
      'href',
      '/profile',
    );
    expect(modal.getByRole('button', { name: 'Copiar Link' })).toBeDisabled();
  });

  it('ADR-041: mostra o carregando e, se a API falhar, o erro', async () => {
    api.get.mockRejectedValue(new Error('offline'));
    renderModal();

    expect(screen.getByRole('status')).toHaveTextContent('Carregando…');
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar o progresso do álbum.',
    );
  });

  it('CA8: fechado, não renderiza nada', () => {
    render(<ShareProgressModal open={false} albumId="copa" onClose={vi.fn()} />);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
