export const FONT_SCALES = ['small', 'default', 'large', 'extraLarge'] as const;
export type FontScale = (typeof FONT_SCALES)[number];

export const COLOR_FILTERS = ['none', 'protanopia', 'deuteranopia', 'tritanopia'] as const;
export type ColorFilter = (typeof COLOR_FILTERS)[number];

export interface AccessibilityPreferences {
  fontScale: FontScale;
  colorFilter: ColorFilter;
  highContrast: boolean;
  reducedMotion: boolean | null;
}

export const DEFAULT_PREFERENCES: AccessibilityPreferences = {
  fontScale: 'default',
  colorFilter: 'none',
  highContrast: false,
  reducedMotion: null,
};
