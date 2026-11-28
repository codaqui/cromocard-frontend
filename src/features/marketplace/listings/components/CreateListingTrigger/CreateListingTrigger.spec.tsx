import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter } from 'react-router';
import { RouterProvider } from 'react-router/dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { listingsApi } from '../../listings.api';
import { CreateListingTrigger } from './CreateListingTrigger';

vi.mock('../../listings.api', () => ({
  listingsApi: {
    getEligibility: vi.fn(),
    listConditions: vi.fn(),
    searchCards: vi.fn(),
    create: vi.fn(),
    uploadPhoto: vi.fn(),
  },
}));

const REASON = 'Conecte sua conta de recebimento para anunciar';

function renderTrigger(canPublish = true) {
  const element = (
    <CreateListingTrigger
      label="Criar Anúncio"
      icon="add"
      canPublish={canPublish}
      notReadyReason={REASON}
      reasonId="motivo"
      onConnectAccount={vi.fn()}
    />
  );
  const router = createMemoryRouter([{ path: '/', element }], { initialEntries: ['/'] });
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
  return screen.getByRole('button', { name: 'Criar Anúncio' });
}

describe('CreateListingTrigger', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(listingsApi.listConditions).mockResolvedValue([]);
  });

  it('fica ocupado e desabilitado enquanto verifica se o vendedor pode anunciar', async () => {
    let finish: (value: Awaited<ReturnType<typeof listingsApi.getEligibility>>) => void = () => {};
    vi.mocked(listingsApi.getEligibility).mockImplementation(
      () =>
        new Promise((resolve) => {
          finish = resolve;
        }),
    );
    const button = renderTrigger();

    await userEvent.click(button);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    finish({ canCreate: true, stripeAccountReady: true, hasPrimaryAddress: true });
    expect(await screen.findByRole('dialog', { name: 'Criar anúncio' })).toBeInTheDocument();
    expect(button).toBeEnabled();
  });

  it('L7: sem a conta pronta, fica desabilitado e explica o motivo', () => {
    const button = renderTrigger(false);

    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('title', REASON);
    expect(button).toHaveAttribute('aria-describedby', 'motivo');
  });
});
