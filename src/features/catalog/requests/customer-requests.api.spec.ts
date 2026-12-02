import { beforeEach, describe, expect, it, vi } from 'vitest';

import { customerRequestsApi } from './customer-requests.api';
import { imageFile } from './test/customerRequestFixtures';

const api = vi.hoisted(() => ({ get: vi.fn(), getPage: vi.fn(), post: vi.fn() }));

vi.mock('@/lib/http', () => ({ api }));

describe('customerRequestsApi', () => {
  beforeEach(() => vi.clearAllMocks());

  it('R5: busca as opções do formulário', async () => {
    await customerRequestsApi.options();

    expect(api.get).toHaveBeenCalledWith('/catalog-requests/options');
  });

  it('R14: busca as solicitações do cliente pela rota /me', async () => {
    await customerRequestsApi.listMine({ pageSize: 3 });

    expect(api.getPage).toHaveBeenCalledWith('/me/catalog-requests', { pageSize: 3 });
  });

  it('R7: envia a solicitação de carta', async () => {
    const input = {
      type: 'CARD' as const,
      data: {
        name: 'Messi',
        number: '10',
        albumId: null,
        categoryId: 'cat-futebol',
        rarityId: 'rar-lendaria',
        languageId: 'lang-pt',
        releaseYear: null,
        frontImageUrl: 'https://cdn/frente.png',
        backImageUrl: null,
      },
    };

    await customerRequestsApi.create(input);

    expect(api.post).toHaveBeenCalledWith('/catalog-requests', input);
  });

  it('R6: envia a foto para a pasta requests', async () => {
    const file = imageFile();

    await customerRequestsApi.uploadImage(file);

    const [path, form] = api.post.mock.calls[0] as [string, FormData];
    expect(path).toBe('/uploads');
    expect(form.get('folder')).toBe('requests');
    expect(form.get('file')).toBe(file);
  });
});
