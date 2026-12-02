import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { groupsApi } from '../../groups.api';
import { groupCard, groupsPage } from '../../groups.fixtures';
import { CommunitiesPage } from './CommunitiesPage';

vi.mock('../../groups.api', () => ({
  GROUPS_PAGE_SIZE: 20,
  groupsApi: { list: vi.fn(), detail: vi.fn(), join: vi.fn() },
}));

vi.mock('../../group-mute.api', () => ({
  groupMuteApi: {
    state: vi.fn().mockResolvedValue({ mutedUntil: null, untilReactivated: false }),
    mute: vi.fn(),
    unmute: vi.fn(),
  },
}));

const api = vi.mocked(groupsApi);

const open = groupCard();
const closed = groupCard({ id: 'g-closed', name: 'Mestres Pokémon', accessType: 'CLOSED' });
const mine = groupCard({ id: 'g-mine', name: 'Veteranos', myRole: 'MEMBER' });

function renderPage() {
  const user = userEvent.setup();
  renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: '/comunidades',
    routes: [
      { path: '/comunidades', element: <CommunitiesPage /> },
      { path: '/comunidades/novo', element: <p>Tela de criar grupo</p> },
      { path: '/comunidades/:id', element: <p>Tela do grupo</p> },
    ],
  });
  return user;
}

describe('CommunitiesPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.list.mockResolvedValue(groupsPage([open, closed, mine]));
  });

  it('CA1: mostra os cartões com nome, descrição, membros e tipo de acesso', async () => {
    renderPage();
    const card = await screen.findByRole('article', { name: 'Trocas da Copa 2026' });
    expect(within(card).getByText('Grupo para completar o álbum da Copa.')).toBeInTheDocument();
    expect(within(card).getByText('184 membros')).toBeInTheDocument();
    expect(within(card).getByText('Aberto')).toBeInTheDocument();
    expect(
      screen.getByRole('complementary', { name: 'Diretrizes de Segurança' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver Termos Completos' })).toHaveAttribute(
      'href',
      '/termos',
    );
  });

  it('CA1, L3, L4: busca, troca de aba e de ordem voltam para a primeira página', async () => {
    const user = renderPage();
    await screen.findByRole('article', { name: 'Mestres Pokémon' });

    await user.type(screen.getByRole('searchbox'), 'Pokémon{Enter}');
    await user.click(screen.getByRole('tab', { name: 'Meus Grupos' }));
    await user.selectOptions(screen.getByLabelText('Ordenar por'), 'NAME');

    expect(api.list).toHaveBeenLastCalledWith({
      search: 'Pokémon',
      tab: 'MINE',
      sort: 'NAME',
      page: 1,
    });
  });

  it('CA2: entrar num grupo aberto abre a tela do grupo', async () => {
    api.join.mockResolvedValue({ groupId: 'g-open', result: 'MEMBER' });
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Entrar no grupo' }));
    expect(await screen.findByText('Tela do grupo')).toBeInTheDocument();
  });

  it('CA4: solicitar entrada avisa que está aguardando aprovação', async () => {
    api.join.mockResolvedValue({ groupId: 'g-closed', result: 'PENDING', requestId: 'r1' });
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Solicitar entrada' }));
    expect(await screen.findByText(/aguardando a aprovação do administrador/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Fechar aviso' }));
    expect(screen.queryByText(/aguardando a aprovação/)).not.toBeInTheDocument();
    expect(api.join).toHaveBeenCalledWith('g-closed', expect.anything());
  });

  it('desabilita o botão do grupo enquanto a entrada é enviada', async () => {
    api.join.mockReturnValue(new Promise(() => undefined));
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Entrar no grupo' }));
    expect(await screen.findByRole('button', { name: 'Enviando…' })).toBeDisabled();
  });

  it('L15: mostra o erro da API ao entrar', async () => {
    api.join.mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'ALREADY_MEMBER',
        message: 'Você já é membro deste grupo',
      }),
    );
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Entrar no grupo' }));
    expect(await screen.findByText('Você já é membro deste grupo')).toBeInTheDocument();
  });

  it('L12: o membro compartilha o grupo pelo modal', async () => {
    const user = renderPage();
    const card = await screen.findByRole('article', { name: 'Veteranos' });
    await user.click(within(card).getByRole('button', { name: 'Compartilhar' }));
    expect(screen.getByRole('dialog', { name: 'Compartilhar grupo' })).toBeInTheDocument();
    await user.click(screen.getByText('Fechar', { selector: 'button' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(within(card).getByRole('link', { name: 'Abrir grupo' })).toHaveAttribute(
      'href',
      '/comunidades/g-mine',
    );
  });

  it('CA5: busca sem resultado sugere criar um grupo', async () => {
    const user = renderPage();
    await screen.findByRole('article', { name: 'Veteranos' });
    api.list.mockResolvedValue(groupsPage([]));
    await user.type(screen.getByRole('searchbox'), 'zzzz{Enter}');
    expect(await screen.findByText('Nenhum grupo encontrado')).toBeInTheDocument();
    const create = screen.getAllByRole('link', { name: 'Criar grupo' });
    expect(create.at(-1)).toHaveAttribute('href', '/comunidades/novo');
  });

  it('mostra a mensagem da aba vazia sem busca', async () => {
    api.list.mockResolvedValue(groupsPage([]));
    renderPage();
    expect(await screen.findByText('Ainda não há grupos por aqui.')).toBeInTheDocument();
  });

  it('L19: mostra o erro da lista', async () => {
    api.list.mockRejectedValue(new Error('falhou'));
    renderPage();
    expect(await screen.findByText('Não foi possível carregar os grupos.')).toBeInTheDocument();
  });

  it('R6: troca de página', async () => {
    api.list.mockResolvedValue(groupsPage([open], 1, 3));
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: '2' }));
    expect(api.list).toHaveBeenLastCalledWith(expect.objectContaining({ page: 2 }));
  });
});
