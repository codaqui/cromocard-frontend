import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { collectionApi } from '../../collection.api';
import { PrivacySection } from './PrivacySection';

vi.mock('../../collection.api', () => ({
  collectionApi: { getPrivacy: vi.fn(), updatePrivacy: vi.fn() },
}));

const api = vi.mocked(collectionApi);

function renderSection() {
  renderWithProviders({ routes: [{ path: '/', element: <PrivacySection /> }], initialPath: '/' });
}

const publicSwitch = () => screen.findByRole('switch', { name: 'Coleção pública' });

describe('PrivacySection', () => {
  beforeEach(() => {
    api.getPrivacy.mockResolvedValue({ isPublic: true });
    api.updatePrivacy.mockImplementation((input) => Promise.resolve(input));
  });

  it('R3: mostra o bloco e a chave com o valor gravado', async () => {
    renderSection();

    await vi.waitFor(async () => expect(await publicSwitch()).toBeChecked());
    expect(screen.getByText('Quem pode ver sua coleção.')).toBeInTheDocument();
  });

  it('CA1: desligar a chave grava na hora e confirma', async () => {
    renderSection();
    await vi.waitFor(async () => expect(await publicSwitch()).toBeEnabled());

    await userEvent.click(await publicSwitch());

    expect(api.updatePrivacy).toHaveBeenCalledWith({ isPublic: false }, expect.anything());
    expect(await screen.findByText('Coleção privada: só você vê seus álbuns.')).toBeInTheDocument();
    expect(await publicSwitch()).not.toBeChecked();
  });

  it('ligar a chave confirma a coleção pública', async () => {
    api.getPrivacy.mockResolvedValue({ isPublic: false });
    renderSection();
    await vi.waitFor(async () => expect(await publicSwitch()).toBeEnabled());

    await userEvent.click(await publicSwitch());

    expect(
      await screen.findByText('Coleção pública: outros colecionadores veem seus álbuns.'),
    ).toBeInTheDocument();
  });

  it('R12: erro ao gravar avisa e mantém o valor anterior', async () => {
    api.updatePrivacy.mockRejectedValue(new ApiError({ status: 500, code: 'X', message: 'x' }));
    renderSection();
    await vi.waitFor(async () => expect(await publicSwitch()).toBeEnabled());

    await userEvent.click(await publicSwitch());

    expect(
      await screen.findByText('Não foi possível salvar a privacidade. Tente de novo.'),
    ).toBeInTheDocument();
    expect(await publicSwitch()).toBeChecked();
  });

  it('avisa quando não carrega a privacidade', async () => {
    api.getPrivacy.mockRejectedValue(new ApiError({ status: 500, code: 'X', message: 'x' }));
    renderSection();

    expect(await screen.findByText('Não foi possível carregar a privacidade.')).toBeInTheDocument();
  });

  it('CA1: fechar o aviso de confirmação o tira da tela', async () => {
    renderSection();
    await vi.waitFor(async () => expect(await publicSwitch()).toBeEnabled());
    await userEvent.click(await publicSwitch());
    expect(await screen.findByText('Coleção privada: só você vê seus álbuns.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Fechar aviso' }));

    expect(screen.queryByText('Coleção privada: só você vê seus álbuns.')).not.toBeInTheDocument();
  });
});
