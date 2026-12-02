import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { groupMuteApi } from '../../group-mute.api';
import { GroupMuteBell } from './GroupMuteBell';

vi.mock('../../group-mute.api', () => ({
  groupMuteApi: { state: vi.fn(), mute: vi.fn(), unmute: vi.fn() },
}));

const api = vi.mocked(groupMuteApi);
const group = { id: 'grupo-panini', name: 'Figurinhas Panini' };
const UNMUTED = { mutedUntil: null, untilReactivated: false };
const FOREVER = { mutedUntil: '9999-12-31T23:59:59.000Z', untilReactivated: true };

function renderBell() {
  renderWithProviders({
    routes: [{ path: '/grupo', element: <GroupMuteBell group={group} /> }],
    initialPath: '/grupo',
    user: { id: 'gabriel', role: 'CUSTOMER' },
  });
}

const dialog = () => screen.getByRole('dialog');

describe('GroupMuteBell (CCD041)', () => {
  beforeEach(() => vi.clearAllMocks());

  it('CA1: silencia por 8 horas, o período padrão, e mostra o sino cortado', async () => {
    api.state.mockResolvedValue(UNMUTED);
    api.mute.mockResolvedValue({ mutedUntil: '2026-12-01T23:12:00.000Z', untilReactivated: false });
    renderBell();

    await userEvent.click(await screen.findByRole('button', { name: 'Silenciar notificações' }));
    expect(within(dialog()).getByText('Figurinhas Panini')).toBeInTheDocument();
    expect(within(dialog()).getByRole('radio', { name: '8 horas' })).toBeChecked();
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Silenciar por 8 horas' }));

    expect(api.mute).toHaveBeenCalledWith('grupo-panini', 'EIGHT_HOURS');
    expect(
      await screen.findByRole('button', { name: 'Grupo silenciado: reativar notificações' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('CA2: o botão acompanha o período e grava "até eu reativar"', async () => {
    api.state.mockResolvedValue(UNMUTED);
    api.mute.mockResolvedValue(FOREVER);
    renderBell();

    await userEvent.click(await screen.findByRole('button', { name: 'Silenciar notificações' }));
    await userEvent.click(within(dialog()).getByRole('radio', { name: '1 semana' }));
    expect(within(dialog()).getByRole('button', { name: 'Silenciar por 1 semana' })).toBeVisible();
    await userEvent.click(within(dialog()).getByRole('radio', { name: 'Até eu reativar' }));
    expect(within(dialog()).getByText(/pausados até você reativar/)).toBeInTheDocument();
    await userEvent.click(
      within(dialog()).getByRole('button', { name: 'Silenciar até eu reativar' }),
    );

    expect(api.mute).toHaveBeenCalledWith('grupo-panini', 'UNTIL_REACTIVATED');
  });

  it('L10: Cancelar fecha sem mudar nada', async () => {
    api.state.mockResolvedValue(UNMUTED);
    renderBell();

    await userEvent.click(await screen.findByRole('button', { name: 'Silenciar notificações' }));
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Cancelar' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(api.mute).not.toHaveBeenCalled();
  });

  it('CA4: o sino cortado abre "Reativar Notificações", que tira o indicador', async () => {
    api.state.mockResolvedValue(FOREVER);
    api.unmute.mockResolvedValue(undefined);
    renderBell();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Grupo silenciado: reativar notificações' }),
    );
    expect(within(dialog()).getByText('Silenciado até você reativar.')).toBeInTheDocument();
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Reativar Notificações' }));

    expect(api.unmute).toHaveBeenCalledWith('grupo-panini');
    expect(await screen.findByRole('button', { name: 'Silenciar notificações' })).toBeVisible();
  });

  it('mostra o erro quando silenciar falha', async () => {
    api.state.mockResolvedValue(UNMUTED);
    api.mute.mockRejectedValue(
      new ApiError({ status: 403, code: 'NOT_GROUP_MEMBER', message: 'x' }),
    );
    renderBell();

    await userEvent.click(await screen.findByRole('button', { name: 'Silenciar notificações' }));
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Silenciar por 8 horas' }));

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('Não foi possível salvar');
  });

  it('mostra o erro quando reativar falha', async () => {
    api.state.mockResolvedValue(FOREVER);
    api.unmute.mockRejectedValue(new ApiError({ status: 500, code: 'X', message: 'x' }));
    renderBell();

    await userEvent.click(
      await screen.findByRole('button', { name: 'Grupo silenciado: reativar notificações' }),
    );
    await userEvent.click(within(dialog()).getByRole('button', { name: 'Reativar Notificações' }));

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('Não foi possível salvar');
  });
});
