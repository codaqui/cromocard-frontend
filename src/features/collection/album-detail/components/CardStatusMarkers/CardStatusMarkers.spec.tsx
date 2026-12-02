import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { CollectionCardStatus } from '../../album-detail.types';
import { CardStatusMarkers } from './CardStatusMarkers';

function renderMarkers(status: CollectionCardStatus) {
  const onMark = vi.fn();
  render(<CardStatusMarkers status={status} onMark={onMark} />);
  const marker = (name: string) => screen.getByRole('button', { name });
  return { onMark, marker };
}

describe('CardStatusMarkers', () => {
  it('CA4: na carta faltante, "Falta" fica selecionado e desabilitado', () => {
    const { marker } = renderMarkers('MISSING');

    expect(marker('Falta')).toBeDisabled();
    expect(marker('Falta')).toHaveAttribute('aria-pressed', 'true');
    expect(marker('Possuo')).toBeEnabled();
    expect(marker('Repetida')).toBeEnabled();
  });

  it('CA11: na carta possuída, "Possuo" fica desabilitado', () => {
    const { marker } = renderMarkers('OWNED');

    expect(marker('Possuo')).toBeDisabled();
    expect(marker('Falta')).toBeEnabled();
  });

  it('CA12: na carta repetida, "Repetida" fica selecionado e desabilitado', () => {
    const { marker } = renderMarkers('DUPLICATE');

    expect(marker('Repetida')).toBeDisabled();
    expect(marker('Repetida')).toHaveAttribute('aria-pressed', 'true');
    expect(marker('Possuo')).toHaveAttribute('aria-pressed', 'false');
  });

  it('R2: o clique num marcador marca a carta com o status dele', async () => {
    const { marker, onMark } = renderMarkers('OWNED');

    await userEvent.click(marker('Repetida'));
    await userEvent.click(marker('Possuo'));

    expect(onMark.mock.calls).toEqual([['DUPLICATE']]);
  });
});
