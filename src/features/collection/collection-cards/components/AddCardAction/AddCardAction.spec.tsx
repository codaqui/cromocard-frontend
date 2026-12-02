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

const OWNED: CardSearchResult = { ...MBAPPE, inCollection: { status: 'OWNED', quantity: 1 } };
const QUANTITY_ERROR = 'Informe um número inteiro de 1 a 999.';

function renderAction(card: CardSearchResult, isSaving = false) {
  const handlers = { onAdd: vi.fn(), onUpdateQuantity: vi.fn() };
  render(<AddCardAction card={card} isSaving={isSaving} {...handlers} />);
  return { ...handlers, user: userEvent.setup() };
}

const quantityField = () => screen.getByRole('textbox', { name: 'Quantidade de Kylian Mbappé' });

describe('AddCardAction', () => {
  it('CCD022 CA1: a carta fora da coleção mostra a quantidade 1 e "Adicionar", que adiciona a carta', async () => {
    const { onAdd, user } = renderAction(MBAPPE);

    expect(quantityField()).toHaveValue('1');
    await user.click(screen.getByRole('button', { name: 'Adicionar Kylian Mbappé à coleção' }));

    expect(onAdd.mock.calls).toEqual([[{ cardId: 'card-9', quantity: 1 }]]);
  });

  it('CA1: com a quantidade 2, "Adicionar" manda as 2 unidades', async () => {
    const { onAdd, user } = renderAction(MBAPPE);

    await user.clear(quantityField());
    await user.type(quantityField(), '2');
    await user.click(screen.getByRole('button', { name: /^Adicionar/ }));

    expect(onAdd.mock.calls).toEqual([[{ cardId: 'card-9', quantity: 2 }]]);
  });

  it.each(['0', '-1', '1000', 'dois'])(
    'CA5: a quantidade "%s" mostra o erro no campo e nada é salvo',
    async (value) => {
      const { onAdd, user } = renderAction(MBAPPE);

      await user.clear(quantityField());
      await user.type(quantityField(), value);
      await user.click(screen.getByRole('button', { name: /^Adicionar/ }));

      expect(screen.getByRole('alert')).toHaveTextContent(QUANTITY_ERROR);
      expect(quantityField()).toHaveAttribute('aria-invalid', 'true');
      expect(onAdd).not.toHaveBeenCalled();
    },
  );

  it('CA5: corrigir a quantidade tira o erro', async () => {
    const { user } = renderAction(MBAPPE);
    await user.clear(quantityField());
    await user.click(screen.getByRole('button', { name: /^Adicionar/ }));

    await user.type(quantityField(), '3');

    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('CCD022 R2: enquanto grava, o "Adicionar" fica desabilitado', () => {
    renderAction(MBAPPE, true);

    expect(screen.getByRole('button', { name: /^Adicionar/ })).toBeDisabled();
  });

  it('CCD022 CA3: a carta já na coleção mostra o selo e "Atualizar quantidade", sem "Adicionar"', () => {
    renderAction(OWNED);

    expect(screen.getByText('Já está na coleção')).toBeVisible();
    expect(
      screen.getByRole('button', { name: 'Atualizar quantidade de Kylian Mbappé' }),
    ).toBeEnabled();
    expect(screen.queryByRole('button', { name: /^Adicionar/ })).not.toBeInTheDocument();
  });

  it('CA2: "Atualizar quantidade" abre o campo com a quantidade atual e "Salvar" grava a nova', async () => {
    const { onUpdateQuantity, user } = renderAction(OWNED);

    await user.click(screen.getByRole('button', { name: /^Atualizar quantidade/ }));
    expect(quantityField()).toHaveValue('1');
    await user.clear(quantityField());
    await user.type(quantityField(), '3');
    await user.click(screen.getByRole('button', { name: 'Salvar' }));

    expect(onUpdateQuantity.mock.calls).toEqual([[{ cardId: 'card-9', quantity: 3 }]]);
    expect(screen.getByText('Já está na coleção')).toBeVisible();
  });

  it('L10: "Cancelar" volta ao selo sem salvar, e a quantidade inválida não salva', async () => {
    const { onUpdateQuantity, user } = renderAction(OWNED);
    await user.click(screen.getByRole('button', { name: /^Atualizar quantidade/ }));
    await user.clear(quantityField());
    await user.click(screen.getByRole('button', { name: 'Salvar' }));
    expect(screen.getByRole('alert')).toHaveTextContent(QUANTITY_ERROR);

    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(screen.getByText('Já está na coleção')).toBeVisible();
    expect(onUpdateQuantity).not.toHaveBeenCalled();
  });

  it('L11: a carta avulsa já na coleção fica só com o selo', () => {
    renderAction({ ...OWNED, album: null });

    expect(screen.getByText('Já está na coleção')).toBeVisible();
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });
});
