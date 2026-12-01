import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { AlbumResultCard } from '../AlbumResultCard/AlbumResultCard';
import { GroupResultCard } from '../GroupResultCard/GroupResultCard';
import { SearchSection } from '../SearchSection/SearchSection';
import { UserResultCard } from '../UserResultCard/UserResultCard';

const withRouter = (ui: ReactNode) => render(<MemoryRouter>{ui}</MemoryRouter>);

describe('UserResultCard', () => {
  it('CA4: o vendedor mostra as vendas e "Ver perfil" abre o perfil público', () => {
    withRouter(
      <UserResultCard
        user={{ id: 'u1', username: 'charizard_king', avatarUrl: null, salesCount: 312 }}
      />,
    );

    expect(screen.getByText('312 vendas')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Ver perfil de charizard_king' })).toHaveAttribute(
      'href',
      '/usuarios/u1',
    );
  });

  it('L3: o colecionador aparece sem a linha de vendas', () => {
    withRouter(
      <UserResultCard user={{ id: 'u2', username: 'ana', avatarUrl: null, salesCount: null }} />,
    );

    expect(screen.queryByText(/vendas?$/)).not.toBeInTheDocument();
  });
});

describe('GroupResultCard', () => {
  it('CA11: o grupo aberto mostra "PÚBLICO" e "Entrar no grupo"', async () => {
    const onJoin = vi.fn();
    const group = {
      id: 'g1',
      name: 'Clube do Charizard',
      membersCount: 1120,
      accessType: 'OPEN' as const,
    };
    render(<GroupResultCard group={group} onJoin={onJoin} />);

    expect(screen.getByText('1.120 membros')).toBeInTheDocument();
    expect(screen.getByText('PÚBLICO')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Entrar no grupo' }));
    expect(onJoin).toHaveBeenCalledWith(group);
  });

  it('CA11: o grupo fechado mostra "REQUER APROVAÇÃO" e "Solicitar entrada"', () => {
    render(
      <GroupResultCard
        group={{ id: 'g2', name: 'Colecionadores SP', membersCount: 184, accessType: 'CLOSED' }}
        onJoin={vi.fn()}
      />,
    );

    expect(screen.getByText('REQUER APROVAÇÃO')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Solicitar entrada' })).toBeInTheDocument();
  });
});

describe('AlbumResultCard', () => {
  it('R11: mostra "Álbum <título>", a categoria, as cartas, o selo e "Ver álbum"', () => {
    withRouter(
      <AlbumResultCard
        album={{
          id: 'a1',
          title: 'Destinos Brilhantes',
          category: { id: 'p', name: 'Pokémon' },
          totalCards: 198,
        }}
      />,
    );

    expect(screen.getByRole('heading', { name: 'Álbum Destinos Brilhantes' })).toBeInTheDocument();
    expect(screen.getByText('Pokémon • 198 cartas')).toBeInTheDocument();
    expect(screen.getByText('ÁLBUM OFICIAL')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Ver álbum Álbum Destinos Brilhantes' }),
    ).toHaveAttribute('href', '/catalogo/albuns/a1');
  });
});

describe('SearchSection', () => {
  it('CA2: "Ver todos →" pede a aba do grupo', async () => {
    const onSeeAll = vi.fn();
    render(
      <SearchSection title="Usuários" seeAllLabel="Ver todos →" onSeeAll={onSeeAll}>
        <p>itens</p>
      </SearchSection>,
    );

    expect(screen.getByRole('region', { name: 'Usuários' })).toHaveTextContent('itens');
    await userEvent.click(screen.getByRole('button', { name: 'Ver todos →' }));
    expect(onSeeAll).toHaveBeenCalledOnce();
  });

  describe('UserResultCard sem nome de usuário', () => {
    it('mostra o traço e mantém o link do perfil', () => {
      withRouter(
        <UserResultCard user={{ id: 'u9', username: null, avatarUrl: null, salesCount: 0 }} />,
      );

      expect(screen.getByText('0 vendas')).toBeInTheDocument();
      expect(screen.getByRole('link', { name: /Ver perfil/ })).toHaveAttribute(
        'href',
        '/usuarios/u9',
      );
    });
  });
});
