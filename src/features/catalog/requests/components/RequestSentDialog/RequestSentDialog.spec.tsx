import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { SentSummary } from '../../customer-requests.types';
import { FRONT_URL } from '../../test/customerRequestFixtures';
import { RequestSentDialog } from './RequestSentDialog';

const summary: SentSummary = {
  eyebrow: 'Panini',
  year: 2026,
  imageUrl: FRONT_URL,
  footnote: 'Lendária',
  name: 'Lionel Messi - Golden Ball',
  details: 'Copa do Mundo 2026 — Panini • 2026',
  franchise: 'Futebol',
  chips: ['Português (Brasil)', 'Futebol', '#GB-10'],
  photosLabel: '1 Foto Anexada (Frente)',
};

function renderDialog(total?: number) {
  const onAnother = vi.fn();
  renderWithProviders({
    routes: [
      {
        path: '/',
        element: (
          <RequestSentDialog
            summary={summary}
            total={total}
            anotherLabel="Solicitar Outra Carta"
            trackLabel={(n) => `Acompanhar Solicitações (${n})`}
            onAnother={onAnother}
          />
        ),
      },
    ],
    initialPath: '/',
  });
  return { onAnother, user: userEvent.setup() };
}

describe('RequestSentDialog', () => {
  it('CA1 e R8: confirma o envio com o resumo, o status "Em análise" e a contagem', async () => {
    renderDialog(3);

    const dialog = await screen.findByRole('dialog', { name: 'Solicitação enviada' });
    expect(dialog).toHaveTextContent(
      'A equipe da CromoCard vai analisar o pedido e avisar você pela notificação.',
    );
    expect(dialog).toHaveTextContent('Lionel Messi - Golden Ball');
    expect(dialog).toHaveTextContent('Copa do Mundo 2026 — Panini • 2026');
    expect(dialog).toHaveTextContent('Em análise');
    expect(dialog).toHaveTextContent('1 Foto Anexada (Frente)');
    expect(screen.getByRole('heading', { name: 'Solicitação enviada' })).toHaveFocus();
    expect(screen.getByRole('link', { name: 'Acompanhar Solicitações (3)' })).toHaveAttribute(
      'href',
      '/solicitacoes',
    );
    expect(screen.getByRole('link', { name: 'Central de ajuda' })).toHaveAttribute(
      'href',
      '/ajuda',
    );
    expect(screen.queryByText(/24h/)).not.toBeInTheDocument();
  });

  it('CA6: "Solicitar Outra Carta" avisa a página para abrir o formulário vazio', async () => {
    const { onAnother, user } = renderDialog();

    expect(screen.getByRole('link', { name: 'Acompanhar Solicitações (0)' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Solicitar Outra Carta' }));

    expect(onAnother).toHaveBeenCalledOnce();
  });
});
