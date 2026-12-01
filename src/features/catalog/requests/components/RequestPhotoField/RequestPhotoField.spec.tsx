import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiError } from '@/lib/api-error';

import { customerRequestsApi } from '../../customer-requests.api';
import { FRONT_URL, imageFile } from '../../test/customerRequestFixtures';
import { RequestPhotoField } from './RequestPhotoField';

vi.mock('../../customer-requests.api', () => ({
  customerRequestsApi: { uploadImage: vi.fn() },
}));

const MEGABYTE = 1024 * 1024;

function Field({ error }: { error?: string }) {
  const [value, setValue] = useState('');
  return (
    <RequestPhotoField
      label="Foto da frente da carta"
      side="foto da frente"
      required
      value={value}
      onChange={setValue}
      error={error}
    />
  );
}

function renderField(error?: string) {
  const queryClient = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  render(
    <QueryClientProvider client={queryClient}>
      <Field error={error} />
    </QueryClientProvider>,
  );
  return userEvent.setup({ applyAccept: false });
}

const input = () => screen.getByLabelText('Foto da frente da carta');

describe('RequestPhotoField', () => {
  beforeEach(() => {
    vi.mocked(customerRequestsApi.uploadImage)
      .mockReset()
      .mockResolvedValue({ url: FRONT_URL, key: 'k' });
  });

  it('R6: sem foto, convida a arrastar ou procurar o arquivo e mostra o erro do formulário', () => {
    renderField('Informe a foto da frente.');

    expect(screen.getByText('Arraste a foto da frente ou clique')).toBeInTheDocument();
    expect(screen.getByText('JPG, PNG ou WEBP até 4 MB.')).toBeInTheDocument();
    expect(screen.getByText('Procurar Arquivo')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Informe a foto da frente.');
  });

  it('R6: envia a foto e mostra a prévia pronta para conferência, com "Alterar Foto"', async () => {
    const user = renderField();

    await user.upload(input(), imageFile('frente_hd.jpg', 'image/jpeg'));

    expect(
      await screen.findByRole('img', { name: 'Prévia: Foto da frente da carta' }),
    ).toHaveAttribute('src', FRONT_URL);
    expect(screen.getByText('frente_hd.jpg')).toBeInTheDocument();
    expect(screen.getByText('Pronto para conferência')).toBeInTheDocument();
    expect(screen.getByLabelText('Alterar Foto: Foto da frente da carta')).toBeInTheDocument();
  });

  it('CA5: recusa o PDF sem enviar', async () => {
    const user = renderField();

    await user.upload(input(), imageFile('carta.pdf', 'application/pdf'));

    expect(screen.getByRole('alert')).toHaveTextContent('Envie uma imagem JPG, PNG ou WEBP.');
    expect(customerRequestsApi.uploadImage).not.toHaveBeenCalled();
  });

  it('CA13: recusa a foto de 5 MB sem enviar e avisa o limite de 4 MB', async () => {
    const user = renderField();

    await user.upload(input(), imageFile('grande.png', 'image/png', 5 * MEGABYTE));

    expect(screen.getByRole('alert')).toHaveTextContent('Envie uma imagem de até 4 MB.');
    expect(customerRequestsApi.uploadImage).not.toHaveBeenCalled();
  });

  it('CA13: mostra a mensagem da API quando ela recusa o arquivo (413)', async () => {
    vi.mocked(customerRequestsApi.uploadImage).mockRejectedValue(
      new ApiError({ status: 413, code: 'FILE_TOO_LARGE', message: 'O arquivo passa de 4 MB' }),
    );
    const user = renderField();

    await user.upload(input(), imageFile());

    expect(await screen.findByRole('alert')).toHaveTextContent('O arquivo passa de 4 MB');
  });

  it('L12: aceita a foto arrastada e solta na área', async () => {
    renderField();
    const area = screen
      .getByText('Arraste a foto da frente ou clique')
      .closest('label') as HTMLElement;

    fireEvent.dragOver(area);
    fireEvent.drop(area, { dataTransfer: { files: [imageFile('solta.png')] } });

    expect(await screen.findByText('solta.png')).toBeInTheDocument();
  });
});
