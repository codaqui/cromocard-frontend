import { type ComponentProps } from 'react';

import { describedByOf } from '@/components/FormField/field-ids';
import { type FieldLabelOptions, FormField } from '@/components/FormField/FormField';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { useFieldId } from '@/hooks/useFieldId';
import { cn } from '@/utils/cn';

import styles from './Select.module.css';

export interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps extends ComponentProps<'select'>, FieldLabelOptions {
  label: string;
  options: SelectOption[];
  placeholder?: string;
  hint?: string;
  error?: string;
  icon?: IconName;
  /** Ícone no lugar da seta, à direita (ex.: o globo do idioma). */
  trailingIcon?: IconName;
}

function SelectOptions({ options, placeholder }: Pick<SelectProps, 'options' | 'placeholder'>) {
  return (
    <>
      {placeholder && <option value="">{placeholder}</option>}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </>
  );
}

interface SelectControlProps extends ComponentProps<'select'> {
  icon?: IconName;
  trailingIcon?: IconName;
  options: SelectOption[];
  placeholder?: string;
}

function FieldIcon({ name, className }: { name?: IconName; className?: string }) {
  if (!name) return null;
  return (
    <span className={className}>
      <Icon name={name} size={20} />
    </span>
  );
}

function SelectControl({
  icon,
  trailingIcon,
  options,
  placeholder,
  className,
  ...selectProps
}: SelectControlProps) {
  const iconClasses = [icon && styles.withIcon, trailingIcon && styles.withTrailingIcon];
  return (
    <div className={styles.control}>
      <FieldIcon name={icon} className={styles.icon} />
      <select className={cn(styles.select, ...iconClasses, className)} {...selectProps}>
        <SelectOptions options={options} placeholder={placeholder} />
      </select>
      <FieldIcon name={trailingIcon} className={styles.trailingIcon} />
    </div>
  );
}

export function Select({
  label,
  hint,
  error,
  id,
  hideLabel,
  labelAside,
  ...controlProps
}: SelectProps) {
  const selectId = useFieldId(id);

  return (
    <FormField inputId={selectId} {...{ label, hint, error, hideLabel, labelAside }}>
      <SelectControl
        id={selectId}
        aria-invalid={Boolean(error)}
        aria-describedby={describedByOf(selectId, { hint, error })}
        {...controlProps}
      />
    </FormField>
  );
}
