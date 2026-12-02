import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { api } from '@/lib/http';
import { renderWithProviders } from '@/test/renderWithProviders';

import type { CardSearchResult } from '../../card-search.types';
import { AddCardModal, type AddCardModalProps } from './AddCardModal';

vi.mock('@/lib/http', () => ({ api: { get: vi.fn() } }));

const card = (id: string, name: string, title: string): CardSearchResult => ({
  id,
  name,
  number: '09',
  variant: null,
  frontImageUrl: null,
  album: { id: `album-${id}`, title },
  inCollection: null,
});

const RESULTS = [
  card('1', 'Kylian Mbappé', 'Copa do Mundo 2026'),
  card('2', 'Kylian Mbappé (Prizm Ouro)', 'Copa do Mundo 2026'),
  card('3', 'Kylian Mbappé', 'Copa do Mundo 2022'),
];

const apiMock = vi.mocked(api);

function renderModal(props: Partial<AddCardModalProps> = {}) {
  const onClose = vi.fn();
  renderWithProviders({
    routes: [
      {
        path: '/',
        element: <AddCardModal open onClose={onClose} albumId="album-2026" {...props} />,
      },
      { path: '/cartas/solicitar', element: <p>Solicitar cadastro</p> },
    ],
    initialPath: '/',
  });
  return { onClose, user: userEvent.setup() };
}

const typeTerm = (user: ReturnType<typeof userEvent.setup>, term: string) =>
  user.type(screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou pelo número' }), term);

describe('AddCardModal', () => {
  beforeEach(() => {
    apiMock.get.mockReset().mockResolvedValue(RESULTS);
  });

  it('R2: abre com o título e a orientação do Figma', () => {
    renderModal();

    const dialog = screen.getByRole('dialog', { name: 'Adicionar carta' });
    expect(
      within(dialog).getByText('Procure a carta no catálogo pelo nome ou pelo número.'),
    ).toBeInTheDocument();
  });

  it('CA1 e CA5: lista as cartas de vários álbuns com a ação de cada uma', async () => {
    const { user } = renderModal({
      renderAction: (found) => <button type="button">Adicionar {found.id}</button>,
    });

    await typeTerm(user, 'mbappé');

    const list = await screen.findByRole('list', { name: 'Cartas encontradas' });
    expect(within(list).getAllByRole('listitem')).toHaveLength(3);
    expect(within(list).getByText('Copa do Mundo 2022 • Nº 09')).toBeInTheDocument();
    expect(within(list).getByRole('button', { name: 'Adicionar 3' })).toBeInTheDocument();
    expect(apiMock.get.mock.calls).toContainEqual([
      '/cards/search',
      { q: 'mbappé', albumId: 'album-2026' },
    ]);
  });

  it('CA4: sem resultado mostra a mensagem e o link de solicitar', async () => {
    apiMock.get.mockReset().mockResolvedValue([]);
    const { user } = renderModal();

    await typeTerm(user, 'pelé');

    expect(
      await screen.findByText('Nenhuma carta encontrada com os termos informados'),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: 'Solicitar cadastro da carta →' })).toHaveLength(2);
  });

  it('R11: mostra o carregando enquanto a busca roda', async () => {
    apiMock.get.mockReset().mockReturnValue(new Promise(() => undefined));
    const { user } = renderModal();

    await typeTerm(user, 'messi');

    expect(await screen.findByRole('status')).toHaveTextContent('Buscando cartas…');
  });

  it('mostra o erro quando a busca falha', async () => {
    apiMock.get.mockReset().mockRejectedValue(new Error('falhou'));
    const { user } = renderModal();

    await typeTerm(user, 'messi');

    expect(await screen.findByText('Não foi possível buscar as cartas.')).toBeInTheDocument();
  });

  it('CA10: com 1 caractere não busca nem mostra resultado', async () => {
    const { user } = renderModal();

    await typeTerm(user, 'm');

    expect(screen.queryByRole('list', { name: 'Cartas encontradas' })).not.toBeInTheDocument();
    expect(apiMock.get.mock.calls).toEqual([]);
  });

  it('R12 e CCD023 CA7: o link do rodapé leva à solicitação de cadastro', async () => {
    const { user } = renderModal();

    await user.click(screen.getByRole('link', { name: 'Solicitar cadastro da carta →' }));

    expect(await screen.findByText('Solicitar cadastro')).toBeInTheDocument();
  });

  it('CA6: "Fechar" e "✕" fecham o modal', async () => {
    const { onClose, user } = renderModal();

    const [closeIcon, closeButton] = screen.getAllByRole('button', { name: 'Fechar' });
    await user.click(closeIcon as HTMLElement);
    await user.click(closeButton as HTMLElement);

    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
