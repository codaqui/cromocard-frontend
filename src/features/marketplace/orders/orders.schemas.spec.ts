import { describe, expect, it } from 'vitest';

import { PROBLEM_DESCRIPTION_MAX_LENGTH, reportProblemSchema } from './orders.schemas';

const issueOf = (description: string) =>
  reportProblemSchema.safeParse({ description }).error?.issues[0]?.message;

describe('reportProblemSchema', () => {
  it('CA16: recusa a descrição vazia com "Descreva o problema."', () => {
    expect(issueOf('')).toBe('Descreva o problema.');
  });

  it('CA16: recusa a descrição só com espaços com "Descreva o problema."', () => {
    expect(issueOf('   \n  ')).toBe('Descreva o problema.');
  });

  it('CA17: aceita a descrição e tira os espaços das pontas', () => {
    expect(reportProblemSchema.parse({ description: '  Chegou amassada.  ' })).toEqual({
      description: 'Chegou amassada.',
    });
  });

  it('R15: aceita 500 caracteres e recusa 501', () => {
    const limit = 'a'.repeat(PROBLEM_DESCRIPTION_MAX_LENGTH);

    expect(reportProblemSchema.safeParse({ description: limit }).success).toBe(true);
    expect(reportProblemSchema.safeParse({ description: `${limit}a` }).success).toBe(false);
  });
});
