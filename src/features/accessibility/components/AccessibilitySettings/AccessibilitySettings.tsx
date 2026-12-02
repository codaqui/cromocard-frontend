import { useId } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { Select } from '@/components/Select/Select';
import { Switch } from '@/components/Switch/Switch';
import { cn } from '@/utils/cn';

import {
  accessibilityLabels,
  colorFilterLabels,
  fontScaleLabels,
} from '../../accessibility.labels';
import { COLOR_FILTERS, type ColorFilter, FONT_SCALES } from '../../accessibility.types';
import { useAccessibility } from '../../hooks/useAccessibility';
import styles from './AccessibilitySettings.module.css';

const FILTER_OPTIONS = COLOR_FILTERS.map((filter) => ({
  value: filter,
  label: colorFilterLabels[filter],
}));

function isColorFilter(value: string): value is ColorFilter {
  return (COLOR_FILTERS as readonly string[]).includes(value);
}

function FontScaleOptions({ labelId }: { labelId: string }) {
  const { preferences, update } = useAccessibility();
  return (
    <div role="radiogroup" aria-labelledby={labelId} className={styles.scaleOptions}>
      {FONT_SCALES.map((scale) => (
        <button
          key={scale}
          type="button"
          role="radio"
          aria-checked={preferences.fontScale === scale}
          className={cn(styles.scaleOption, preferences.fontScale === scale && styles.active)}
          onClick={() => update({ fontScale: scale })}
        >
          {fontScaleLabels[scale]}
        </button>
      ))}
    </div>
  );
}

function FontScaleField() {
  const { preferences } = useAccessibility();
  const labelId = useId();
  return (
    <div className={styles.scale}>
      <p className={styles.scaleHeader}>
        <span id={labelId} className={styles.label}>
          {accessibilityLabels.fontScale}
        </span>
        <span className={styles.current}>{fontScaleLabels[preferences.fontScale]}</span>
      </p>
      <FontScaleOptions labelId={labelId} />
    </div>
  );
}

function ColorFilterField() {
  const { preferences, update } = useAccessibility();
  return (
    <div className={styles.filter}>
      <p className={styles.label}>{accessibilityLabels.colorFilter}</p>
      <p className={styles.hint}>{accessibilityLabels.colorFilterHint}</p>
      <Select
        label={accessibilityLabels.colorFilter}
        hideLabel
        options={FILTER_OPTIONS}
        value={preferences.colorFilter}
        onChange={(event) =>
          isColorFilter(event.target.value) && update({ colorFilter: event.target.value })
        }
      />
    </div>
  );
}

interface ToggleRowProps {
  label: string;
  hint: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}

function ToggleRow({ label, hint, checked, onChange }: ToggleRowProps) {
  return (
    <div className={styles.toggle}>
      <div>
        <p className={styles.label}>{label}</p>
        <p className={styles.hint}>{hint}</p>
      </div>
      <Switch label={label} checked={checked} onChange={onChange} />
    </div>
  );
}

function ToggleFields() {
  const { preferences, reducedMotionActive, update } = useAccessibility();
  return (
    <div className={styles.toggles}>
      <ToggleRow
        label={accessibilityLabels.highContrast}
        hint={accessibilityLabels.highContrastHint}
        checked={preferences.highContrast}
        onChange={(highContrast) => update({ highContrast })}
      />
      <ToggleRow
        label={accessibilityLabels.reducedMotion}
        hint={accessibilityLabels.reducedMotionHint}
        checked={reducedMotionActive}
        onChange={(reducedMotion) => update({ reducedMotion })}
      />
    </div>
  );
}

export function AccessibilitySettings() {
  const titleId = useId();
  return (
    <section className={styles.section} aria-labelledby={titleId}>
      <header className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          <Icon name="tune" size={24} />
          {accessibilityLabels.title}
        </h2>
        <p className={styles.description}>{accessibilityLabels.description}</p>
      </header>
      <FontScaleField />
      <div className={styles.columns}>
        <ColorFilterField />
        <ToggleFields />
      </div>
    </section>
  );
}
