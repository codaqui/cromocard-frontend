import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { AuditLogsHeader } from './AuditLogsHeader';

describe('AuditLogsHeader', () => {
  it('CCD102 CA1: "Extrair Logs" chama a exportação', async () => {
    const onExport = vi.fn();
    render(<AuditLogsHeader isExporting={false} onExport={onExport} />);

    await userEvent.click(screen.getByRole('button', { name: 'Extrair Logs' }));

    expect(onExport).toHaveBeenCalledTimes(1);
  });

  it('enquanto extrai, o botão fica desabilitado e mostra o andamento', () => {
    render(<AuditLogsHeader isExporting onExport={vi.fn()} />);

    expect(screen.getByRole('button', { name: 'Extraindo…' })).toBeDisabled();
  });
});
