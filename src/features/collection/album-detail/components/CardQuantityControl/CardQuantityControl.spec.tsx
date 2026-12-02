import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { CardQuantityControl } from './CardQuantityControl';

const ALERT = 'Informe um número inteiro de 1 a 999.';

const onDecrement = vi.fn();

function renderControl(quantity: number, isSaving = false) {
  const onChange = vi.fn();
  onDecrement.mockClear();
  render(
    <CardQuantityControl
      quantity={quantity}
      isSaving={isSaving}
      onChange={onChange}
      onDecrement={onDecrement}
    />,
  );
  return onChange;
}

const decrease = () => screen.getByRole('button', { name: 'Diminuir a quantidade' });

const increase = () => screen.getByRole('button', { name: 'Aumentar a quantidade' });

async function typeQuantity(current: number, value: string) {
  await userEvent.click(screen.getByRole('button', { name: `Qtd: ${String(current)}` }));
  const input = screen.getByRole('textbox', { name: 'Quantidade da carta' });
  await userEvent.clear(input);
  if (value) await userEvent.type(input, value);
  return input;
}

describe('CardQuantityControl', () => {
  it('CA1: "+" pede a quantidade atual mais 1', async () => {
    const onChange = renderControl(1);

    await userEvent.click(increase());

    expect(onChange).toHaveBeenCalledWith(2);
  });

  it('CCD018 CA1: o "−" tira uma unidade', async () => {
    renderControl(3);

    await userEvent.click(decrease());

    expect(onDecrement).toHaveBeenCalledOnce();
  });

  it('CA7 e CCD018 CA4: na carta faltante o "−" e o "+" ficam desabilitados e o número não é editável', () => {
    renderControl(0);

    expect(decrease()).toBeDisabled();
    expect(increase()).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Qtd: 0' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('Qtd: 0')).toHaveTextContent('0');
  });

  it('R5: no teto de 999 o "+" fica desabilitado', () => {
    renderControl(999);

    expect(increase()).toBeDisabled();
  });

  it('R4: enquanto a resposta não chega, o controle espera', () => {
    renderControl(2, true);

    expect(decrease()).toBeDisabled();
    expect(increase()).toBeDisabled();
    expect(screen.queryByRole('button', { name: 'Qtd: 2' })).not.toBeInTheDocument();
  });

  it('L4: o número clicado vira campo e o valor digitado é salvo com Enter', async () => {
    const onChange = renderControl(3);

    await typeQuantity(3, '5{Enter}');

    expect(onChange).toHaveBeenCalledWith(5);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });

  it.each(['-1', 'abc', '0', '1000', '2.5'])(
    'CA2: o valor "%s" não é salvo e mostra o alerta abaixo do controle',
    async (value) => {
      const onChange = renderControl(3);

      const input = await typeQuantity(3, `${value}{Enter}`);

      expect(onChange).not.toHaveBeenCalled();
      expect(screen.getByRole('alert')).toHaveTextContent(ALERT);
      expect(input).toHaveAttribute('aria-invalid', 'true');
    },
  );

  it('CA2: Esc desiste do valor inválido e a quantidade continua 3', async () => {
    const onChange = renderControl(3);
    await typeQuantity(3, 'abc{Enter}');

    await userEvent.keyboard('{Escape}');

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Qtd: 3' })).toHaveTextContent('3');
  });

  it('L4: sair do campo confirma, e o mesmo valor não chama a API', async () => {
    const onChange = renderControl(3);
    await typeQuantity(3, '3');

    await userEvent.tab();

    expect(onChange).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Qtd: 3' })).toBeInTheDocument();
  });
});
