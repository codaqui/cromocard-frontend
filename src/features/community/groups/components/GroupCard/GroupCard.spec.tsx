import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { groupMuteApi } from '../../group-mute.api';
import { groupCard } from '../../groups.fixtures';
import type { GroupCardData } from '../../groups.types';
import { GroupCard } from './GroupCard';

vi.mock('../../group-mute.api', () => ({
  groupMuteApi: {
    state: vi.fn().mockResolvedValue({ mutedUntil: null, untilReactivated: false }),
    mute: vi.fn(),
    unmute: vi.fn(),
  },
}));

function renderCard(group: GroupCardData, isJoining = false) {
  const onJoin = vi.fn();
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter>
        <GroupCard group={group} isJoining={isJoining} onJoin={onJoin} onShare={vi.fn()} />
      </MemoryRouter>
    </QueryClientProvider>,
  );
  return onJoin;
}

describe('GroupCard', () => {
  it('CA4, L5: a solicitação pendente mostra "Aguardando aprovação" sem botão de entrar', () => {
    renderCard(
      groupCard({
        accessType: 'CLOSED',
        myJoinRequest: { status: 'PENDING', createdAt: '2026-11-30T12:00:00.000Z' },
      }),
    );
    expect(screen.getByText('Fechado')).toBeInTheDocument();
    expect(screen.getAllByText('Aguardando aprovação')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Aguardando aprovação' })).toBeDisabled();
  });

  it('desabilita o botão enquanto envia', () => {
    renderCard(groupCard(), true);
    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
  });

  it('CA2: "Entrar no grupo" chama a entrada com o id', async () => {
    const onJoin = renderCard(groupCard({ description: null, memberCount: 1 }));
    await userEvent.click(screen.getByRole('button', { name: 'Entrar no grupo' }));
    expect(onJoin).toHaveBeenCalledWith('g-open');
    expect(screen.getByText('1 membro')).toBeInTheDocument();
  });

  it('L3: o membro vê só o selo "Membro" e "Abrir grupo"', () => {
    renderCard(groupCard({ myRole: 'ADMIN' }));
    expect(screen.getByText('Membro')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Abrir grupo' })).toBeInTheDocument();
  });

  it('CCD041 R2: o membro tem o sino de silenciar no cartão', async () => {
    renderCard(groupCard({ myRole: 'MEMBER' }));
    expect(
      await screen.findByRole('button', { name: 'Silenciar notificações' }),
    ).toBeInTheDocument();
  });

  it('CCD041 CA8: o grupo silenciado mostra o sino cortado no cartão', async () => {
    vi.mocked(groupMuteApi.state).mockResolvedValueOnce({
      mutedUntil: '9999-12-31T23:59:59.000Z',
      untilReactivated: true,
    });
    renderCard(groupCard({ myRole: 'MEMBER' }));
    expect(
      await screen.findByRole('button', { name: 'Grupo silenciado: reativar notificações' }),
    ).toBeInTheDocument();
  });

  it('quem não é membro não vê o sino', () => {
    renderCard(groupCard());
    expect(screen.queryByRole('button', { name: /Silenciar|silenciado/ })).not.toBeInTheDocument();
  });
});
