import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { FUTEBOL, POKEMON } from '../../test/customerRequestFixtures';
import { FranchisePicker } from './FranchisePicker';

const ESPORTES = { id: 'cat-esportes', name: 'Esportes' };

describe('FranchisePicker', () => {
  it('R12: escolhe a franquia entre as categorias e mostra o erro', async () => {
    const onChoose = vi.fn();
    render(
      <FranchisePicker
        label="Franquia"
        categories={[FUTEBOL, POKEMON]}
        value=""
        locked={null}
        onChoose={onChoose}
        error="Informe a franquia."
      />,
    );

    await userEvent.click(screen.getByRole('radio', { name: 'Pokémon' }));

    expect(onChoose).toHaveBeenCalledWith(POKEMON);
    expect(screen.getByRole('radiogroup', { name: 'Franquia' })).toHaveAccessibleDescription(
      'Informe a franquia.',
    );
  });

  it('CA12: a franquia do álbum que não é categoria padrão entra marcada e trava as outras', () => {
    render(
      <FranchisePicker
        label="Franquia"
        categories={[FUTEBOL, POKEMON]}
        value={ESPORTES.id}
        locked={ESPORTES}
        onChoose={vi.fn()}
      />,
    );

    const radios = screen.getAllByRole('radio');
    expect(radios.map((radio) => radio.textContent)).toEqual(['Esportes', 'Futebol', 'Pokémon']);
    expect(screen.getByRole('radio', { name: 'Esportes' })).toBeChecked();
    expect(screen.getByRole('radio', { name: 'Futebol' })).toBeDisabled();
  });
});
