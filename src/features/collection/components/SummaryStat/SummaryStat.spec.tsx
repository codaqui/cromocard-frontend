import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SummaryStat } from './SummaryStat';

describe('SummaryStat', () => {
  it('R6: mostra o rótulo como nome da região, o valor e a dica', () => {
    render(<SummaryStat label="Valor estimado" value="R$ 10" hint="+1% em 30 dias" highlighted />);

    const region = screen.getByRole('region', { name: 'Valor estimado' });
    expect(region).toHaveTextContent('R$ 10');
    expect(region).toHaveTextContent('+1% em 30 dias');
  });

  it('sem dica, mostra só o rótulo e o valor', () => {
    render(<SummaryStat label="Possuo" value={184} />);

    expect(screen.getByRole('region', { name: 'Possuo' })).toHaveTextContent(/^Possuo184$/);
  });
});
