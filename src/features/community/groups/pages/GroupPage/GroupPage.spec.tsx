import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { groupsApi } from '../../groups.api';
import { groupDetail } from '../../groups.fixtures';
import { GroupPage } from './GroupPage';

vi.mock('../../groups.api', () => ({
  GROUPS_PAGE_SIZE: 20,
  groupsApi: { list: vi.fn(), detail: vi.fn(), join: vi.fn() },
}));

const api = vi.mocked(groupsApi);

function renderPage() {
  const user = userEvent.setup();
  renderWithProviders({
    user: { id: 'u1', role: 'CUSTOMER' },
    initialPath: '/comunidades/g-open',
    routes: [{ path: '/comunidades/:id', element: <GroupPage /> }],
  });
  return user;
}

describe('GroupPage', () => {
  beforeEach(() => vi.clearAllMocks());

  it('L11: quem não é membro vê a apresentação do grupo antes de entrar', async () => {
    api.detail.mockResolvedValue(groupDetail({ accessType: 'CLOSED' }));
    renderPage();
    expect(await screen.findByRole('heading', { name: 'Trocas da Copa 2026' })).toBeInTheDocument();
    expect(screen.getByText('Restrito • requer aprovação')).toBeInTheDocument();
    expect(screen.getByText('Ana Souza')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Solicitar entrada' })).toBeInTheDocument();
  });

  it('CA4: com a solicitação pendente, o botão fica desabilitado em "Aguardando aprovação"', async () => {
    api.detail.mockResolvedValue(
      groupDetail({ myJoinRequest: { status: 'PENDING', createdAt: '2026-11-30T12:00:00.000Z' } }),
    );
    renderPage();
    expect(await screen.findByRole('button', { name: 'Aguardando aprovação' })).toBeDisabled();
  });

  it('CA2: entrar no grupo aberto grava a entrada', async () => {
    api.detail.mockResolvedValue(groupDetail({ description: null }));
    api.join.mockResolvedValue({ groupId: 'g-open', result: 'MEMBER' });
    const user = renderPage();
    await user.click(await screen.findByRole('button', { name: 'Entrar no grupo' }));
    expect(api.join).toHaveBeenCalledWith('g-open', expect.anything());
    expect(screen.getByText('Este grupo ainda não tem descrição.')).toBeInTheDocument();
  });

  it('o membro vê a tela do grupo, ainda em construção (CCD044)', async () => {
    api.detail.mockResolvedValue(groupDetail({ myRole: 'MEMBER' }));
    renderPage();
    expect(await screen.findByText(/CCD044/)).toBeInTheDocument();
  });

  it('CA6: grupo suspenso ou inexistente mostra o erro', async () => {
    api.detail.mockRejectedValue(
      new ApiError({ status: 404, code: 'GROUP_NOT_FOUND', message: 'Grupo não encontrado' }),
    );
    renderPage();
    expect(await screen.findByText('Grupo não encontrado')).toBeInTheDocument();
  });
});
