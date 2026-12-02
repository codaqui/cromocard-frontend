import { z } from '@/lib/zod';

export const PROBLEM_DESCRIPTION_MAX_LENGTH = 500;

export const reportProblemSchema = z.object({
  description: z
    .string()
    .trim()
    .min(1, { error: 'Descreva o problema.' })
    .max(PROBLEM_DESCRIPTION_MAX_LENGTH),
});

export type ReportProblemValues = z.infer<typeof reportProblemSchema>;
