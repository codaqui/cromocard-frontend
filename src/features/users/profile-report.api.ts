import { api } from '@/lib/http';

import type { ProfileReportRequest } from './profile-report.schemas';

export interface CreatedProfileReport {
  id: string;
  status: 'PENDING';
}

export const profileReportApi = {
  create: (userId: string, { reason, description }: ProfileReportRequest) =>
    api.post<CreatedProfileReport>(`/profiles/${userId}/reports`, {
      reason,
      description: description || undefined,
    }),
};
