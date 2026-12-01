import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { CardThumb } from './CardThumb';

describe('CardThumb', () => {
  it('L8: mostra a imagem recebida', () => {
    render(<CardThumb src="https://cdn/messi.png" alt="Lionel Messi" />);

    expect(screen.getByRole('img', { name: 'Lionel Messi' })).toHaveAttribute(
      'src',
      'https://cdn/messi.png',
    );
  });

  it('sem imagem ou com a imagem quebrada, mostra o espaço reservado com o nome da carta', () => {
    render(<CardThumb src="https://cdn/quebrada.png" alt="Pikachu" />);

    fireEvent.error(screen.getByRole('img', { name: 'Pikachu' }));

    expect(screen.getByRole('img', { name: 'Pikachu' })).not.toHaveAttribute('src');
  });
});
