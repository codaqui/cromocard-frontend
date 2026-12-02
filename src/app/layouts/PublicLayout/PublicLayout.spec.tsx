import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { paths } from '@/routes/paths';
import { renderWithProviders } from '@/test/renderWithProviders';

import { PublicLayout } from './PublicLayout';

describe('PublicLayout', () => {
  it('CCD003 R2 e CCD001 R15: a Home oferece Criar conta grátis e Entrar', () => {
    renderWithProviders({
      routes: [{ path: paths.home, element: <PublicLayout /> }],
      initialPath: paths.home,
    });

    expect(screen.getByRole('link', { name: 'Criar conta grátis' })).toHaveAttribute(
      'href',
      paths.register,
    );
    expect(screen.getByRole('link', { name: 'Entrar' })).toHaveAttribute('href', paths.login);
  });
});
