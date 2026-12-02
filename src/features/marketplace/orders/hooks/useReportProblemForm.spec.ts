import { act, renderHook, waitFor } from '@testing-library/react';
import type { FormEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';

import { useReportProblemForm } from './useReportProblemForm';

const submitEvent = () => ({ preventDefault: vi.fn(), persist: vi.fn() }) as unknown as FormEvent;

function typeDescription(
  field: ReturnType<typeof useReportProblemForm>['field'],
  description: string,
) {
  return act(() => field.onChange({ target: { name: 'description', value: description } }));
}

describe('useReportProblemForm', () => {
  it('CA17: envia a descrição sem os espaços das pontas', async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useReportProblemForm(onSubmit));

    await typeDescription(result.current.field, '  Não chegou.  ');
    act(() => result.current.submit(submitEvent()));

    await waitFor(() => expect(onSubmit).toHaveBeenCalledWith('Não chegou.'));
  });

  it('CA16: em branco, devolve "Descreva o problema." e não envia', async () => {
    const onSubmit = vi.fn();
    const { result } = renderHook(() => useReportProblemForm(onSubmit));

    await typeDescription(result.current.field, '   ');
    act(() => result.current.submit(submitEvent()));

    await waitFor(() => expect(result.current.error).toBe('Descreva o problema.'));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('R15: conta os caracteres digitados, com os espaços', async () => {
    const { result } = renderHook(() => useReportProblemForm(vi.fn()));

    await typeDescription(result.current.field, ' abc ');

    expect(result.current.length).toBe(5);
  });
});
