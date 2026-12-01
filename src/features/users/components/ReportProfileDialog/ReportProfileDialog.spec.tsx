import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';
import { renderWithProviders } from '@/test/renderWithProviders';

import { ReportProfileDialog } from './ReportProfileDialog';

const api = vi.hoisted(() => ({ post: vi.fn() }));
vi.mock('@/lib/http', () => ({ api }));

const onClose = vi.fn();
const onDone = vi.fn();

function renderDialog() {
  return renderWithProviders({
    initialPath: '/',
    routes: [
      {
        path: '/',
        element: (
          <ReportProfileDialog
            profile={{ id: 'tiago', username: 'tiago_trocas' }}
            onClose={onClose}
            onDone={onDone}
          />
        ),
      },
    ],
  });
}

beforeEach(() => vi.clearAllMocks());

describe('ReportProfileDialog', () => {
  it('R3: mostra o título, o aviso de sigilo sem prazo e as quatro categorias', () => {
    renderDialog();

    expect(screen.getByRole('dialog', { name: 'Denunciar @tiago_trocas' })).toBeVisible();
    expect(
      screen.getByText('A denúncia é sigilosa: a pessoa não sabe quem denunciou.'),
    ).toBeVisible();
    expect(screen.getAllByRole('radio').map((radio) => radio.getAttribute('value'))).toEqual([
      'Perfil falso ou bot',
      'Tentativa de golpe',
      'Conteúdo ofensivo no perfil',
      'Outro motivo',
    ]);
  });

  it('CA2: sem motivo, não envia e pede a seleção de um motivo', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('button', { name: 'Enviar denúncia' }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Escolha um motivo para enviar a denúncia.',
    );
    expect(api.post).not.toHaveBeenCalled();
  });

  it('CA4: "Cancelar" fecha sem registrar', async () => {
    renderDialog();

    await userEvent.click(screen.getByRole('radio', { name: 'Outro motivo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onClose).toHaveBeenCalled();
    expect(api.post).not.toHaveBeenCalled();
  });

  it('CA1: envia o motivo sem detalhe e avisa quem chamou', async () => {
    api.post.mockResolvedValue({ id: 'r1', status: 'PENDING' });
    renderDialog();

    await userEvent.click(screen.getByRole('radio', { name: 'Outro motivo' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar denúncia' }));

    expect(api.post).toHaveBeenCalledWith('/profiles/tiago/reports', {
      reason: 'Outro motivo',
      description: undefined,
    });
    expect(onDone).toHaveBeenCalled();
  });

  it('L3: denúncia já pendente mostra o aviso e mantém o modal', async () => {
    api.post.mockRejectedValue(
      new ApiError({ status: 409, code: 'REPORT_ALREADY_PENDING', message: 'x' }),
    );
    renderDialog();

    await userEvent.click(screen.getByRole('radio', { name: 'Perfil falso ou bot' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar denúncia' }));

    expect(
      await screen.findByText('Você já denunciou este perfil. A moderação está analisando.'),
    ).toBeVisible();
    expect(onDone).not.toHaveBeenCalled();
  });

  it('mostra a falha genérica em outros erros', async () => {
    api.post.mockRejectedValue(new Error('rede'));
    renderDialog();

    await userEvent.click(screen.getByRole('radio', { name: 'Perfil falso ou bot' }));
    await userEvent.click(screen.getByRole('button', { name: 'Enviar denúncia' }));

    expect(
      await screen.findByText('Não foi possível enviar a denúncia. Tente de novo.'),
    ).toBeVisible();
  });
});
