import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { MyCatalogRequest } from '../../customer-requests.types';
import { myRequest } from '../../test/customerRequestFixtures';
import { MyRequestsPanel } from './MyRequestsPanel';

function renderPanel(requests: MyCatalogRequest[]) {
  renderWithProviders({
    routes: [{ path: '/', element: <MyRequestsPanel requests={requests} /> }],
    initialPath: '/',
  });
}

describe('MyRequestsPanel', () => {
  it('R14: lista as solicitações com o status e o link "Ver todas"', () => {
    renderPanel([
      myRequest({ id: '1', status: 'APPROVED', name: 'Cristiano Ronaldo', number: '007' }),
      myRequest({ id: '2', status: 'PENDING', name: 'Luffy Gear 5', number: null, imageUrl: null }),
      myRequest({ id: '3', status: 'REJECTED', name: 'Blue-Eyes White Dragon' }),
    ]);

    const rows = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(rows).toHaveLength(3);
    expect(rows[0]).toHaveTextContent('Cristiano Ronaldo #007');
    expect(rows[0]).toHaveTextContent('Aprovado');
    expect(rows[1]).toHaveTextContent('Em análise');
    expect(rows[2]).toHaveTextContent('Recusado');
    expect(screen.getByRole('link', { name: 'Ver todas' })).toHaveAttribute(
      'href',
      '/solicitacoes',
    );
  });

  it('R14: sem solicitações, avisa que ainda não há nenhuma', () => {
    renderPanel([]);

    expect(screen.getByText('Você ainda não fez nenhuma solicitação.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });
});
