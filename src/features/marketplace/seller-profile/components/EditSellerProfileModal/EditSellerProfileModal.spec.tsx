import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import type { SellerProfile } from '../../seller-profile.types';
import { EditSellerProfileModal } from './EditSellerProfileModal';

const get = vi.hoisted(() => vi.fn());
const update = vi.hoisted(() => vi.fn());
const uploadLogo = vi.hoisted(() => vi.fn());

vi.mock('../../seller-profile.api', () => ({ sellerProfileApi: { get, update, uploadLogo } }));

const PROFILE: SellerProfile = {
  storeName: 'Elisa Cartas Raras',
  storeNameEditable: true,
  username: 'elisa.raras',
  bio: 'Vendo cartas raras.',
  avatarUrl: null,
};

const onClose = vi.fn();
const onSaved = vi.fn();

function renderModal(profile: SellerProfile = PROFILE) {
  get.mockResolvedValue(profile);
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <EditSellerProfileModal onClose={onClose} onSaved={onSaved} />
    </QueryClientProvider>,
  );
}

const storeName = () => screen.findByLabelText('Nome da loja');
const save = () => userEvent.click(screen.getByRole('button', { name: /Salvar Perfil/ }));

describe('EditSellerProfileModal', () => {
  beforeEach(() => vi.clearAllMocks());

  it('R2: mostra o nome da loja, o endereço só para leitura e a bio', async () => {
    renderModal();

    expect(await storeName()).toHaveValue('Elisa Cartas Raras');
    expect(screen.getByText('Endereço da loja: cromocard.com.br/u/elisa.raras')).toBeVisible();
    expect(screen.getByLabelText('Bio da loja')).toHaveValue('Vendo cartas raras.');
    expect(screen.queryByText(/Banner|WhatsApp|Especialidades/)).not.toBeInTheDocument();
  });

  it('CA1: salva o nome da loja e a bio e avisa quem abriu o modal', async () => {
    update.mockResolvedValue({ ...PROFILE, storeName: 'Elisa Raras' });
    renderModal();
    await userEvent.clear(await storeName());
    await userEvent.type(await storeName(), 'Elisa Raras');
    await save();

    expect(update).toHaveBeenCalledWith(
      { storeName: 'Elisa Raras', bio: 'Vendo cartas raras.', avatarUrl: null },
      expect.anything(),
    );
    expect(onSaved).toHaveBeenCalled();
  });

  it('CA3: envia o logo e salva a URL devolvida', async () => {
    uploadLogo.mockResolvedValue({ url: 'http://storage/avatars/logo.png', key: 'k' });
    update.mockResolvedValue(PROFILE);
    renderModal();
    await storeName();
    const file = new File(['png'], 'logo-elisa.png', { type: 'image/png' });
    await userEvent.upload(screen.getByLabelText('Logo (1:1)'), file);

    expect(await screen.findByText('✓ logo-elisa.png')).toBeVisible();
    await save();
    expect(update.mock.calls[0]?.[0]).toMatchObject({
      avatarUrl: 'http://storage/avatars/logo.png',
    });
  });

  it('CA3: aceita o logo arrastado para a área', async () => {
    uploadLogo.mockResolvedValue({ url: 'http://storage/avatars/logo.png', key: 'k' });
    renderModal();
    await storeName();
    const file = new File(['png'], 'arrastado.png', { type: 'image/png' });
    const area = screen.getByText('Arraste ou clique para enviar');

    fireEvent.dragOver(area);
    fireEvent.drop(area, { dataTransfer: { files: [] } });
    expect(uploadLogo).not.toHaveBeenCalled();
    fireEvent.drop(area, { dataTransfer: { files: [file] } });

    expect(await screen.findByText('✓ arrastado.png')).toBeVisible();
    expect(uploadLogo.mock.calls[0]?.[0]).toBe(file);
  });

  it('CA3: recusa PDF ou imagem acima de 4 MB sem enviar', async () => {
    renderModal();
    await storeName();
    const big = new File([new Uint8Array(5 * 1024 * 1024)], 'grande.png', { type: 'image/png' });
    await userEvent.upload(screen.getByLabelText('Logo (1:1)'), big);

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Envie uma imagem PNG, JPG ou WEBP de até 4 MB',
    );
    expect(uploadLogo).not.toHaveBeenCalled();
  });

  it('CA3: falha no envio do logo mostra o erro e mantém o logo anterior', async () => {
    uploadLogo.mockRejectedValue(new Error('rede'));
    renderModal({ ...PROFILE, avatarUrl: 'http://storage/avatars/antigo.png' });
    await storeName();
    const file = new File(['png'], 'novo.png', { type: 'image/png' });
    await userEvent.upload(screen.getByLabelText('Logo (1:1)'), file);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Não foi possível enviar o logo. Tente de novo.',
    );
    expect(screen.getByAltText('Logo atual da loja')).toHaveAttribute(
      'src',
      'http://storage/avatars/antigo.png',
    );
  });

  it('CA4: nome vazio mostra o erro e não salva', async () => {
    renderModal();
    await userEvent.clear(await storeName());
    await save();

    expect(await screen.findByText('Informe o nome da loja')).toBeVisible();
    expect(update).not.toHaveBeenCalled();
  });

  it('CA5: cancelar fecha sem salvar', async () => {
    renderModal();
    await storeName();
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onClose).toHaveBeenCalled();
    expect(update).not.toHaveBeenCalled();
  });

  it('CA7: durante o salvamento, o botão fica em carregamento', async () => {
    update.mockReturnValue(new Promise(() => undefined));
    renderModal();
    await storeName();
    await save();

    const saving = await screen.findByRole('button', { name: /Salvando…/ });
    expect(saving).toBeDisabled();
    expect(saving).toHaveAttribute('aria-busy', 'true');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
  });

  it('CA7: se a API falhar, os campos continuam preenchidos e o erro aparece', async () => {
    update.mockRejectedValue(
      new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'Falha ao salvar o perfil' }),
    );
    renderModal();
    await storeName();
    await save();

    expect(await screen.findByText('Falha ao salvar o perfil')).toBeVisible();
    expect(await storeName()).toHaveValue('Elisa Cartas Raras');
    expect(onSaved).not.toHaveBeenCalled();
  });

  it('sem credenciamento, o nome é só leitura e não vai no salvamento', async () => {
    update.mockResolvedValue(PROFILE);
    renderModal({ ...PROFILE, storeNameEditable: false });

    expect(await storeName()).toHaveAttribute('readonly');
    await save();
    expect(update.mock.calls[0]?.[0]).not.toHaveProperty('storeName');
  });

  it('mostra o erro de carregamento com tentar de novo', async () => {
    get.mockRejectedValueOnce(new ApiError({ status: 500, code: 'INTERNAL_ERROR', message: 'x' }));
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={client}>
        <EditSellerProfileModal onClose={onClose} onSaved={onSaved} />
      </QueryClientProvider>,
    );

    expect(await screen.findByText('Não foi possível carregar o perfil da loja')).toBeVisible();
    get.mockResolvedValue(PROFILE);
    await userEvent.click(screen.getByRole('button', { name: 'Tentar de novo' }));
    expect(await storeName()).toHaveValue('Elisa Cartas Raras');
  });
});
