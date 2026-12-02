import { useEffect } from 'react';

import { useAccessibility } from './useAccessibility';

type Attributes = Record<string, string | null>;

function setAttributes(attributes: Attributes) {
  const root = document.documentElement;
  Object.entries(attributes).forEach(([name, value]) =>
    value === null ? root.removeAttribute(name) : root.setAttribute(name, value),
  );
}

function clearAttributes(attributes: Attributes) {
  Object.keys(attributes).forEach((name) => document.documentElement.removeAttribute(name));
}

function useAccessibilityAttributes(): Attributes {
  const { preferences, reducedMotionActive } = useAccessibility();
  const { fontScale, colorFilter, highContrast } = preferences;
  return {
    'data-font-scale': fontScale === 'default' ? null : fontScale,
    'data-color-filter': colorFilter === 'none' ? null : colorFilter,
    'data-contrast': highContrast ? 'high' : null,
    'data-reduced-motion': reducedMotionActive ? 'true' : null,
  };
}

export function useApplyAccessibility() {
  const attributes = useAccessibilityAttributes();
  const key = JSON.stringify(attributes);

  useEffect(() => {
    const current = JSON.parse(key) as Attributes;
    setAttributes(current);
    return () => clearAttributes(current);
  }, [key]);
}
