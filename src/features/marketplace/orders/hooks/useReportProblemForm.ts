import { zodResolver } from '@hookform/resolvers/zod';
import type { FormEvent } from 'react';
import { useForm, useWatch } from 'react-hook-form';

import { reportProblemSchema } from '../orders.schemas';

export function useReportProblemForm(onSubmit: (description: string) => void) {
  const { register, handleSubmit, formState, control } = useForm({
    resolver: zodResolver(reportProblemSchema),
    defaultValues: { description: '' },
  });
  const description = useWatch({ control, name: 'description' });

  const submit = (event: FormEvent) =>
    void handleSubmit((values) => onSubmit(values.description))(event);

  return {
    field: register('description'),
    error: formState.errors.description?.message,
    length: description.length,
    submit,
  };
}
