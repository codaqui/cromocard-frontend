import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { customerRequestsApi } from '../../customer-requests.api';
import {
  cardRequestOptions,
  FRONT_URL,
  imageFile,
  myRequest,
  pageOf,
} from '../../test/customerRequestFixtures';
import { AlbumRequestPage } from './AlbumRequestPage';

vi.mock('../../customer-requests.api', () => ({
  customerRequestsApi: {
    options: vi.fn(),
    listMine: vi.fn(),
    create: vi.fn(),
    uploadImage: vi.fn(),
  },
}));

const api = vi.mocked(customerRequestsApi);

function renderPage() {
  renderWithProviders({
    routes: [{ path: '/albuns/solicitar', element: <AlbumRequestPage /> }],
    initialPath: '/albuns/solicitar',
    user: { id: 'user-ana', role: 'CUSTOMER' },
  });
  return userEvent.setup();
}

type User = ReturnType<typeof userEvent.setup>;

async function fillRequired(user: User) {
  await user.type(await screen.findByLabelText('Nome do álbum'), 'Panini Brasileirão 2026');
  await user.type(screen.getByLabelText('Ano de lançamento'), '2026');
  await user.type(screen.getByLabelText('Editora ou fabricante'), 'Panini');
  await user.click(screen.getByRole('radio', { name: 'Futebol' }));
}

async function fillAndSend(user: User) {
  await fillRequired(user);
  await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));
}

const preview = () => within(screen.getByRole('region', { name: 'Prévia no catálogo' }));

describe('AlbumRequestPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.options.mockResolvedValue(cardRequestOptions);
    api.listMine.mockResolvedValue(
      pageOf([myRequest({ type: 'ALBUM', name: 'Copa do Mundo 2022', number: null })], 5),
    );
    api.uploadImage.mockResolvedValue({ url: FRONT_URL, key: 'k' });
    api.create.mockResolvedValue(myRequest({ id: 'req-novo', type: 'ALBUM' }));
  });

  it('R2: mostra o caminho "Novo Álbum", o título "Solicitar álbum" e o texto de apoio', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Solicitar álbum' }),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        'Não achou o álbum no catálogo? Informe os dados e a equipe da CromoCard analisa o pedido.',
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent(
      'InícioÁlbunsSolicitar CadastroNovo Álbum',
    );
  });

  it('CA11: mostra as últimas solicitações com o status e o total em "Minhas Solicitações Anteriores"', async () => {
    renderPage();

    expect(
      await screen.findByRole('link', { name: /Minhas Solicitações Anteriores\s*5/ }),
    ).toBeInTheDocument();
    const mine = screen.getByRole('region', { name: 'Minhas solicitações' });
    expect(mine).toHaveTextContent('Copa do Mundo 2022');
    expect(mine).toHaveTextContent('Em análise');
  });

  it('R12: a prévia mostra o nome, a editora e a franquia enquanto o cliente digita, sem preço', async () => {
    const user = renderPage();

    await screen.findByRole('region', { name: 'Prévia no catálogo' });
    expect(preview().getByText('Nome do álbum')).toBeInTheDocument();
    await fillRequired(user);

    expect(preview().getByText('Panini Brasileirão 2026')).toBeInTheDocument();
    expect(preview().getByText('Panini • Futebol')).toBeInTheDocument();
    expect(preview().getByText('2026')).toBeInTheDocument();
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
  });

  it('CA1: envia o álbum e mostra "Solicitação enviada" com "Acompanhar solicitações (n)"', async () => {
    const user = renderPage();
    await user.upload(await screen.findByLabelText('Foto da capa'), imageFile('capa.png'));
    await screen.findByText('Pronto para conferência');

    await fillAndSend(user);

    const dialog = await screen.findByRole('dialog', { name: 'Solicitação enviada' });
    const [input] = api.create.mock.calls[0] ?? [];
    expect(input).toEqual({
      type: 'ALBUM',
      data: {
        title: 'Panini Brasileirão 2026',
        publisher: 'Panini',
        year: 2026,
        categoryId: 'cat-futebol',
        totalCards: null,
        referenceUrl: null,
        languageCode: null,
        coverUrl: FRONT_URL,
      },
    });
    expect(dialog).toHaveTextContent('Em análise');
    expect(dialog).toHaveTextContent('1 Foto Anexada (Capa)');
    expect(
      within(dialog).getByRole('link', { name: /Acompanhar solicitações \(\d+\)/ }),
    ).toBeInTheDocument();
  });

  it('CA2: sem os opcionais, envia só com nome, editora, ano e franquia', async () => {
    const user = renderPage();

    await fillAndSend(user);

    const dialog = await screen.findByRole('dialog', { name: 'Solicitação enviada' });
    expect(api.create.mock.calls[0]?.[0].data).toMatchObject({ coverUrl: null, totalCards: null });
    expect(dialog).toHaveTextContent('Sem foto da capa');
  });

  it('R7: "Solicitar outro álbum" volta ao formulário vazio', async () => {
    const user = renderPage();
    await fillAndSend(user);

    await user.click(await screen.findByRole('button', { name: 'Solicitar outro álbum' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Nome do álbum')).toHaveValue('');
  });

  it('CA5: a API fora do ar mostra a mensagem de erro e o formulário continua preenchido', async () => {
    api.create.mockRejectedValue(
      new ApiError({
        status: 503,
        code: 'NETWORK_ERROR',
        message: 'Não foi possível conectar à API',
      }),
    );
    const user = renderPage();

    await fillAndSend(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('Não foi possível conectar à API');
    expect(screen.getByLabelText('Nome do álbum')).toHaveValue('Panini Brasileirão 2026');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('mostra o erro quando as opções não carregam', async () => {
    api.options.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'Falhou' }),
    );
    renderPage();

    expect(
      await screen.findByText('Não foi possível carregar o formulário. Tente de novo.'),
    ).toBeInTheDocument();
  });
});
