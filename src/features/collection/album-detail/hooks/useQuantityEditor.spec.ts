import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useQuantityEditor } from './useQuantityEditor';

function renderEditor(quantity: number) {
  const onSave = vi.fn();
  const { result } = renderHook(() => useQuantityEditor(quantity, onSave));
  return { result, onSave };
}

describe('useQuantityEditor', () => {
  it('L4: o campo abre com a quantidade atual e salva o valor novo uma vez só, mesmo se sair do campo depois do Enter', () => {
    const { result, onSave } = renderEditor(3);
    act(() => result.current.start());
    expect(result.current.draft).toBe('3');
    act(() => result.current.change('5'));
    const { confirm } = result.current;

    act(() => confirm());
    act(() => confirm());

    expect(onSave).toHaveBeenCalledTimes(1);
    expect(onSave).toHaveBeenCalledWith(5);
    expect(result.current.isEditing).toBe(false);
    expect(result.current.error).toBeUndefined();
  });

  it('CA2: o valor inválido fica no campo com o alerta, sem salvar', () => {
    const { result, onSave } = renderEditor(3);
    act(() => result.current.start());
    act(() => result.current.change('-1'));

    act(() => result.current.confirm());

    expect(onSave).not.toHaveBeenCalled();
    expect(result.current.isEditing).toBe(true);
    expect(result.current.error).toBe('Informe um número inteiro de 1 a 999.');
  });
});
