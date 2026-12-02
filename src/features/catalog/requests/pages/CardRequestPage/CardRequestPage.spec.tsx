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
import { CardRequestPage } from './CardRequestPage';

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
    routes: [{ path: '/cartas/solicitar', element: <CardRequestPage /> }],
    initialPath: '/cartas/solicitar',
    user: { id: 'user-ana', role: 'CUSTOMER' },
  });
  return userEvent.setup();
}

type User = ReturnType<typeof userEvent.setup>;

async function fillAndSend(user: User) {
  await user.type(await screen.findByLabelText('Nome Oficial da Carta / Cromo'), 'Lionel Messi');
  await user.type(screen.getByLabelText('Número no Set / Edição'), 'GB-10');
  await user.selectOptions(screen.getByLabelText('Álbum ou Edição Principal'), 'album-copa');
  await user.selectOptions(screen.getByLabelText('Raridade Estimada'), 'rar-lendaria');
  await user.selectOptions(screen.getByLabelText('Idioma da Carta'), 'lang-pt');
  await user.upload(screen.getByLabelText('Foto da frente da carta'), imageFile());
  await screen.findByText('Pronto para conferência');
  await user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));
}

const preview = () => within(screen.getByRole('region', { name: 'Prévia no catálogo' }));

describe('CardRequestPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    api.options.mockResolvedValue(cardRequestOptions);
    api.listMine.mockResolvedValue(pageOf([myRequest()], 3));
    api.uploadImage.mockResolvedValue({ url: FRONT_URL, key: 'k' });
    api.create.mockResolvedValue(myRequest({ id: 'req-novo' }));
  });

  it('R3: mostra o caminho, o título, o texto de apoio e "Voltar aos álbuns"', async () => {
    renderPage();

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Solicitar cadastro da carta' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Não achou a carta no catálogo\?/)).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Caminho' })).toHaveTextContent(
      'InícioÁlbunsSolicitar CadastroNova Carta',
    );
    expect(screen.getByRole('link', { name: 'Voltar aos álbuns' })).toHaveAttribute(
      'href',
      '/albuns',
    );
  });

  it('R14: mostra as últimas solicitações e o total em "Minhas Solicitações Anteriores"', async () => {
    renderPage();

    expect(
      await screen.findByRole('link', { name: /Minhas Solicitações Anteriores\s*3/ }),
    ).toHaveAttribute('href', '/solicitacoes');
    expect(screen.getByRole('region', { name: 'Minhas solicitações' })).toHaveTextContent(
      'Lionel Messi - Golden Ball #GB-10',
    );
    expect(api.listMine).toHaveBeenCalledWith({ pageSize: 3 });
  });

  it('R13: a prévia acompanha o que o cliente digita, sem preço', async () => {
    const user = renderPage();

    await user.type(await screen.findByLabelText('Nome Oficial da Carta / Cromo'), 'Lionel Messi');
    await user.selectOptions(screen.getByLabelText('Álbum ou Edição Principal'), 'album-copa');

    expect(preview().getByText('Lionel Messi')).toBeInTheDocument();
    expect(preview().getByText('Copa do Mundo 2026 • Futebol')).toBeInTheDocument();
    expect(preview().getByText('Panini')).toBeInTheDocument();
    expect(screen.queryByText(/R\$/)).not.toBeInTheDocument();
  });

  it('CA1: envia a carta e mostra "Solicitação enviada" com o status "Em análise"', async () => {
    const user = renderPage();

    await fillAndSend(user);

    const dialog = await screen.findByRole('dialog', { name: 'Solicitação enviada' });
    const [input] = api.create.mock.calls[0] ?? [];
    expect(input?.type).toBe('CARD');
    expect(input?.data).toMatchObject({
      albumId: 'album-copa',
      categoryId: 'cat-futebol',
      frontImageUrl: FRONT_URL,
    });
    expect(dialog).toHaveTextContent('Em análise');
    expect(dialog).toHaveTextContent('Futebol');
    expect(api.listMine).toHaveBeenCalledTimes(2);
  });

  it('CA6: "Solicitar Outra Carta" volta ao formulário vazio', async () => {
    const user = renderPage();
    await fillAndSend(user);

    await user.click(await screen.findByRole('button', { name: 'Solicitar Outra Carta' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByLabelText('Nome Oficial da Carta / Cromo')).toHaveValue('');
    expect(screen.getByText('Arraste a foto da frente ou clique')).toBeInTheDocument();
  });

  it('R10: o erro da API aparece e o formulário continua preenchido', async () => {
    api.create.mockRejectedValue(
      new ApiError({
        status: 422,
        code: 'INVALID_REFERENCE',
        message: 'A solicitação cita um item que não está disponível no catálogo',
      }),
    );
    const user = renderPage();

    await fillAndSend(user);

    expect(await screen.findByRole('alert')).toHaveTextContent('não está disponível no catálogo');
    expect(screen.getByLabelText('Nome Oficial da Carta / Cromo')).toHaveValue('Lionel Messi');
  });

  it('mostra o carregando e o erro das opções', async () => {
    api.options.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL', message: 'Falhou' }),
    );
    renderPage();

    expect(
      await screen.findByText('Não foi possível carregar o formulário. Tente de novo.'),
    ).toBeInTheDocument();
  });
});
