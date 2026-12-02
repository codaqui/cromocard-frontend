import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/renderWithProviders';

import type { AlbumRequestData } from '../../customer-requests.types';
import { useAlbumRequestForm } from '../../hooks/useAlbumRequestForm';
import { cardRequestOptions } from '../../test/customerRequestFixtures';
import { AlbumRequestForm } from './AlbumRequestForm';

vi.mock('../../customer-requests.api', () => ({
  customerRequestsApi: { uploadImage: vi.fn() },
}));

interface HarnessProps {
  onSubmit: (data: AlbumRequestData) => void;
  isSubmitting?: boolean;
  errorMessage?: string;
}

function Harness({ onSubmit, isSubmitting = false, errorMessage }: HarnessProps) {
  const form = useAlbumRequestForm({ onSubmit });
  return (
    <AlbumRequestForm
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
    routes: [{ path: '/', element: <Harness onSubmit={onSubmit} {...props} /> }],
    initialPath: '/',
  });
  return { onSubmit, user: userEvent.setup() };
}

type User = ReturnType<typeof userEvent.setup>;

const send = (user: User) => user.click(screen.getByRole('button', { name: 'Enviar solicitação' }));

describe('AlbumRequestForm', () => {
  it('CA3: sem os obrigatórios, mostra "Informe o <campo>." em cada um e não envia', async () => {
    const { onSubmit, user } = renderForm();

    await send(user);

    for (const message of [
      'Informe o nome do álbum.',
      'Informe o ano.',
      'Informe a editora.',
      'Informe a franquia.',
    ]) {
      expect(await screen.findByText(message)).toBeInTheDocument();
    }
    expect(screen.getByLabelText('Nome do álbum')).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA9: sem a editora, mostra "Informe a editora." e mantém o que já foi digitado', async () => {
    const { onSubmit, user } = renderForm();
    await user.type(screen.getByLabelText('Nome do álbum'), 'Panini Brasileirão 2026');
    await user.type(screen.getByLabelText('Total de cartas'), '420');
    await user.type(screen.getByLabelText('Ano de lançamento'), '2026');
    await user.click(screen.getByRole('radio', { name: 'Futebol' }));

    await send(user);

    expect(await screen.findByText('Informe a editora.')).toBeInTheDocument();
    expect(screen.getByLabelText('Nome do álbum')).toHaveValue('Panini Brasileirão 2026');
    expect(screen.getByLabelText('Total de cartas')).toHaveValue('420');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('R3 e R10: envia todos os campos, com a editora digitada e o idioma pelo código', async () => {
    const { onSubmit, user } = renderForm();
    await user.type(screen.getByLabelText('Nome do álbum'), 'Panini Brasileirão 2026');
    await user.type(screen.getByLabelText('Total de cartas'), '420');
    await user.type(screen.getByLabelText('Ano de lançamento'), '2026');
    await user.type(screen.getByLabelText('Editora ou fabricante'), 'Panini');
    await user.click(screen.getByRole('radio', { name: 'Futebol' }));
    await user.type(
      screen.getByLabelText('Link de referência (opcional)'),
      'https://panini.com.br/brasileirao-2026',
    );
    await user.selectOptions(screen.getByLabelText('Idioma do álbum'), 'pt-BR');

    await send(user);

    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalled());
    expect(onSubmit.mock.calls[0]?.[0]).toEqual({
      title: 'Panini Brasileirão 2026',
      publisher: 'Panini',
      year: 2026,
      categoryId: 'cat-futebol',
      totalCards: 420,
      referenceUrl: 'https://panini.com.br/brasileirao-2026',
      languageCode: 'pt-BR',
      coverUrl: null,
    });
  });

  it('R10: sugere as editoras já usadas nos álbuns', () => {
    renderForm();

    const input = screen.getByLabelText('Editora ou fabricante');
    const list = document.getElementById(input.getAttribute('list') ?? '');
    expect([...(list?.querySelectorAll('option') ?? [])].map(({ value }) => value)).toEqual([
      'Konami',
      'Panini',
    ]);
  });

  it('R4: total de cartas, ano e link fora do formato mostram o aviso no campo', async () => {
    const { onSubmit, user } = renderForm();
    await user.type(screen.getByLabelText('Total de cartas'), 'muitas');
    await user.type(screen.getByLabelText('Ano de lançamento'), '26');
    await user.type(screen.getByLabelText('Link de referência (opcional)'), 'panini');

    await send(user);

    expect(await screen.findByText('Informe o total de cartas em números.')).toBeInTheDocument();
    expect(screen.getByText('Informe o ano com 4 dígitos.')).toBeInTheDocument();
    expect(
      screen.getByText('Informe um link que comece com http:// ou https://.'),
    ).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('R8: enquanto envia, o botão fica desabilitado; o erro da API aparece acima dele', () => {
    renderForm({ isSubmitting: true, errorMessage: 'Não foi possível conectar à API' });

    expect(screen.getByRole('button', { name: 'Enviando…' })).toBeDisabled();
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível conectar à API');
  });
});
