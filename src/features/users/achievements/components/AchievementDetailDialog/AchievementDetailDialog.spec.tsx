import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { achievementsApi } from '../../achievements.api';
import { figmaAchievements } from '../../achievements.test-data';
import { AchievementDetailDialog } from './AchievementDetailDialog';

vi.mock('../../achievements.api', () => ({
  achievementsApi: { list: vi.fn(), getDetail: vi.fn() },
}));

const CRITERIA = 'Ter a conta criada há 1 ano ou mais';

function renderDialog(achievementId: string | null) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <AchievementDetailDialog
        owner={{ kind: 'me' }}
        achievementId={achievementId}
        onClose={vi.fn()}
      />
    </QueryClientProvider>,
  );
}

beforeEach(() => {
  vi.mocked(achievementsApi.getDetail).mockReset();
});

describe('AchievementDetailDialog', () => {
  it('CA3: conquista ainda não obtida mostra o critério e "Ainda não obtida"', async () => {
    vi.mocked(achievementsApi.getDetail).mockResolvedValue({
      ...figmaAchievements[4]!,
      criteria: CRITERIA,
    });
    renderDialog('a5');

    expect(await screen.findByRole('dialog', { name: 'Veterano' })).toBeInTheDocument();
    expect(screen.getByText(CRITERIA)).toBeInTheDocument();
    expect(screen.getByText('Como conquistar')).toBeInTheDocument();
    expect(screen.getByText('Ainda não obtida')).toBeInTheDocument();
  });

  it('CA5: conquista excluída mostra "Os detalhes desta conquista não podem ser exibidos."', async () => {
    vi.mocked(achievementsApi.getDetail).mockRejectedValue(
      new ApiError({
        status: 404,
        code: 'ACHIEVEMENT_NOT_FOUND',
        message: 'Os detalhes desta conquista não podem ser exibidos.',
      }),
    );
    renderDialog('a2');

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Os detalhes desta conquista não podem ser exibidos.',
    );
  });

  it('fechado, não busca o detalhe', () => {
    renderDialog(null);

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(achievementsApi.getDetail).not.toHaveBeenCalled();
  });
});
