import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { profileApi } from '../../profile.api';
import type { MyProfile, UserAddress } from '../../users.types';
import { ProfilePage } from './ProfilePage';

vi.mock('../../profile.api', () => ({
  profileApi: {
    getMe: vi.fn(),
    updateMe: vi.fn(),
    uploadAvatar: vi.fn(),
    removeAvatar: vi.fn(),
    listAddresses: vi.fn(),
    createAddress: vi.fn(),
    updateAddress: vi.fn(),
    makePrimaryAddress: vi.fn(),
    removeAddress: vi.fn(),
    lookupZipCode: vi.fn(),
  },
}));

vi.mock('../../users.api', () => ({ usersApi: { deleteMe: vi.fn() } }));

const api = vi.mocked(profileApi);

function buildMe(overrides: Partial<MyProfile> = {}): MyProfile {
  return {
    id: 'ana',
    name: 'Ana Colecionadora',
    email: 'ana@cromocard.dev',
    role: 'CUSTOMER',
    status: 'ACTIVE',
    emailVerified: true,
    createdAt: '2026-01-10T12:00:00.000Z',
    username: 'ana.tcg',
    phone: '(11) 91234-5678',
    profile: { bio: 'Coleciono Pokémon TCG.', avatarUrl: null },
    ...overrides,
  };
}

const home: UserAddress = {
  id: 'casa',
  label: 'Casa',
  zipCode: '01310-100',
  street: 'Avenida Paulista',
  number: '1000',
  complement: null,
  neighborhood: 'Bela Vista',
  city: 'São Paulo',
  state: 'SP',
  isPrimary: true,
};

const studio: UserAddress = {
  ...home,
  id: 'studio',
  label: 'Studio Campinas',
  zipCode: '13015-904',
  street: 'Rua Barão de Jaguara',
  number: '1481',
  complement: 'Sala 12',
  neighborhood: 'Centro',
  city: 'Campinas',
  isPrimary: false,
};

function renderPage(me = buildMe()) {
  api.getMe.mockResolvedValue(me);
  renderWithProviders({
    routes: [{ path: '/profile', element: <ProfilePage /> }],
    initialPath: '/profile',
    user: { id: me.id, role: me.role },
  });
  return userEvent.setup();
}

const personalForm = () => screen.findByRole('form', { name: 'Informações pessoais' });

