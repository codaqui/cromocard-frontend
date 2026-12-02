import { useMutation } from '@tanstack/react-query';

import { profileReportApi } from './profile-report.api';
import type { ProfileReportRequest } from './profile-report.schemas';

export function useReportProfile(userId: string) {
  return useMutation({
    mutationFn: (request: ProfileReportRequest) => profileReportApi.create(userId, request),
  });
}
