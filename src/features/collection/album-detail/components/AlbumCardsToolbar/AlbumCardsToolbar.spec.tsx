import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { AlbumCardsToolbar as Toolbar } from './AlbumCardsToolbar';
import { AlbumCardsToolbar } from './AlbumCardsToolbar';

type ToolbarProps = Parameters<typeof Toolbar>[0];

function renderToolbar(overrides: Partial<ToolbarProps> = {}) {
  const props: ToolbarProps = {
    counts: { all: 54, owned: 44, missing: 10, duplicateCards: 7, extraCopies: 7 },
    totalCards: 54,
    tab: 'ALL',
    onTabChange: vi.fn(),
    layout: 'grid',
    onLayoutChange: vi.fn(),
    selectionFilter: <button type="button">Todas as seleções</button>,
    elements: {
      values: { q: 'mess' },
      onChange: vi.fn(),
      options: {
        rarities: [{ id: 'rara', name: 'Rara' }],
        languages: [{ id: 'pt', name: 'Português' }],
      },
    },
    searchRef: createRef<HTMLInputElement>(),
    ...overrides,
  };
  render(<AlbumCardsToolbar {...props} />);
  return props;
}

describe('AlbumCardsToolbar', () => {
  it('R10: as abas mostram a contagem de cada status e a aba atual fica marcada', () => {
    renderToolbar({ tab: 'DUPLICATE' });

    expect(screen.getByRole('button', { name: 'Todas 54' })).toHaveAttribute(
      'aria-pressed',
      'false',
    );
    expect(screen.getByRole('button', { name: 'Possuo 44' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Faltantes 10' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Repetidas 7' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('R10: escolher uma aba avisa a página com o status', async () => {
    const { onTabChange } = renderToolbar();

    await userEvent.click(screen.getByRole('button', { name: 'Possuo 44' }));

    expect(onTabChange).toHaveBeenCalledWith('OWNED');
  });

  it('R4: a grade é o padrão e o ícone de lista troca a exibição', async () => {
    const { onLayoutChange } = renderToolbar();

    expect(screen.getByRole('button', { name: 'Exibir em grade' })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    await userEvent.click(screen.getByRole('button', { name: 'Exibir em lista' }));

    expect(onLayoutChange).toHaveBeenCalledWith('list');
  });

  it('R10: a ordem é sempre pelo número, na faixa do álbum', () => {
    renderToolbar();

    expect(screen.getByText('Ordenar por:')).toHaveTextContent('Ordenar por: Número (#01 a #54)');
  });

  it('CCD037 R2: a busca, o Nº, o idioma e a raridade ficam ativos e avisam cada mudança', async () => {
    const { elements } = renderToolbar();

    expect(screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou número' })).toHaveValue(
      'mess',
    );
    await userEvent.type(screen.getByRole('textbox', { name: 'Nº (#01 a #54)' }), '7');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Todos os idiomas' }), 'pt');
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Raridades' }), 'rara');

    expect(vi.mocked(elements.onChange).mock.calls).toEqual([
      ['number', '7'],
      ['languageId', 'pt'],
      ['rarityId', 'rara'],
    ]);
  });

  it('CCD037 R3: a busca aceita até 60 caracteres e o Nº até 20, os limites da API', () => {
    renderToolbar();

    expect(
      screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou número' }),
    ).toHaveAttribute('maxLength', '60');
    expect(screen.getByRole('textbox', { name: 'Nº (#01 a #54)' })).toHaveAttribute(
      'maxLength',
      '20',
    );
  });

  it('CCD037 R5: a busca fica ligada à ref recebida, para o foco voltar a ela', () => {
    const { searchRef } = renderToolbar();

    expect(searchRef).toHaveProperty(
      'current',
      screen.getByRole('searchbox', { name: 'Buscar carta pelo nome ou número' }),
    );
  });

  it('CCD034 R2: o filtro Seleção entra na linha de filtros, ativo', () => {
    renderToolbar();

    expect(screen.getByRole('button', { name: 'Todas as seleções' })).toBeEnabled();
  });
});
