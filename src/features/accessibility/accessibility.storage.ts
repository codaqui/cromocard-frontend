import {
  type AccessibilityPreferences,
  COLOR_FILTERS,
  DEFAULT_PREFERENCES,
  FONT_SCALES,
} from './accessibility.types';

export const ACCESSIBILITY_STORAGE_KEY = 'cromocard.a11y';

type StoredValues = Partial<Record<keyof AccessibilityPreferences, unknown>>;

function oneOf<T extends string>(options: readonly T[], value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

function booleanOr<T>(value: unknown, fallback: T): boolean | T {
  return typeof value === 'boolean' ? value : fallback;
}

function preferencesFrom(stored: StoredValues): AccessibilityPreferences {
  return {
    fontScale: oneOf(FONT_SCALES, stored.fontScale, DEFAULT_PREFERENCES.fontScale),
    colorFilter: oneOf(COLOR_FILTERS, stored.colorFilter, DEFAULT_PREFERENCES.colorFilter),
    highContrast: booleanOr(stored.highContrast, false),
    reducedMotion: booleanOr(stored.reducedMotion, null),
  };
}

function parse(raw: string | null): StoredValues {
  const value: unknown = raw ? JSON.parse(raw) : {};
  return typeof value === 'object' && value !== null ? value : {};
}

export function readPreferences(): AccessibilityPreferences {
  try {
    return preferencesFrom(parse(localStorage.getItem(ACCESSIBILITY_STORAGE_KEY)));
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function writePreferences(preferences: AccessibilityPreferences): void {
  try {
    localStorage.setItem(ACCESSIBILITY_STORAGE_KEY, JSON.stringify(preferences));
  } catch {
    return;
  }
}
