import { render, renderHook, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { useQuantityField } from '../../hooks/useQuantityField';
import { CardQuantityField } from './CardQuantityField';

describe('CardQuantityField', () => {
  it('R5: mostra a quantidade sem erro', () => {
    const { result } = renderHook(() => useQuantityField(2));
    render(<CardQuantityField label="Quantidade de Pikachu" field={result.current} />);

    const input = screen.getByRole('textbox', { name: 'Quantidade de Pikachu' });
    expect(input).toHaveValue('2');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('CA5: com erro, o campo fica inválido e descreve o erro', () => {
    const field = {
      value: '0',
      error: 'Informe um número inteiro de 1 a 999.',
      change: () => undefined,
      submit: () => undefined,
    };
    render(<CardQuantityField label="Quantidade de Pikachu" field={field} />);

    const input = screen.getByRole('textbox', { name: 'Quantidade de Pikachu' });
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAccessibleDescription('Informe um número inteiro de 1 a 999.');
  });
});
