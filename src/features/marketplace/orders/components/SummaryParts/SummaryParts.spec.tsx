import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SummaryCard, SummarySeller, SummaryTotals } from './SummaryParts';

describe('SummaryParts', () => {
  it('mostra a carta com imagem, coleção e condição', () => {
    const { container } = render(
      <SummaryCard
        name="Lionel Messi"
        subtitle="Copa do Mundo 2026 • Nº 10"
        imageUrl="https://img/messi.png"
        condition="Bom"
      />,
    );

    expect(screen.getByText('Lionel Messi')).toBeVisible();
    expect(screen.getByText('Bom')).toBeVisible();
    expect(container.querySelector('img')).toHaveAttribute('src', 'https://img/messi.png');
  });

  it('sem imagem e sem condição, mostra só o nome e a coleção', () => {
    const { container } = render(
      <SummaryCard name="Carta" subtitle="" imageUrl={null} condition={null} />,
    );

    expect(container.querySelector('img')).toBeNull();
    expect(screen.queryByText('Bom')).not.toBeInTheDocument();
  });

  it('vendedor sem nome de usuário aparece com traço', () => {
    render(<SummarySeller username={null} location={null} />);

    expect(screen.getByText('—')).toBeVisible();
  });

  it('sem frete escolhido, o frete aparece com traço', () => {
    render(<SummaryTotals items="1750.00" shipping={null} total="1750.00" />);

    expect(screen.getByText('Frete').nextElementSibling).toHaveTextContent('—');
  });
});
