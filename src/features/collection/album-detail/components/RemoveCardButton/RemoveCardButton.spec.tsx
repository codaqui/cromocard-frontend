import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { RemoveCardButton } from './RemoveCardButton';

describe('RemoveCardButton', () => {
  it('L2: a lixeira é o "Remover da coleção", com o texto de ajuda, e abre a confirmação', async () => {
    const onClick = vi.fn();
    render(<RemoveCardButton disabled={false} onClick={onClick} />);
    const trash = screen.getByRole('button', { name: 'Remover da coleção' });

    await userEvent.click(trash);

    expect(trash).toHaveAttribute('title', 'Remover da coleção');
    expect(onClick).toHaveBeenCalledOnce();
  });

  it('CA4: com a quantidade em 0, a lixeira fica desabilitada', () => {
    render(<RemoveCardButton disabled onClick={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Remover da coleção' })).toBeDisabled();
  });
});
