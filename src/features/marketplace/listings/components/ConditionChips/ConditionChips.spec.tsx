import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { conditions } from '../../test/listingsFixtures';
import { ConditionChips } from './ConditionChips';

const renderChips = (status: 'loading' | 'error' | 'ready', retry = vi.fn()) => {
  const onChange = vi.fn();
  render(
    <ConditionChips options={{ items: conditions, status, retry }} value="" onChange={onChange} />,
  );
  return { onChange, retry };
};

describe('ConditionChips', () => {
  it('R3: escolhe a condição entre as que o catálogo lista', async () => {
    const { onChange } = renderChips('ready');

    await userEvent.click(screen.getByRole('radio', { name: 'Mint' }));

    expect(onChange).toHaveBeenCalledWith(conditions[0]?.id);
  });

  it('avisa enquanto as condições carregam', () => {
    renderChips('loading');

    expect(screen.getByText('Carregando as condições…')).toBeInTheDocument();
    expect(screen.queryByRole('radiogroup')).not.toBeInTheDocument();
  });

  it('avisa a falha ao carregar as condições e tenta de novo', async () => {
    const { retry } = renderChips('error');

    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível carregar as condições.');
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));

    expect(retry).toHaveBeenCalled();
  });
});
