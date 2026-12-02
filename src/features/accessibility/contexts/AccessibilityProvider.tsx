import { type ReactNode, useCallback, useMemo, useState } from 'react';

import { readPreferences, writePreferences } from '../accessibility.storage';
import type { AccessibilityPreferences } from '../accessibility.types';
import { ColorFilterDefinitions } from '../components/ColorFilterDefinitions/ColorFilterDefinitions';
import { useSystemReducedMotion } from '../hooks/useSystemReducedMotion';
import { AccessibilityContext } from './AccessibilityContext';

export function AccessibilityProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const systemReducedMotion = useSystemReducedMotion();

  const update = useCallback((changes: Partial<AccessibilityPreferences>) => {
    setPreferences((current) => {
      const next = { ...current, ...changes };
      writePreferences(next);
      return next;
    });
  }, []);

  const value = useMemo(
    () => ({
      preferences,
      reducedMotionActive: preferences.reducedMotion ?? systemReducedMotion,
      update,
    }),
    [preferences, systemReducedMotion, update],
  );

  return (
    <AccessibilityContext.Provider value={value}>
      <ColorFilterDefinitions />
      {children}
    </AccessibilityContext.Provider>
  );
}
