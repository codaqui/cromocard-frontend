import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { TextField } from './TextField';

describe('TextField', () => {
  it('mostra um texto fixo antes do valor, como o R$ do preço', () => {
    render(<TextField label="Preço" prefixText="R$" />);

    expect(screen.getByText('R$')).toBeInTheDocument();
    expect(screen.getByLabelText('Preço')).toBeInTheDocument();
  });

  it('mostra o ícone quando não há texto fixo', () => {
    const { container } = render(<TextField label="Busca" icon="search" />);

    expect(container.querySelector('svg')).not.toBeNull();
  });
});
