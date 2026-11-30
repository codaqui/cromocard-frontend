import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { SearchFilter } from './SearchFilter';

describe('SearchFilter', () => {
  it('CA15: quando os filtros são limpos, o campo de busca também esvazia', () => {
    const { rerender } = render(<SearchFilter value="chari" onSearch={vi.fn()} />);
    const search = screen.getByRole('searchbox', { name: 'Buscar por carta ou coleção' });
    expect(search).toHaveValue('chari');

    rerender(<SearchFilter onSearch={vi.fn()} />);

    expect(search).toHaveValue('');
  });
});
