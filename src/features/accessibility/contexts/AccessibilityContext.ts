import { createContext } from 'react';

import type { AccessibilityPreferences } from '../accessibility.types';

export interface AccessibilityContextValue {
  preferences: AccessibilityPreferences;
  reducedMotionActive: boolean;
  update: (changes: Partial<AccessibilityPreferences>) => void;
}

export const AccessibilityContext = createContext<AccessibilityContextValue | null>(null);
