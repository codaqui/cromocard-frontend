import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useLocation } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import { notificationsApi } from '../../notifications.api';
import { aNotification, countsOf, minutesAgo, pageOf } from '../../notifications.fixtures';
import { notificationsRoutes } from '../../notifications.routes';

vi.mock('../../notifications.api', () => ({
  notificationsApi: {
    list: vi.fn(),
    markAsRead: vi.fn(),
    markAllAsRead: vi.fn(),
    markAsUnread: vi.fn(),
    clearAll: vi.fn(),
    remove: vi.fn(),
  },
}));
vi.mock('../../favorites/favorites.api', () => ({
  favoritesApi: {
    summary: vi.fn(() => Promise.resolve({ cards: 14, albums: 8, groups: 6, total: 28 })),
  },
}));

const list = vi.mocked(notificationsApi.list);
const markAsRead = vi.mocked(notificationsApi.markAsRead);
const markAllAsRead = vi.mocked(notificationsApi.markAllAsRead);
const markAsUnread = vi.mocked(notificationsApi.markAsUnread);
const clearAll = vi.mocked(notificationsApi.clearAll);
const remove = vi.mocked(notificationsApi.remove);

const NOW = new Date('2026-11-29T15:00:00');
const YESTERDAY = 24 * 60 + 30;

const message = aNotification({
  id: 'n-msg',
  title: '@fabio.tcg',
  type: 'NEW_MESSAGE',
  category: 'MESSAGES',
  referenceLink: null,
  createdAt: minutesAgo(5, NOW),
});
const catalog = aNotification({ id: 'n-cat', createdAt: minutesAgo(30, NOW) });
const platform = aNotification({
  id: 'n-global',
  title: 'Manutenção programada no sábado',
  type: 'GLOBAL',
  referenceLink: null,
  createdAt: minutesAgo(60, NOW),
});
const older = aNotification({
  id: 'n-old',
  title: 'Novas regras para vendedores',
  type: 'GLOBAL',
  referenceLink: null,
  isRead: true,
  createdAt: minutesAgo(YESTERDAY, NOW),
});

const fourCounts = countsOf({ ALL: 4, UNREAD: 3, MESSAGES: 1, PLATFORM: 3 });

function Destination() {
  const { pathname, state } = useLocation() as { pathname: string; state: unknown };
  return <p>{`Destino ${pathname} ${JSON.stringify(state)}`}</p>;
}

function renderPage() {
  renderWithProviders({
    routes: [
      ...notificationsRoutes.filter(({ path }) => path === '/notificacoes'),
      { path: '*', element: <Destination /> },
    ],
    initialPath: '/notificacoes',
  });
}

const item = (name: string) => screen.findByRole('article', { name });
const groupNamed = (name: string) => screen.findByRole('region', { name });

