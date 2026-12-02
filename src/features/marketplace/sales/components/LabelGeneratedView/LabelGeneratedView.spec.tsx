import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { LabelGeneratedView } from './LabelGeneratedView';

describe('LabelGeneratedView (CCD109)', () => {
  it('CA18: mostra o código, o serviço e o dia limite para postar', () => {
    render(
      <LabelGeneratedView
        trackingCode="AA123456789BR"
        shippingMethod="Correios SEDEX"
        postBy="2026-11-21T12:48:00Z"
      />,
    );

    expect(screen.getByText('AA123456789BR • Correios SEDEX')).toBeVisible();
    expect(screen.getByText(/poste até 21\/11\/2026\./)).toBeVisible();
  });

  it('sem prazo conhecido, pede para postar sem a data; sem a frase quando só mostra o código', () => {
    const { rerender } = render(
      <LabelGeneratedView trackingCode="AA1" shippingMethod="Correios PAC" postBy={null} />,
    );
    expect(
      screen.getByText(
        'Imprima a etiqueta, cole no envelope e poste. O comprador recebe o código por e-mail.',
      ),
    ).toBeVisible();

    rerender(<LabelGeneratedView trackingCode="AA1" shippingMethod="Correios PAC" />);
    expect(screen.queryByText(/Imprima a etiqueta/)).toBeNull();
  });
});
