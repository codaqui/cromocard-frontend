import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { CardRequestData } from '../../customer-requests.types';
import { useCardRequestForm } from '../../hooks/useCardRequestForm';
import { cardRequestOptions, FRONT_URL, imageFile } from '../../test/customerRequestFixtures';
import { customerRequestsApi } from '../../customer-requests.api';
import { CardRequestForm } from './CardRequestForm';

vi.mock('../../customer-requests.api', () => ({
  customerRequestsApi: { uploadImage: vi.fn() },
}));

interface HarnessProps {
  onSubmit: (data: CardRequestData) => void;
  isSubmitting?: boolean;
  errorMessage?: string;
}

function Harness({ onSubmit, isSubmitting = false, errorMessage }: HarnessProps) {
  const form = useCardRequestForm({ options: cardRequestOptions, onSubmit });
  return (
    <CardRequestForm
      form={form}
      options={cardRequestOptions}
      isSubmitting={isSubmitting}
      errorMessage={errorMessage}
    />
  );
}

function renderForm(props: Partial<HarnessProps> = {}) {
  const onSubmit = vi.fn();
  renderWithProviders({
    routes: [
      { path: '/cartas/solicitar', element: <Harness onSubmit={onSubmit} {...props} /> },
      { path: '/albuns/solicitar', element: <p>Página de solicitar álbum</p> },
    ],
    initialPath: '/cartas/solicitar',
  });
  return { onSubmit, user: userEvent.setup() };
}

type User = ReturnType<typeof userEvent.setup>;

const franchises = () =>
  within(screen.getByRole('radiogroup', { name: 'Categoria / Franquia da Coleção' }));
const send = (user: User) => user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

async function fillAll(user: User) {
  await user.type(screen.getByLabelText('Nome Oficial da Carta / Cromo'), 'Lionel Messi');
  await user.type(screen.getByLabelText('Número no Set / Edição'), 'GB-10');
  await user.selectOptions(screen.getByLabelText('Álbum ou Edição Principal'), 'album-copa');
  await user.selectOptions(screen.getByLabelText('Raridade Estimada'), 'rar-lendaria');
  await user.selectOptions(screen.getByLabelText('Idioma da Carta'), 'lang-pt');
}

describe('CardRequestForm', () => {
  beforeEach(() => {
    vi.mocked(customerRequestsApi.uploadImage)
      .mockReset()
      .mockResolvedValue({ url: FRONT_URL, key: 'k' });
  });

  it('CA3: sem os obrigatórios, mostra "Informe o <campo>." em cada um e não envia', async () => {
    const { onSubmit, user } = renderForm();

    await send(user);

    for (const message of [
      'Informe o nome da carta.',
      'Informe o número.',
      'Informe o álbum.',
      'Informe a franquia.',
      'Informe a raridade.',
      'Informe o idioma.',
      'Informe a foto da frente.',
    ]) {
      expect(await screen.findByText(message)).toBeInTheDocument();
    }
    expect(screen.getByLabelText('Nome Oficial da Carta / Cromo')).toHaveAttribute(
      'aria-invalid',
      'true',
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA2: sem a foto da frente, aponta a foto e mantém o que foi preenchido', async () => {
    const { onSubmit, user } = renderForm();
    await fillAll(user);

    await send(user);

    expect(await screen.findByText('Informe a foto da frente.')).toBeInTheDocument();
    expect(screen.getByLabelText('Nome Oficial da Carta / Cromo')).toHaveValue('Lionel Messi');
    expect(screen.queryByText('Informe o nome da carta.')).not.toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA12: o álbum "Copa do Mundo 2026" marca e trava a franquia Futebol', async () => {
    const { user } = renderForm();

    await user.selectOptions(screen.getByLabelText('Álbum ou Edição Principal'), 'album-copa');

    expect(franchises().getByRole('radio', { name: 'Futebol' })).toBeChecked();
    expect(franchises().getByRole('radio', { name: 'Pokémon' })).toBeDisabled();
  });

  it('CA12: a carta avulsa escolhe a franquia entre as categorias', async () => {
    const { user } = renderForm();

    await user.selectOptions(
      screen.getByLabelText('Álbum ou Edição Principal'),
      'Carta avulsa (sem álbum)',
    );
    await user.click(franchises().getByRole('radio', { name: 'Pokémon' }));

    expect(franchises().getByRole('radio', { name: 'Pokémon' })).toBeChecked();
    expect(franchises().getByRole('radio', { name: 'Futebol' })).toBeEnabled();
  });

  it('CA1: completo, envia os dados com a franquia do álbum e a foto da frente', async () => {
    const { onSubmit, user } = renderForm();
    await fillAll(user);
    await user.type(screen.getByLabelText('Ano de lançamento'), '2026');
    await user.upload(screen.getByLabelText('Foto da frente da carta'), imageFile());
    await screen.findByText('Pronto para conferência');

    await send(user);

    expect(onSubmit).toHaveBeenCalledWith(
      {
        name: 'Lionel Messi',
        number: 'GB-10',
        albumId: 'album-copa',
        categoryId: 'cat-futebol',
        rarityId: 'rar-lendaria',
        languageId: 'lang-pt',
        releaseYear: 2026,
        frontImageUrl: FRONT_URL,
        backImageUrl: null,
      },
      expect.objectContaining({ releaseYear: '2026' }),
    );
  });

  it('R10: enquanto envia, o botão fica desabilitado; o erro da API aparece acima dele', () => {
    renderForm({ isSubmitting: true, errorMessage: 'O álbum não está disponível no catálogo.' });

    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('O álbum não está disponível no catálogo.');
  });

  it('L17: "Sugerir Álbum" leva à solicitação de álbum', async () => {
    const { user } = renderForm();

    await user.click(screen.getByRole('link', { name: /Sugerir Álbum/ }));

    expect(await screen.findByText('Página de solicitar álbum')).toBeInTheDocument();
  });
});
