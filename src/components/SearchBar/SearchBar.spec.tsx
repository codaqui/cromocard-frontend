import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SearchBar } from './SearchBar';

const renderBar = () => {
  const onSearch = vi.fn();
  render(<SearchBar label="Buscar cartas, álbuns, usuários e grupos" onSearch={onSearch} />);
  return { onSearch, field: screen.getByRole('searchbox', { name: /Buscar cartas/ }) };
};

describe('SearchBar', () => {
  it('CCD002 R2: mostra o texto de exemplo do Figma, sem os escopos', () => {
    const { field } = renderBar();

    expect(field).toHaveAttribute('placeholder', 'Buscar cartas, álbuns, usuários e grupos');
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('CCD002 CA1: envia o termo sem os espaços das pontas', async () => {
    const { onSearch, field } = renderBar();

    await userEvent.type(field, '  charizard {Enter}');

    expect(onSearch).toHaveBeenCalledWith('charizard');
  });

  it('CCD002 CA9: com 1 caractere não envia e pede pelo menos 2', async () => {
    const { onSearch, field } = renderBar();

    await userEvent.type(field, ' c {Enter}');

    expect(onSearch).not.toHaveBeenCalled();
    expect(screen.getByRole('alert')).toHaveTextContent('Digite pelo menos 2 caracteres');
    expect(field).toHaveAttribute('aria-invalid', 'true');

    await userEvent.type(field, 'h{Enter}');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});
