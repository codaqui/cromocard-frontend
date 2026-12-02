import { zodResolver } from '@hookform/resolvers/zod';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ApiError } from '@/lib/api-error';

import { profileReportTexts } from '../profile-report.labels';
import { useReportProfile } from '../profile-report.queries';
import {
  type ProfileReportRequest,
  type ProfileReportValues,
  profileReportSchema,
} from '../profile-report.schemas';

const failureOf = (error: unknown) =>
  error instanceof ApiError && error.code === 'REPORT_ALREADY_PENDING'
    ? profileReportTexts.alreadyReported
    : profileReportTexts.failure;

export function useProfileReportForm(userId: string, onDone: () => void) {
  const form = useForm<ProfileReportValues, unknown, ProfileReportRequest>({
    resolver: zodResolver(profileReportSchema),
    defaultValues: { description: '' },
  });
  const [failure, setFailure] = useState<string>();
  const report = useReportProfile(userId);

  const submit = form.handleSubmit(async (values) => {
    setFailure(undefined);
    try {
      await report.mutateAsync(values);
      onDone();
    } catch (error) {
      setFailure(failureOf(error));
    }
  });

  return { form, failure, submit, pending: report.isPending };
}

export type ProfileReportForm = ReturnType<typeof useProfileReportForm>;