beforeAll(() => {
  vi.stubGlobal(
    'URL',
    Object.assign(URL, { createObjectURL: () => 'blob:previa', revokeObjectURL: vi.fn() }),
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

beforeEach(() => {
  vi.clearAllMocks();
  api.listAddresses.mockResolvedValue([home, studio]);
});

describe('ProfilePage: informações pessoais', () => {
  it('CA1: salva a bio e mostra "Perfil atualizado"', async () => {
    const user = renderPage();
    api.updateMe.mockResolvedValue(buildMe({ profile: { bio: 'Nova bio', avatarUrl: null } }));
    const bio = within(await personalForm()).getByLabelText('Conte um pouco sobre você');

    await user.clear(bio);
    await user.type(bio, 'Nova bio');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(await screen.findByText('Perfil atualizado')).toBeInTheDocument();
    expect(screen.getByText('Suas alterações foram salvas.')).toBeInTheDocument();
    expect(api.updateMe.mock.calls[0]?.[0]).toMatchObject({ bio: 'Nova bio', username: 'ana.tcg' });
  });

  it('CA2: nome vazio mostra "Nome completo • informe o nome" e não salva', async () => {
    const user = renderPage();

    await user.clear(within(await personalForm()).getByLabelText('Nome Completo *'));
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(await screen.findByLabelText('Nome completo • informe o nome')).toBeInvalid();
    expect(api.updateMe).not.toHaveBeenCalled();
  });

  it('CA3: o @ repetido mostra a mensagem da API no campo', async () => {
    const user = renderPage();
    const message = 'Este nome de usuário já está em uso';
    api.updateMe.mockRejectedValue(
      new ApiError({
        status: 409,
        code: 'USERNAME_TAKEN',
        message,
        details: [{ field: 'username', message }],
      }),
    );

    await personalForm();
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(await screen.findByLabelText(`Nome de usuário • ${message}`)).toBeInvalid();
  });

  it('CA4: "Descartar" volta aos dados gravados', async () => {
    const user = renderPage();
    const name = within(await personalForm()).getByLabelText('Nome Completo *');

    await user.type(name, ' Silva');
    await user.click(screen.getByRole('button', { name: 'Descartar' }));

    expect(name).toHaveValue('Ana Colecionadora');
  });

  it('CA20 e CA25: recusa o @ fora da regra e o @ apagado', async () => {
    const user = renderPage();
    const username = within(await personalForm()).getByLabelText('Nome de usuário');

    await user.clear(username);
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect(
      await screen.findByLabelText('Nome de usuário • informe o nome de usuário'),
    ).toBeInvalid();

    await user.type(screen.getByLabelText(/^Nome de usuário/), 'Ana Colecionadora!');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect(
      await screen.findByLabelText(/use de 3 a 30 letras minúsculas, números, ponto ou _/),
    ).toBeInvalid();
    expect(api.updateMe).not.toHaveBeenCalled();
  });

  it('mostra o e-mail só para leitura com o selo, o papel e o ano de cadastro', async () => {
    renderPage();
    const email = within(await personalForm()).getByLabelText('E-mail');

    expect(email).toHaveAttribute('readonly');
    expect(screen.getByText('Verificado')).toBeInTheDocument();
    expect(screen.getByText('Colecionador')).toBeInTheDocument();
    expect(screen.getByText('Desde 2026')).toBeInTheDocument();
    expect(screen.getByText('22 / 300 caracteres')).toBeInTheDocument();
  });

  it('CA25: sem @, o cartão não mostra o @ nem o link', async () => {
    renderPage(buildMe({ username: null, role: 'SELLER', emailVerified: false }));

    expect(await screen.findByText('Vendedor')).toBeInTheDocument();
    expect(screen.queryByText(/cromocard\.com\.br\/u\/\S/)).not.toBeInTheDocument();
    expect(screen.queryByText('Verificado')).not.toBeInTheDocument();
  });

  it('mostra o erro quando o perfil não carrega', async () => {
    api.getMe.mockRejectedValue(new Error('fora do ar'));
    renderWithProviders({
      routes: [{ path: '/profile', element: <ProfilePage /> }],
      initialPath: '/profile',
      user: { id: 'ana', role: 'CUSTOMER' },
    });

    expect(await screen.findByText('Não foi possível carregar o seu perfil.')).toBeInTheDocument();
  });
});

describe('ProfilePage: foto', () => {
  const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(await screen.findByRole('button', { name: 'Alterar Foto' }));
    return screen.findByRole('dialog', { name: 'Alterar Foto do Perfil' });
  };

  it('CA5: envia o JPG escolhido e fecha o modal', async () => {
    const user = renderPage();
    const photo = { ...buildMe().profile, avatarUrl: 'https://cdn/ana.jpg' };
    api.uploadAvatar.mockResolvedValue(buildMe({ profile: photo }));
    const dialog = await openDialog(user);
    const file = new File(['jpg'], 'foto.jpg', { type: 'image/jpeg' });

    await user.upload(within(dialog).getByLabelText('Arquivo da foto'), file);
    await user.click(within(dialog).getByRole('button', { name: 'Aplicar e Salvar Foto' }));

    await waitFor(() => expect(api.uploadAvatar.mock.calls[0]?.[0]).toBe(file));
    expect(
      await screen.findByRole('img', { name: 'Foto de Ana Colecionadora' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('CA5: recusa o GIF e o arquivo acima de 4 MB sem enviar', async () => {
    const user = renderPage();
    const dialog = await openDialog(user);
    const input = within(dialog).getByLabelText('Arquivo da foto');

    fireEvent.change(input, {
      target: { files: [new File(['gif'], 'foto.gif', { type: 'image/gif' })] },
    });
    expect(
      await within(dialog).findByText('Envie uma imagem PNG, JPG ou WEBP.'),
    ).toBeInTheDocument();

    const big = new File([new Uint8Array(5 * 1024 * 1024)], 'grande.jpg', { type: 'image/jpeg' });
    fireEvent.change(input, { target: { files: [big] } });
    expect(await within(dialog).findByText(/A foto passa de 4 MB/)).toBeInTheDocument();
    expect(within(dialog).getByRole('button', { name: 'Aplicar e Salvar Foto' })).toBeDisabled();
    expect(api.uploadAvatar).not.toHaveBeenCalled();
  });

  it('CA21: "Remover Foto Atual" apaga a foto', async () => {
    const user = renderPage(buildMe({ profile: { bio: null, avatarUrl: 'https://cdn/ana.jpg' } }));
    api.removeAvatar.mockResolvedValue(undefined);
    const dialog = await openDialog(user);

    await user.click(within(dialog).getByRole('button', { name: 'Remover Foto Atual' }));

    await waitFor(() => expect(api.removeAvatar).toHaveBeenCalled());
    expect(await screen.findByText('Foto removida')).toBeInTheDocument();
  });

  it('CA21: a lixeira do cartão só funciona com foto', async () => {
    renderPage();

    expect(await screen.findByRole('button', { name: 'Remover foto' })).toBeDisabled();
  });
});

describe('ProfilePage: endereços', () => {
  const card = async (label: string) =>
    (await screen.findByRole('heading', { name: label })).closest('li') as HTMLElement;

  it('lista o principal e o secundário com os selos e o país', async () => {
    renderPage();

    expect(within(await card('Casa')).getByText('Endereço Principal (Padrão)')).toBeInTheDocument();
    expect(within(await card('Studio Campinas')).getByText('SECUNDÁRIO')).toBeInTheDocument();
    expect(
      within(await card('Studio Campinas')).getByText('CEP: 13015-904 • Brasil'),
    ).toBeInTheDocument();
  });

  it('CA9: "Tornar Padrão" passa o principal para o secundário', async () => {
    const user = renderPage();
    api.makePrimaryAddress.mockResolvedValue([
      { ...studio, isPrimary: true },
      { ...home, isPrimary: false },
    ]);

    await user.click(
      within(await card('Studio Campinas')).getByRole('button', { name: 'Tornar Padrão' }),
    );

    expect(await screen.findByText('Endereço principal atualizado')).toBeInTheDocument();
    expect(
      within(await card('Studio Campinas')).getByText('Endereço Principal (Padrão)'),
    ).toBeInTheDocument();
  });

  it('CA11: o principal não tem a lixeira habilitada', async () => {
    renderPage();

    const remove = within(await card('Casa')).getByRole('button', { name: 'Remover Casa' });
    expect(remove).toBeDisabled();
    expect(remove).toHaveAccessibleDescription(
      'Se este for o seu endereço principal, escolha outro como principal antes de remover.',
    );
    expect(
      within(await card('Casa')).getByText(
        'Se este for o seu endereço principal, escolha outro como principal antes de remover.',
      ),
    ).toBeVisible();
  });

  it('CA10: remove o secundário depois de confirmar', async () => {
    const user = renderPage();
    api.removeAddress.mockResolvedValue(undefined);

    await user.click(
      within(await card('Studio Campinas')).getByRole('button', {
        name: 'Remover Studio Campinas',
      }),
    );
    const dialog = await screen.findByRole('alertdialog', {
      name: 'Remover este endereço de entrega?',
    });
    expect(within(dialog).getByText('Atenção')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Remover endereço' }));

    await waitFor(() => expect(api.removeAddress.mock.calls[0]?.[0]).toBe('studio'));
    expect(await screen.findByText('Endereço removido')).toBeInTheDocument();
  });

  it('CA10: "Cancelar" não remove', async () => {
    const user = renderPage();

    await user.click(
      within(await card('Studio Campinas')).getByRole('button', {
        name: 'Remover Studio Campinas',
      }),
    );
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', { name: 'Cancelar' }),
    );

    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
    expect(api.removeAddress).not.toHaveBeenCalled();
  });
});

describe('ProfilePage: estados da lista e avisos', () => {
  it('mostra o vazio e o erro da lista de endereços', async () => {
    api.listAddresses.mockResolvedValueOnce([]);
    renderPage();
    expect(await screen.findByText('Nenhum endereço cadastrado ainda.')).toBeInTheDocument();
  });

  it('mostra o erro quando os endereços não carregam', async () => {
    api.listAddresses.mockRejectedValueOnce(new Error('fora do ar'));
    renderPage();
    expect(await screen.findByText('Não foi possível carregar os endereços.')).toBeInTheDocument();
  });

  it('aceita a foto arrastada para a área e fecha o aviso', async () => {
    const user = renderPage();
    api.removeAvatar.mockResolvedValue(undefined);
    await user.click(await screen.findByRole('button', { name: 'Alterar Foto' }));
    const dialog = await screen.findByRole('dialog', { name: 'Alterar Foto do Perfil' });
    const file = new File(['png'], 'arrastada.png', { type: 'image/png' });

    const dropzone = within(dialog).getByText('Clique ou arraste um novo arquivo aqui');
    fireEvent.dragOver(dropzone);
    fireEvent.drop(dropzone, {
      dataTransfer: { files: [file] },
    });

    expect(await within(dialog).findByText('arrastada.png')).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Cancelar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('fecha o aviso de perfil atualizado', async () => {
    const user = renderPage();
    api.updateMe.mockResolvedValue(buildMe());
    await personalForm();
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    await user.click(await screen.findByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText('Perfil atualizado')).not.toBeInTheDocument();
  });
});

describe('ProfilePage: formulário de endereço', () => {
  const openNew = async (user: ReturnType<typeof userEvent.setup>) => {
    await user.click(await screen.findByRole('button', { name: '+ Adicionar Novo Endereço' }));
    return screen.findByRole('dialog', { name: 'Novo endereço' });
  };

  it('CA22: "Buscar CEP" preenche logradouro, bairro, cidade e UF', async () => {
    const user = renderPage();
    api.lookupZipCode.mockResolvedValue({
      zipCode: '01310-100',
      street: 'Avenida Paulista',
      neighborhood: 'Bela Vista',
      city: 'São Paulo',
      state: 'SP',
    });
    const dialog = await openNew(user);

    await user.type(within(dialog).getByLabelText(/CEP \(CÓDIGO POSTAL\)/), '01310100');
    await user.click(within(dialog).getByRole('button', { name: 'Buscar CEP' }));

    await waitFor(() =>
      expect(within(dialog).getByLabelText(/LOGRADOURO/)).toHaveValue('Avenida Paulista'),
    );
    expect(within(dialog).getByLabelText(/BAIRRO/)).toHaveValue('Bela Vista');
    expect(within(dialog).getByLabelText(/ESTADO \(UF\)/)).toHaveValue('SP');
  });

  it.each([
    [404, 'CEP não encontrado. Preencha o endereço à mão.'],
    [503, 'A busca de CEP está fora do ar agora. Preencha o endereço à mão.'],
  ])('CA22: a busca com %i avisa e deixa preencher à mão', async (status, notice) => {
    const user = renderPage();
    api.lookupZipCode.mockRejectedValue(new ApiError({ status, code: 'X', message: 'x' }));
    const dialog = await openNew(user);

    await user.type(within(dialog).getByLabelText(/CEP \(CÓDIGO POSTAL\)/), '99999999');
    await user.click(within(dialog).getByRole('button', { name: 'Buscar CEP' }));

    expect(await within(dialog).findByText(notice)).toBeInTheDocument();
  });

  it('CA22: CEP incompleto não chama a busca', async () => {
    const user = renderPage();
    const dialog = await openNew(user);

    await user.type(within(dialog).getByLabelText(/CEP \(CÓDIGO POSTAL\)/), '0131');
    await user.click(within(dialog).getByRole('button', { name: 'Buscar CEP' }));

    expect(
      await within(dialog).findByText('Informe o CEP com 8 dígitos para buscar.'),
    ).toBeInTheDocument();
    expect(api.lookupZipCode).not.toHaveBeenCalled();
  });

  it('CA6 e CA7: sem número não salva; completo e marcado como principal, salva', async () => {
    const user = renderPage();
    api.createAddress.mockResolvedValue({ ...studio, id: 'novo', isPrimary: true });
    const dialog = await openNew(user);
    const fill = async (label: RegExp, value: string) =>
      user.type(within(dialog).getByLabelText(label), value);

    await fill(/CEP \(CÓDIGO POSTAL\)/, '04571010');
    await fill(/LOGRADOURO/, 'Avenida das Nações Unidas');
    await fill(/BAIRRO/, 'Cidade Monções');
    await fill(/CIDADE/, 'São Paulo');
    await user.selectOptions(within(dialog).getByLabelText(/ESTADO \(UF\)/), 'SP');
    await fill(/IDENTIFICAÇÃO/, 'Escritório');
    await user.click(within(dialog).getByLabelText('Definir como Endereço Principal'));
    await user.click(within(dialog).getByRole('button', { name: 'Salvar Endereço' }));
    expect(await within(dialog).findByText('Informe o número')).toBeInTheDocument();

    await fill(/NÚMERO/, '12901');
    await user.click(within(dialog).getByRole('button', { name: 'Salvar Endereço' }));

    await waitFor(() =>
      expect(api.createAddress.mock.calls[0]?.[0]).toMatchObject({
        number: '12901',
        isPrimary: true,
        complement: '',
      }),
    );
    expect(await screen.findByText('Endereço salvo')).toBeInTheDocument();
  });

  it('CA8: edita o complemento do secundário e envia só as mudanças', async () => {
    const user = renderPage();
    api.updateAddress.mockResolvedValue({ ...studio, complement: 'Sala 14' });

    await user.click(await screen.findByRole('button', { name: 'Editar Studio Campinas' }));
    const dialog = await screen.findByRole('dialog', { name: 'Editar Endereço' });
    const complement = within(dialog).getByLabelText('COMPLEMENTO (OPCIONAL)');
    await user.clear(complement);
    await user.type(complement, 'Sala 14');
    await user.click(within(dialog).getByRole('button', { name: 'Salvar Alterações' }));

    await waitFor(() => expect(api.updateAddress).toHaveBeenCalled());
    const [id, changes] = api.updateAddress.mock.calls[0] ?? [];
    expect(id).toBe('studio');
    expect(changes).toMatchObject({ complement: 'Sala 14' });
    expect(changes).not.toHaveProperty('isPrimary');
  });

  it('CA9: marcar o secundário como principal no editar envia isPrimary', async () => {
    const user = renderPage();
    api.updateAddress.mockResolvedValue({ ...studio, isPrimary: true });

    await user.click(await screen.findByRole('button', { name: 'Editar Studio Campinas' }));
    const dialog = await screen.findByRole('dialog', { name: 'Editar Endereço' });
    await user.click(within(dialog).getByLabelText('Definir como Endereço Principal'));
    await user.click(within(dialog).getByRole('button', { name: 'Salvar Alterações' }));

    await waitFor(() =>
      expect(api.updateAddress.mock.calls[0]?.[1]).toMatchObject({ isPrimary: true }),
    );
  });

  it('CA11: no editar do principal, "Remover este Endereço" fica desabilitado com o aviso', async () => {
    const user = renderPage();

    await user.click(await screen.findByRole('button', { name: 'Editar Casa' }));
    const dialog = await screen.findByRole('dialog', { name: 'Editar Endereço' });

    expect(within(dialog).getByRole('button', { name: 'Remover este Endereço' })).toBeDisabled();
    expect(within(dialog).getByLabelText('Definir como Endereço Principal')).toBeDisabled();
    expect(
      within(dialog).getByText(
        'Se este for o seu endereço principal, escolha outro como principal antes de remover.',
      ),
    ).toBeInTheDocument();
  });

  it('remove o secundário a partir do editar', async () => {
    const user = renderPage();
    api.removeAddress.mockResolvedValue(undefined);

    await user.click(await screen.findByRole('button', { name: 'Editar Studio Campinas' }));
    const dialog = await screen.findByRole('dialog', { name: 'Editar Endereço' });
    await user.click(within(dialog).getByRole('button', { name: 'Remover este Endereço' }));
    await user.click(
      within(await screen.findByRole('alertdialog')).getByRole('button', {
        name: 'Remover endereço',
      }),
    );

    await waitFor(() => expect(api.removeAddress.mock.calls[0]?.[0]).toBe('studio'));
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });
});
