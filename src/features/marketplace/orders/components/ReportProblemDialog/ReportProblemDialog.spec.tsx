import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ReportProblemDialog } from './ReportProblemDialog';

function renderDialog(overrides: Partial<Parameters<typeof ReportProblemDialog>[0]> = {}) {
  const props = {
    open: true,
    isSubmitting: false,
    onSubmit: vi.fn(),
    onCancel: vi.fn(),
    ...overrides,
  };
  render(<ReportProblemDialog {...props} />);
  return props;
}

const field = () => screen.getByLabelText('Descreva o problema');
const submit = () => userEvent.click(screen.getByRole('button', { name: 'Relatar problema' }));

describe('ReportProblemDialog', () => {
  it('CA15: mostra o texto, o campo "Descreva o problema" com o contador de 500, "Cancelar" e "Relatar problema"', () => {
    renderDialog();

    expect(screen.getByRole('dialog', { name: 'Relatar problema' })).toHaveAccessibleDescription(
      'Conte o que aconteceu: a carta chegou errada, danificada ou não chegou. O pagamento fica retido até o suporte analisar.',
    );
    expect(field()).toHaveAccessibleDescription('0/500');
    expect(field()).toHaveAttribute('maxlength', '500');
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Relatar problema' })).toBeEnabled();
  });

  it('CA15: o contador acompanha o que o comprador digita', async () => {
    renderDialog();

    await userEvent.type(field(), 'Chegou amassada');

    expect(screen.getByText('15/500')).toBeVisible();
  });

  it('CA15: "Cancelar" fecha sem relatar', async () => {
    const { onSubmit, onCancel } = renderDialog();

    await userEvent.type(field(), 'Chegou amassada');
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }));

    expect(onCancel).toHaveBeenCalledOnce();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA16: com o campo vazio, mostra "Descreva o problema." e não relata', async () => {
    const { onSubmit } = renderDialog();

    await submit();

    expect(await screen.findByText('Descreva o problema.')).toBeVisible();
    expect(field()).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA16: só com espaços, mostra "Descreva o problema." e não relata', async () => {
    const { onSubmit } = renderDialog();

    await userEvent.type(field(), '     ');
    await submit();

    expect(await screen.findByText('Descreva o problema.')).toBeVisible();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('CA17: relata a descrição sem os espaços das pontas', async () => {
    const { onSubmit } = renderDialog();

    await userEvent.type(field(), '  A carta chegou com a borda dobrada.  ');
    await submit();

    expect(onSubmit).toHaveBeenCalledWith('A carta chegou com a borda dobrada.');
    expect(screen.queryByText('Descreva o problema.')).not.toBeInTheDocument();
  });

  it('relatando, trava os dois botões, mostra "Aguarde…" e não fecha pelo Esc', async () => {
    const { onCancel } = renderDialog({ isSubmitting: true });

    await userEvent.keyboard('{Escape}');

    expect(screen.getByRole('button', { name: 'Aguarde…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeDisabled();
    expect(onCancel).not.toHaveBeenCalled();
  });

  it('mostra o erro da API dentro do modal', () => {
    renderDialog({ errorMessage: 'O problema deste pedido já foi relatado.' });

    expect(screen.getByRole('alert')).toHaveTextContent('O problema deste pedido já foi relatado.');
  });

  it('fecha pelo Esc quando não está relatando', async () => {
    const { onCancel } = renderDialog();

    await userEvent.keyboard('{Escape}');

    expect(onCancel).toHaveBeenCalledOnce();
  });

  it('não mostra nada fechado', () => {
    renderDialog({ open: false });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
