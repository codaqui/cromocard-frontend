import { z } from '@/lib/zod';

import {
  PROFILE_REPORT_DESCRIPTION_MAX_LENGTH,
  PROFILE_REPORT_REASONS,
  profileReportTexts,
} from './profile-report.labels';

export const profileReportSchema = z.object({
  reason: z.enum(PROFILE_REPORT_REASONS, { error: profileReportTexts.reasonRequired }),
  description: z
    .string()
    .trim()
    .max(PROFILE_REPORT_DESCRIPTION_MAX_LENGTH, { error: profileReportTexts.descriptionTooLong }),
});

export type ProfileReportValues = z.input<typeof profileReportSchema>;
export type ProfileReportRequest = z.output<typeof profileReportSchema>;
