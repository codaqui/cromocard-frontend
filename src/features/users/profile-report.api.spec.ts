import { beforeEach, describe, expect, it, vi } from 'vitest';

import { profileReportApi } from './profile-report.api';
import { profileReportSchema } from './profile-report.schemas';

const api = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/lib/http', () => ({ api }));

beforeEach(() => api.post.mockReset());

describe('profileReportApi', () => {
  it('CA1: envia o motivo e o detalhe para a rota do perfil', async () => {
    await profileReportApi.create('u1', { reason: 'Tentativa de golpe', description: 'Pix' });
    expect(api.post).toHaveBeenCalledWith('/profiles/u1/reports', {
      reason: 'Tentativa de golpe',
      description: 'Pix',
    });
  });

  it('omite o detalhe vazio', async () => {
    await profileReportApi.create('u1', { reason: 'Outro motivo', description: '' });
    expect(api.post).toHaveBeenCalledWith('/profiles/u1/reports', {
      reason: 'Outro motivo',
      description: undefined,
    });
  });
});

describe('profileReportSchema', () => {
  it('CA2: exige o motivo', () => {
    const result = profileReportSchema.safeParse({ description: '' });
    expect(result.error?.issues[0]?.message).toBe('Escolha um motivo para enviar a denúncia.');
  });

  it('CA3: recusa detalhe com mais de 500 caracteres', () => {
    const result = profileReportSchema.safeParse({
      reason: 'Outro motivo',
      description: 'a'.repeat(501),
    });
    expect(result.error?.issues[0]?.message).toBe('Escreva os detalhes em até 500 caracteres.');
  });
});
