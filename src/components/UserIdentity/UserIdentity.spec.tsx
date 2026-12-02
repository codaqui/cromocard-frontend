import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { UserIdentity } from './UserIdentity';

describe('UserIdentity', () => {
  it('mostra as iniciais, o nome e a linha de apoio', () => {
    render(<UserIdentity name="tiago_trocas" detail="São Paulo - SP" />);

    expect(screen.getByText('TI')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText('tiago_trocas')).toBeInTheDocument();
    expect(screen.getByText('São Paulo - SP')).toBeInTheDocument();
  });

  it('sem nome, mostra o traço e "?"; sem detalhe, não mostra a linha', () => {
    const { container } = render(<UserIdentity name={null} detail={null} />);

    expect(screen.getByText('—')).toBeInTheDocument();
    expect(screen.getByText('?')).toBeInTheDocument();
    expect(container.querySelectorAll('span span span')).toHaveLength(1);
  });

  it('CA4: com href, o nome vira link para o perfil público', () => {
    render(
      <MemoryRouter>
        <UserIdentity name="tiago_trocas" href="/usuarios/u1" />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'tiago_trocas' })).toHaveAttribute(
      'href',
      '/usuarios/u1',
    );
  });

  it('CCD002 R9: com foto, mostra a imagem no lugar das iniciais', () => {
    const { container } = render(
      <UserIdentity name="charizard_king" avatarUrl="https://cdn/avatar.png" />,
    );

    expect(container.querySelector('img')).toHaveAttribute('src', 'https://cdn/avatar.png');
    expect(screen.queryByText('CH')).not.toBeInTheDocument();
  });
});
