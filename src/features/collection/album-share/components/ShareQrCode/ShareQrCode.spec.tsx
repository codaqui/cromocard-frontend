import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { qrMatrixOf } from '../../album-share.qr';
import { ShareQrCode } from './ShareQrCode';

const URL = 'https://cromocard.com.br/u/elisa.raras/albuns/copa';
const QR_LABEL = 'QR Code do link do álbum Copa';

describe('ShareQrCode', () => {
  it('R13: mostra o QR do link público com os textos do frame', async () => {
    const { path } = await qrMatrixOf(URL);

    render(<ShareQrCode url={URL} title="Copa" />);

    const qr = await screen.findByRole('img', { name: QR_LABEL });
    expect(qr.querySelector('path')?.getAttribute('d')).toBe(path);
    expect(screen.getByText('QR Code Rápido')).toBeInTheDocument();
    expect(screen.getByText('Escaneamento em encontros e ligas.')).toBeInTheDocument();
  });

  it('R13: "Ampliar QR" abre o código maior, com o link, e "Fechar" volta', async () => {
    const user = userEvent.setup();
    render(<ShareQrCode url={URL} title="Copa" />);

    await user.click(await screen.findByRole('button', { name: 'Ampliar QR' }));

    const dialog = screen.getByRole('dialog', { name: 'QR Code Rápido' });
    expect(within(dialog).getByRole('img', { name: QR_LABEL })).toBeInTheDocument();
    expect(
      within(dialog).getByText('cromocard.com.br/u/elisa.raras/albuns/copa'),
    ).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Fechar' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('CA13: sem link, não gera QR e "Ampliar QR" fica desabilitado', () => {
    render(<ShareQrCode url={null} title="Copa" />);

    expect(screen.queryByRole('img', { name: QR_LABEL })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ampliar QR' })).toBeDisabled();
  });

  it('R13: trocar o link gera o QR do link novo', async () => {
    const other = `${URL}-2`;
    const { path } = await qrMatrixOf(other);
    const { rerender } = render(<ShareQrCode url={URL} title="Copa" />);
    await screen.findByRole('img', { name: QR_LABEL });

    rerender(<ShareQrCode url={other} title="Copa" />);

    await expect
      .poll(() =>
        screen.queryByRole('img', { name: QR_LABEL })?.querySelector('path')?.getAttribute('d'),
      )
      .toBe(path);
  });
});
