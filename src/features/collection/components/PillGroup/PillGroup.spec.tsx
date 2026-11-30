import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { PillGroup } from './PillGroup';

const options = [
  { id: 'a', label: 'Primeira' },
  { id: 'b', label: 'Segunda' },
];

describe('PillGroup', () => {
  it('marca a opção escolhida e avisa a troca', async () => {
    const onSelect = vi.fn();
    render(<PillGroup label="Filtro" options={options} selectedId="a" onSelect={onSelect} />);

    await userEvent.click(screen.getByRole('button', { name: 'Segunda' }));

    expect(screen.getByRole('group', { name: 'Filtro' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Primeira' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('button', { name: 'Segunda' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(onSelect).toHaveBeenCalledWith('b');
  });
});
