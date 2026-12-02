import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RemoveAddressDialog } from './RemoveAddressDialog';

const home = {
  id: 'casa',
  label: 'Casa',
  zipCode: '01310-100',
  street: 'Avenida Paulista',
  number: '1000',
  complement: null,
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  isPrimary: true,
};

describe('RemoveAddressDialog', () => {
  it('CA11: com o principal, mostra o selo e o aviso e não deixa remover', () => {
    render(
      <RemoveAddressDialog
        address={home}
        isSubmitting={false}
        onConfirm={vi.fn()}
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('ENDEREÇO PADRÃO')).toBeInTheDocument();
    expect(screen.getByText('Atenção')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remover endereço' })).toBeDisabled();
  });

  it('CA10: com o secundário, confirma a remoção e mostra o erro da API', async () => {
    const onConfirm = vi.fn();
    render(
      <RemoveAddressDialog
        address={{ ...home, isPrimary: false }}
        isSubmitting={false}
        errorMessage="Não foi possível remover"
        onConfirm={onConfirm}
        onClose={vi.fn()}
      />,
    );

    await userEvent.click(screen.getByRole('button', { name: 'Remover endereço' }));

    expect(onConfirm).toHaveBeenCalled();
    expect(screen.queryByText('ENDEREÇO PADRÃO')).not.toBeInTheDocument();
    expect(screen.getByText('Não foi possível remover')).toBeInTheDocument();
  });
});
