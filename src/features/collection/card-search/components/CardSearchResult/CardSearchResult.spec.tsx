import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import type { CardSearchResult as CardSearchResultData } from '../../card-search.types';
import { CardSearchResult } from './CardSearchResult';

const MBAPPE: CardSearchResultData = {
  id: 'card-1',
  name: 'Kylian Mbappé',
  number: '09',
  variant: 'Refractor',
  frontImageUrl: 'https://cdn/mbappe.png',
  album: { id: 'album-2026', title: 'Copa do Mundo 2026' },
  inCollection: null,
};

describe('CardSearchResult', () => {
  it('CA1: mostra a imagem, o nome e a linha do resultado', () => {
    render(<CardSearchResult card={MBAPPE} />);

    expect(screen.getByRole('img', { name: 'Kylian Mbappé' })).toHaveAttribute(
      'src',
      'https://cdn/mbappe.png',
    );
    expect(screen.getByText('Copa do Mundo 2026 • Nº 09 • Refractor')).toBeInTheDocument();
  });

  it('CA9: a carta avulsa sem imagem mostra "Carta avulsa"', () => {
    render(
      <CardSearchResult
        card={{ ...MBAPPE, album: null, number: null, variant: null, frontImageUrl: null }}
      />,
    );

    expect(screen.queryByRole('img')).not.toBeInTheDocument();
    expect(screen.getByText('Carta avulsa')).toBeInTheDocument();
  });

  it('CA5: mostra a ação que recebe da story de adicionar', () => {
    render(<CardSearchResult card={MBAPPE} action={<button type="button">Adicionar</button>} />);

    expect(screen.getByRole('button', { name: 'Adicionar' })).toBeInTheDocument();
  });
});