describe('NotificationsPage', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(NOW);
    list.mockResolvedValue(pageOf([message, catalog, platform, older], fourCounts));
    markAsRead.mockResolvedValue({ ...catalog, isRead: true });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('CA1: lista da mais recente para a mais antiga, em HOJE e ANTERIORES, com as não lidas destacadas', async () => {
    renderPage();

    const today = await groupNamed('HOJE');
    const titles = within(today)
      .getAllByRole('heading', { level: 3 })
      .map((heading) => heading.textContent);
    expect(titles).toEqual([
      '@fabio.tcg',
      'Sua sugestão foi aprovada',
      'Manutenção programada no sábado',
    ]);
    expect(within(await groupNamed('ANTERIORES')).getByRole('article')).toHaveTextContent(
      'Novas regras para vendedores',
    );
    expect(screen.getAllByRole('img', { name: 'Não lida' })).toHaveLength(3);
    expect(screen.getByText('3 Não Lidas')).toBeInTheDocument();
    expect(list).toHaveBeenCalledWith({ filter: 'ALL', limit: 50, cursor: undefined });
  });

  it('CA12 (CCD056): o topo e a aba Meus Favoritos mostram o total de itens salvos', async () => {
    list.mockResolvedValue(pageOf([message], fourCounts));
    renderPage();

    expect(await screen.findByText('28 Itens Salvos')).toBeVisible();
    expect(screen.getByRole('link', { name: /Meus Favoritos/ })).toHaveTextContent('28');
  });

  it('CA2: a ação marca como lida, leva ao destino avisando que veio da notificação e recarrega as contagens', async () => {
    renderPage();

    await userEvent.click(
      within(await item('Sua sugestão foi aprovada')).getByRole('button', {
        name: 'Ver no Catálogo',
      }),
    );

    expect(markAsRead).toHaveBeenCalledWith('n-cat');
    expect(
      await screen.findByText('Destino /albuns/brasileirao {"fromNotification":true}'),
    ).toBeInTheDocument();
  });

  it('CA3 e R6: sem destino, marca como lida, continua na central e o contador de não lidas diminui 1', async () => {
    list
      .mockResolvedValueOnce(pageOf([message, catalog, platform, older], fourCounts))
      .mockResolvedValue(
        pageOf(
          [{ ...message, isRead: true }, catalog, platform, older],
          countsOf({ ALL: 4, UNREAD: 2, MESSAGES: 1, PLATFORM: 3 }),
        ),
      );
    renderPage();

    await userEvent.click(
      within(await item('@fabio.tcg')).getByRole('button', { name: '@fabio.tcg' }),
    );

    expect(markAsRead).toHaveBeenCalledWith('n-msg');
    expect(screen.getByRole('heading', { name: 'Notificações & Favoritos' })).toBeInTheDocument();
    expect(await screen.findByText('2 Não Lidas')).toBeInTheDocument();
    expect(list).toHaveBeenCalledTimes(2);
  });

  it('abrir uma notificação já lida não chama a API de novo', async () => {
    renderPage();

    await userEvent.click(
      within(await item('Novas regras para vendedores')).getByRole('button', {
        name: 'Novas regras para vendedores',
      }),
    );

    expect(markAsRead).not.toHaveBeenCalled();
  });

  it('CA20: o ✓ marca como lida sem sair, e o menu leva às preferências', async () => {
    renderPage();

    const target = await item('Sua sugestão foi aprovada');
    await userEvent.click(within(target).getByRole('button', { name: 'Marcar como lida' }));
    expect(markAsRead).toHaveBeenCalledWith('n-cat');
    expect(screen.queryByText(/Destino/)).not.toBeInTheDocument();

    await userEvent.click(within(target).getByRole('button', { name: 'Mais ações' }));
    await userEvent.click(screen.getByRole('menuitem', { name: 'Configurar este tipo de alerta' }));
    expect(await screen.findByText('Destino /configuracoes null')).toBeInTheDocument();
  });

  it('CA18: os filtros mostram as contagens e "Novas Mensagens" busca só as mensagens', async () => {
    renderPage();

    const filters = await screen.findByRole('group', { name: 'Filtrar notificações' });
    expect(await within(filters).findByRole('button', { name: 'Todas 4' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(
      within(filters).getByRole('button', { name: 'Avisos da Plataforma 3' }),
    ).toBeInTheDocument();

    list.mockResolvedValue(pageOf([message], fourCounts));
    await userEvent.click(within(filters).getByRole('button', { name: 'Novas Mensagens 1' }));

    expect(list).toHaveBeenLastCalledWith({ filter: 'MESSAGES', limit: 50, cursor: undefined });
    await vi.waitFor(() => expect(screen.getAllByRole('article')).toHaveLength(1));
  });

  it('CA17: "Carregar mais" busca a próxima página pelo cursor e some no fim', async () => {
    list.mockResolvedValueOnce(pageOf([message], fourCounts, 'n-msg'));
    list.mockResolvedValueOnce(pageOf([older], fourCounts));
    renderPage();

    await userEvent.click(await screen.findByRole('button', { name: 'Carregar mais' }));

    expect(await item('Novas regras para vendedores')).toBeInTheDocument();
    expect(list).toHaveBeenLastCalledWith({ filter: 'ALL', limit: 50, cursor: 'n-msg' });
    expect(screen.queryByRole('button', { name: 'Carregar mais' })).not.toBeInTheDocument();
  });

  it('CA22 e CCD054 CA12: com todas lidas, mostra "Tudo em dia!", sem HOJE, e as lidas em ANTERIORES', async () => {
    const read = { ...platform, isRead: true };
    list.mockResolvedValue(pageOf([read, older], countsOf({ ALL: 2, PLATFORM: 2 })));
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Tudo em dia!' })).toBeInTheDocument();
    expect(within(await groupNamed('ANTERIORES')).getAllByRole('article')).toHaveLength(2);
    expect(screen.queryByRole('region', { name: 'HOJE' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Configurar alertas' })).toHaveAttribute(
      'href',
      '/configuracoes',
    );
  });

  it('CA4: sem nenhuma notificação, mostra "Nenhuma notificação encontrada"', async () => {
    list.mockResolvedValue(pageOf([], countsOf()));
    renderPage();

    expect(
      await screen.findByRole('heading', { name: 'Nenhuma notificação encontrada' }),
    ).toBeInTheDocument();
    expect(screen.queryByText('Tudo em dia!')).not.toBeInTheDocument();
  });

  it('CA10: mostra o carregamento e, se a busca falha, o aviso de erro em vez da central vazia', async () => {
    let fail: (error: Error) => void = () => undefined;
    const pending = new Promise<never>((_resolve, reject) => {
      fail = reject;
    });
    pending.catch(() => undefined);
    list.mockReturnValue(pending);
    renderPage();

    expect(await screen.findByText('Carregando notificações…')).toBeInTheDocument();
    fail(new Error('falhou'));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível carregar as notificações. Tente de novo.',
    );
    expect(screen.queryByText('Nenhuma notificação encontrada')).not.toBeInTheDocument();
  });

  it('a aba "Meus Favoritos" leva aos favoritos e "Configurar Alertas" às configurações', async () => {
    renderPage();

    expect(await screen.findByRole('link', { name: 'Meus Favoritos' })).toHaveAttribute(
      'href',
      '/favoritos',
    );
    expect(screen.getByRole('link', { name: 'Configurar Alertas' })).toHaveAttribute(
      'href',
      '/configuracoes',
    );
  });

  describe('Marcar todas como lidas (CCD054)', () => {
    const allRead = [message, catalog, platform].map((item) => ({ ...item, isRead: true }));
    const markAllButton = async () => {
      await screen.findByText(/\d+ Não Lidas/);
      return screen.getByRole('button', { name: 'Marcar todas como lidas' });
    };

    beforeEach(() => {
      markAllAsRead.mockResolvedValue({ ids: ['n-msg', 'n-cat', 'n-global'] });
      markAsUnread.mockResolvedValue({ updated: 3 });
    });

    it('CA4: marca todas, zera "Não Lidas", mostra "Tudo em dia!", tira HOJE e oferece "Desfazer"', async () => {
      renderPage();
      await screen.findByText('3 Não Lidas');
      list.mockResolvedValue(pageOf([...allRead, older], countsOf({ ALL: 4, PLATFORM: 3 })));

      await userEvent.click(await markAllButton());

      expect(await screen.findByText('3 notificações marcadas como lidas')).toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'Desfazer' })).toBeInTheDocument();
      expect(await screen.findByText('0 Não Lidas')).toBeInTheDocument();
      expect(screen.getByRole('heading', { name: 'Tudo em dia!' })).toBeInTheDocument();
      expect(screen.queryByRole('region', { name: 'HOJE' })).not.toBeInTheDocument();
    });

    it('CA10: "Desfazer" volta a não lidas exatamente as que acabaram de ser marcadas', async () => {
      renderPage();
      await userEvent.click(await markAllButton());
      list.mockResolvedValue(pageOf([message, catalog, platform, older], fourCounts));

      await userEvent.click(await screen.findByRole('button', { name: 'Desfazer' }));

      expect(markAsUnread.mock.calls[0]?.[0]).toEqual(['n-msg', 'n-cat', 'n-global']);
      expect(await screen.findByText('3 Não Lidas')).toBeInTheDocument();
      expect(screen.queryByText('3 notificações marcadas como lidas')).not.toBeInTheDocument();
    });

    it('CA6: se a API falha, a central continua igual e aparece o aviso de erro', async () => {
      markAllAsRead.mockRejectedValue(new Error('falhou'));
      renderPage();
      await screen.findByText('3 Não Lidas');

      await userEvent.click(await markAllButton());

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível concluir a ação. Tente de novo.',
      );
      expect(screen.getByText('3 Não Lidas')).toBeInTheDocument();
    });

    it('enquanto marca, o botão fica desabilitado e um segundo clique não chama de novo', async () => {
      markAllAsRead.mockReturnValue(new Promise(() => undefined));
      renderPage();
      const button = await markAllButton();

      await userEvent.click(button);
      await userEvent.click(button);

      expect(button).toBeDisabled();
      expect(markAllAsRead).toHaveBeenCalledOnce();
    });

    it('CA13: com um filtro aplicado, marcar todas continua valendo para a central inteira', async () => {
      renderPage();
      await userEvent.click(await screen.findByRole('button', { name: /Novas Mensagens/ }));

      await userEvent.click(await markAllButton());

      await waitFor(() => expect(markAllAsRead).toHaveBeenCalledOnce());
      expect(markAllAsRead.mock.calls[0]).toEqual([]);
    });

    it('se nenhuma mudou (já lidas em outra aba), não mostra aviso nem "Desfazer"', async () => {
      markAllAsRead.mockResolvedValue({ ids: [] });
      renderPage();

      await userEvent.click(await markAllButton());

      await waitFor(() => expect(markAllAsRead).toHaveBeenCalledOnce());
      expect(screen.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument();
      expect(screen.queryByText(/marcadas? como lidas?/)).not.toBeInTheDocument();
    });

    it('sem não lidas, o botão fica desabilitado', async () => {
      list.mockResolvedValue(pageOf([older], countsOf({ ALL: 1, PLATFORM: 1 })));
      renderPage();
      await screen.findByText('0 Não Lidas');

      expect(await markAllButton()).toBeDisabled();
    });
  });

  describe('Limpar notificações (CCD054)', () => {
    const clearButton = async () => {
      await screen.findByText(/\d+ Não Lidas/);
      return screen.getByRole('button', { name: 'Limpar notificações' });
    };

    beforeEach(() => {
      clearAll.mockResolvedValue(undefined);
    });

    it('CA1: pede confirmação e, confirmada, a central fica vazia e avisa que foi limpa', async () => {
      renderPage();
      await screen.findByText('3 Não Lidas');
      list.mockResolvedValue(pageOf([], countsOf()));

      await userEvent.click(await clearButton());
      const dialog = await screen.findByRole('alertdialog', { name: 'Limpar a central?' });
      expect(dialog).toHaveTextContent(
        'Todas as notificações saem da central. Esta ação não pode ser desfeita.',
      );
      await userEvent.click(within(dialog).getByRole('button', { name: 'Limpar notificações' }));

      expect(await screen.findByText('Central de notificações limpa.')).toBeInTheDocument();
      expect(
        await screen.findByRole('heading', { name: 'Nenhuma notificação encontrada' }),
      ).toBeInTheDocument();
      expect(clearAll).toHaveBeenCalledOnce();
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    });

    it('CA2: cancelar fecha a confirmação sem chamar a API e mantém as notificações', async () => {
      renderPage();

      await userEvent.click(await clearButton());
      await userEvent.click(await screen.findByRole('button', { name: 'Cancelar' }));

      expect(clearAll).not.toHaveBeenCalled();
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(within(await groupNamed('HOJE')).getAllByRole('article')).toHaveLength(3);
    });

    it('R6: enquanto limpa, a confirmação continua aberta e o botão do topo fica desabilitado', async () => {
      clearAll.mockReturnValue(new Promise(() => undefined));
      renderPage();
      const topButton = await clearButton();

      await userEvent.click(topButton);
      const dialog = await screen.findByRole('alertdialog');
      await userEvent.click(within(dialog).getByRole('button', { name: 'Limpar notificações' }));
      await userEvent.keyboard('{Escape}');

      expect(screen.getByRole('alertdialog')).toBeInTheDocument();
      expect(topButton).toBeDisabled();
      expect(screen.queryByText('Central de notificações limpa.')).not.toBeInTheDocument();
    });

    it('CA3: com a central vazia, avisa que já está vazia sem pedir confirmação nem chamar a API', async () => {
      list.mockResolvedValue(pageOf([], countsOf()));
      renderPage();
      await screen.findByRole('heading', { name: 'Nenhuma notificação encontrada' });

      await userEvent.click(await clearButton());

      expect(await screen.findByText('Sua central já está vazia.')).toBeInTheDocument();
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
      expect(clearAll).not.toHaveBeenCalled();
    });

    it('CA6: se a API falha, as notificações continuam e aparece o aviso de erro', async () => {
      clearAll.mockRejectedValue(new Error('falhou'));
      renderPage();

      await userEvent.click(await clearButton());
      const dialog = await screen.findByRole('alertdialog');
      await userEvent.click(within(dialog).getByRole('button', { name: 'Limpar notificações' }));

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível concluir a ação. Tente de novo.',
      );
      expect(within(await groupNamed('HOJE')).getAllByRole('article')).toHaveLength(3);
    });

    it('CA13: com um filtro aplicado, limpar continua valendo para a central inteira', async () => {
      renderPage();
      await userEvent.click(await screen.findByRole('button', { name: /Novas Mensagens/ }));

      await userEvent.click(await clearButton());
      await userEvent.click(
        within(await screen.findByRole('alertdialog')).getByRole('button', {
          name: 'Limpar notificações',
        }),
      );

      expect(clearAll.mock.calls[0]).toEqual([]);
    });
  });

  describe('Excluir notificação (CCD054)', () => {
    const removeFromMenu = async (title: string) => {
      const article = await item(title);
      await userEvent.click(within(article).getByRole('button', { name: 'Mais ações' }));
      await userEvent.click(within(article).getByRole('menuitem', { name: 'Excluir notificação' }));
    };

    it('CA11: exclui pelo menu ⋮, a notificação sai da central e aparece "Notificação excluída."', async () => {
      remove.mockResolvedValue(undefined);
      renderPage();
      await item('@fabio.tcg');
      list.mockResolvedValue(
        pageOf([catalog, platform, older], countsOf({ ALL: 3, UNREAD: 2, PLATFORM: 3 })),
      );

      await removeFromMenu('@fabio.tcg');

      expect(remove.mock.calls[0]?.[0]).toBe('n-msg');
      expect(await screen.findByText('Notificação excluída.')).toBeInTheDocument();
      await waitFor(() =>
        expect(screen.queryByRole('article', { name: '@fabio.tcg' })).not.toBeInTheDocument(),
      );
    });

    it('depois de escolher uma opção, o foco volta para o botão do menu', async () => {
      remove.mockReturnValue(new Promise(() => undefined));
      renderPage();
      const article = await item('@fabio.tcg');
      const trigger = within(article).getByRole('button', { name: 'Mais ações' });

      await userEvent.click(trigger);
      await userEvent.click(within(article).getByRole('menuitem', { name: 'Excluir notificação' }));

      expect(trigger).toHaveFocus();
    });

    it('excluir e depois marcar todas mostra um aviso só, o mais recente', async () => {
      remove.mockResolvedValue(undefined);
      renderPage();

      await removeFromMenu('@fabio.tcg');
      await screen.findByText('Notificação excluída.');
      await userEvent.click(await screen.findByRole('button', { name: /Marcar todas como lidas/ }));

      expect(await screen.findByText('3 notificações marcadas como lidas')).toBeInTheDocument();
      expect(screen.queryByText('Notificação excluída.')).not.toBeInTheDocument();
      expect(screen.getAllByRole('status').filter((region) => region.textContent)).toHaveLength(1);
    });

    it('CA6: se a API falha, a notificação continua e aparece o aviso de erro', async () => {
      remove.mockRejectedValue(new Error('falhou'));
      renderPage();

      await removeFromMenu('@fabio.tcg');

      expect(await screen.findByRole('alert')).toHaveTextContent(
        'Não foi possível concluir a ação. Tente de novo.',
      );
      expect(screen.getByRole('article', { name: '@fabio.tcg' })).toBeInTheDocument();
    });
  });
});
