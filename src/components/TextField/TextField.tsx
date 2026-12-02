import { type ComponentProps, type ReactNode, useId } from 'react';

import { describedByOf } from '@/components/FormField/field-ids';
import { type FieldLabelOptions, FormField } from '@/components/FormField/FormField';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { cn } from '@/utils/cn';

import styles from './TextField.module.css';

interface InputControlProps extends ComponentProps<'input'> {
  icon?: IconName;
  prefixText?: string;
  endAdornment?: ReactNode;
}

interface TextFieldProps extends InputControlProps, FieldLabelOptions {
  label: string;
  hint?: string;
  error?: string;
}

function StartAdornment({ icon, prefixText }: Pick<InputControlProps, 'icon' | 'prefixText'>) {
  if (prefixText) return <span className={cn(styles.icon, styles.prefix)}>{prefixText}</span>;
  if (!icon) return null;
  return (
    <span className={styles.icon}>
      <Icon name={icon} size={20} />
    </span>
  );
}

function InputControl({
  icon,
  prefixText,
  endAdornment,
  className,
  ...inputProps
}: InputControlProps) {
  return (
    <div className={styles.control}>
      <StartAdornment icon={icon} prefixText={prefixText} />
      <input
        className={cn(
          styles.input,
          (icon ?? prefixText) && styles.withIcon,
          Boolean(endAdornment) && styles.withEnd,
          className,
        )}
        {...inputProps}
      />
      {endAdornment && <span className={styles.end}>{endAdornment}</span>}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  id,
  hideLabel,
  labelAside,
  plainLabel,
  ...controlProps
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;

  return (
    <FormField inputId={inputId} {...{ label, hint, error, hideLabel, labelAside, plainLabel }}>
      <InputControl
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedByOf(inputId, { hint, error })}
        {...controlProps}
      />
    </FormField>
  );
}
