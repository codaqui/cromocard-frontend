import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';
import { TextField } from '@/components/TextField/TextField';
import { cn } from '@/utils/cn';

import styles from './PeriodFilter.module.css';

export type PeriodPreset = 'today' | '7d' | '30d' | '1y';

export interface PeriodOption<P extends string = PeriodPreset> {
  value: P;
  label: string;
  shortLabel?: string;
}

export interface DateRange {
  from: string;
  to: string;
}

export type Period<P extends string = PeriodPreset> = { preset: P } | DateRange;

interface PeriodFilterProps<P extends string> {
  value: Period<P>;
  onChange: (period: Period<P>) => void;
  options?: PeriodOption<P>[];
  summary?: string;
  size?: 'md' | 'sm';
}

const presetOptions: PeriodOption[] = [
  { value: 'today', label: 'Hoje' },
  { value: '7d', label: '7 dias', shortLabel: '7D' },
  { value: '30d', label: '30 dias', shortLabel: '30 Dias' },
  { value: '1y', label: '1 ano' },
];

const isDateRange = <P extends string>(period: Period<P>): period is DateRange => 'from' in period;

interface PresetButtonProps {
  label: string;
  shortLabel?: string;
  withCalendar?: boolean;
  pressed: boolean;
  onClick: () => void;
}

function PresetButton({ label, shortLabel, withCalendar, pressed, onClick }: PresetButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      aria-label={shortLabel ? label : undefined}
      className={cn(styles.preset, pressed && styles.pressed)}
      onClick={onClick}
    >
      {withCalendar && <Icon name="calendar" size={14} />}
      {shortLabel ?? label}
    </button>
  );
}

function useDateRange(initial?: DateRange) {
  const [from, setFrom] = useState(initial?.from ?? '');
  const [to, setTo] = useState(initial?.to ?? '');
  const isInverted = Boolean(from && to && from > to);
  const canApply = Boolean(from && to) && !isInverted;

  return { from, to, setFrom, setTo, isInverted, canApply };
}

interface CustomRangeProps {
  initial?: DateRange;
  onApply: (range: DateRange) => void;
}

function CustomRange({ initial, onApply }: CustomRangeProps) {
  const { from, to, setFrom, setTo, isInverted, canApply } = useDateRange(initial);

  return (
    <div className={styles.range}>
      <TextField
        label="De"
        type="date"
        value={from}
        onChange={(event) => setFrom(event.target.value)}
      />
      <TextField
        label="Até"
        type="date"
        value={to}
        error={isInverted ? 'A data final precisa ser igual ou depois da inicial' : undefined}
        onChange={(event) => setTo(event.target.value)}
      />
      <Button variant="secondary" disabled={!canApply} onClick={() => onApply({ from, to })}>
        Aplicar
      </Button>
    </div>
  );
}

const customButton = { label: 'Personalizado', withCalendar: true };

interface PresetGroupProps<P extends string> {
  options: PeriodOption<P>[];
  activePreset?: P;
  isCustomOpen: boolean;
  onSelectPreset: (preset: P) => void;
  onOpenCustom: () => void;
}

function PresetGroup<P extends string>({
  options,
  activePreset,
  isCustomOpen,
  onSelectPreset,
  onOpenCustom,
}: PresetGroupProps<P>) {
  return (
    <div role="group" aria-label="Período" className={styles.presets}>
      {options.map((option) => (
        <PresetButton
          key={option.value}
          label={option.label}
          shortLabel={option.shortLabel}
          pressed={option.value === activePreset}
          onClick={() => onSelectPreset(option.value)}
        />
      ))}
      <PresetButton {...customButton} pressed={isCustomOpen} onClick={onOpenCustom} />
    </div>
  );
}

function usePeriodFilter<P extends string>(
  value: Period<P>,
  onChange: (period: Period<P>) => void,
) {
  const [isCustomRequested, setIsCustomRequested] = useState(false);
  const isCustomOpen = isCustomRequested || isDateRange(value);
  const activePreset = !isCustomOpen && !isDateRange(value) ? value.preset : undefined;
  const selectPreset = (preset: P) => {
    setIsCustomRequested(false);
    onChange({ preset });
  };
  return { isCustomOpen, activePreset, selectPreset, openCustom: () => setIsCustomRequested(true) };
}

export function PeriodFilter<P extends string = PeriodPreset>({
  value,
  onChange,
  options = presetOptions as PeriodOption<P>[],
  summary,
  size = 'md',
}: PeriodFilterProps<P>) {
  const { isCustomOpen, activePreset, selectPreset, openCustom } = usePeriodFilter(value, onChange);

  return (
    <div className={cn(styles.filter, size === 'sm' && styles.small)}>
      <PresetGroup
        options={options}
        activePreset={activePreset}
        isCustomOpen={isCustomOpen}
        onSelectPreset={selectPreset}
        onOpenCustom={openCustom}
      />
      {summary && <span className={styles.summary}>{summary}</span>}
      {isCustomOpen && (
        <CustomRange initial={isDateRange(value) ? value : undefined} onApply={onChange} />
      )}
    </div>
  );
}
