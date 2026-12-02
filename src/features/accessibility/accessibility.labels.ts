import type { ColorFilter, FontScale } from './accessibility.types';

export const fontScaleLabels: Record<FontScale, string> = {
  small: 'Pequeno (85%)',
  default: 'Padrão (100%)',
  large: 'Grande (115%)',
  extraLarge: 'Extra Grande (130%)',
};

export const colorFilterLabels: Record<ColorFilter, string> = {
  none: 'Nenhum (Visão Padrão)',
  protanopia: 'Protanopia',
  deuteranopia: 'Deuteranopia',
  tritanopia: 'Tritanopia',
};

export const accessibilityLabels = {
  title: 'Acessibilidade',
  description: 'Ajuste o tamanho do texto, o contraste e as animações.',
  fontScale: 'Ajuste de Escala Tipográfica',
  colorFilter: 'Filtro para Daltonismo',
  colorFilterHint: 'Otimiza as cores dos selos de raridade (Holo, Secret, Ultra Rare).',
  highContrast: 'Modo de Alto Contraste',
  highContrastHint: 'Intensifica delineamento de bordas acrílicas',
  reducedMotion: 'Redução de Animações',
  reducedMotionHint: 'Desativa os efeitos animados das cartas.',
};
