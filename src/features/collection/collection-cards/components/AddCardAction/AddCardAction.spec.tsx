import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { CardSearchResult } from '@/features/collection';

import { AddCardAction } from './AddCardAction';

const MBAPPE: CardSearchResult = {
  id: 'card-9',
  name: 'Kylian Mbappé',
  number: '09',
  variant: 'Refractor',
  frontImageUrl: null,
  album: { id: 'copa', title: 'Copa do Mundo 2026' },
  inCollection: null,
};

describe('AddCardAction', () => {
  it('CA1: a carta fora da coleção mostra "Adicionar", que adiciona a carta escolhida', async () => {
    const onAdd = vi.fn();
    render(<AddCardAction card={MBAPPE} isAdding={false} onAdd={onAdd} />);

    await userEvent.click(
      screen.getByRole('button', { name: 'Adicionar Kylian Mbappé à coleção' }),
    );

    expect(onAdd).toHaveBeenCalledWith('card-9');
  });

  it('R2: enquanto grava, o "Adicionar" fica desabilitado', () => {
    render(<AddCardAction card={MBAPPE} isAdding onAdd={vi.fn()} />);

    expect(screen.getByRole('button', { name: /^Adicionar/ })).toBeDisabled();
  });

  it('CA3: a carta já na coleção mostra o selo e "Atualizar quantidade", sem "Adicionar"', () => {
    const owned = { ...MBAPPE, inCollection: { status: 'OWNED', quantity: 1 } } as const;
    render(<AddCardAction card={owned} isAdding={false} onAdd={vi.fn()} />);

    expect(screen.getByText('Já está na coleção')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Atualizar quantidade' })).toBeDisabled();
    expect(screen.queryByRole('button', { name: /^Adicionar/ })).not.toBeInTheDocument();
  });
});
