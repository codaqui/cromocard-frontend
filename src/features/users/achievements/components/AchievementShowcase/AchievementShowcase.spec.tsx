import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { achievementsApi } from '../../achievements.api';
import { figmaAchievements, obtainedOnly } from '../../achievements.test-data';
import type { AchievementOwner } from '../../achievements.types';
import { AchievementShowcase } from './AchievementShowcase';

vi.mock('../../achievements.api', () => ({
  achievementsApi: { list: vi.fn(), getDetail: vi.fn() },
}));

const ME: AchievementOwner = { kind: 'me' };
const TIAGO: AchievementOwner = { kind: 'profile', userId: 'tiago' };

function renderShowcase(owner: AchievementOwner) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AchievementShowcase owner={owner} />
    </QueryClientProvider>,
  );
}

const cardNames = () =>
  within(screen.getByRole('list'))
    .getAllByRole('button')
    .map((button) => button.getAttribute('aria-label'));

beforeEach(() => {
  vi.mocked(achievementsApi.list).mockReset();
  vi.mocked(achievementsApi.getDetail).mockReset();
});

describe('AchievementShowcase — próprio perfil', () => {
  it('CA1 e CA11: mostra as cinco na ordem, duas apagadas, e o contador "3 de 5"', async () => {
    vi.mocked(achievementsApi.list).mockResolvedValue(figmaAchievements);
    renderShowcase(ME);

    expect(await screen.findByText('3 de 5 • aparecem no seu perfil público')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: '🏅 Conquistas' })).toBeInTheDocument();
    expect(cardNames()).toEqual([
      'Primeiro álbum',
      'Álbum completo',
      '100 cartas',
      'Primeiro grupo, Ainda não obtida',
      'Veterano, Ainda não obtida',
    ]);
    expect(screen.getByText('Marcou 100 cartas como possuo')).toBeInTheDocument();
    expect(screen.getByText('🃏')).toBeInTheDocument();
  });

  it('CA4: sem conquistas obtidas, mostra "Nenhuma conquista obtida" e as cinco apagadas', async () => {
    const none = figmaAchievements.map((item) => ({ ...item, obtainedAt: null }));
    vi.mocked(achievementsApi.list).mockResolvedValue(none);
    renderShowcase(ME);

    expect(await screen.findByText('Nenhuma conquista obtida')).toBeInTheDocument();
    expect(cardNames().every((name) => name?.endsWith('Ainda não obtida'))).toBe(true);
  });

  it('CA16: com uma conquista excluída do catálogo, o contador vira "3 de 4"', async () => {
    vi.mocked(achievementsApi.list).mockResolvedValue(figmaAchievements.slice(0, 4));
    renderShowcase(ME);

    expect(await screen.findByText('3 de 4 • aparecem no seu perfil público')).toBeInTheDocument();
  });

  it('mostra o erro quando a vitrine não carrega', async () => {
    vi.mocked(achievementsApi.list).mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'falhou' }),
    );
    renderShowcase(ME);

    expect(await screen.findByText('Não foi possível carregar as conquistas.')).toBeInTheDocument();
  });
});

describe('AchievementShowcase — perfil público', () => {
  it('CA2: mostra só as obtidas, sem o contador', async () => {
    vi.mocked(achievementsApi.list).mockResolvedValue(obtainedOnly);
    renderShowcase(TIAGO);

    await screen.findByRole('list');
    expect(screen.getByRole('heading', { name: 'Conquistas' })).toBeInTheDocument();
    expect(cardNames()).toEqual(['Primeiro álbum', 'Álbum completo', '100 cartas']);
    expect(screen.queryByText(/aparecem no seu perfil público/)).not.toBeInTheDocument();
    expect(achievementsApi.list).toHaveBeenCalledWith(TIAGO);
  });

  it('CA14: sem conquistas, a seção não aparece', async () => {
    vi.mocked(achievementsApi.list).mockResolvedValue([]);
    const { container } = renderShowcase(TIAGO);

    await vi.waitFor(() => expect(container).toBeEmptyDOMElement());
  });
});

describe('AchievementShowcase — detalhes', () => {
  it('CA3: selecionar uma conquista abre a janela com os detalhes', async () => {
    vi.mocked(achievementsApi.list).mockResolvedValue(figmaAchievements);
    vi.mocked(achievementsApi.getDetail).mockResolvedValue({
      ...figmaAchievements[1]!,
      criteria: 'Ter ao menos 1 álbum da coleção com 100% de progresso',
    });
    renderShowcase(ME);

    await userEvent.click(await screen.findByRole('button', { name: 'Álbum completo' }));

    const dialog = await screen.findByRole('dialog', { name: 'Álbum completo' });
    expect(within(dialog).getByText('Obtida em 10/11/2026')).toBeInTheDocument();
    expect(achievementsApi.getDetail).toHaveBeenCalledWith(ME, 'a2');
    await userEvent.click(within(dialog).getByRole('button', { name: /fechar/i }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
