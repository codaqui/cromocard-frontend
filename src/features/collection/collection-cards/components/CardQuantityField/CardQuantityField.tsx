import { useId } from 'react';

import type { QuantityField } from '../../hooks/useQuantityField';
import styles from './CardQuantityField.module.css';

interface CardQuantityFieldProps {
  label: string;
  field: QuantityField;
}

/** O campo de quantidade ao lado de "Adicionar" ou de "Salvar" (CCD036, L4), no estilo do campo de busca do modal. */
export function CardQuantityField({ label, field }: CardQuantityFieldProps) {
  const errorId = useId();
  return (
    <>
      <input
        className={styles.input}
        type="text"
        inputMode="numeric"
        aria-label={label}
        aria-invalid={field.error ? true : undefined}
        aria-describedby={field.error ? errorId : undefined}
        value={field.value}
        onChange={(event) => field.change(event.target.value)}
      />
      {field.error && (
        <p id={errorId} role="alert" className={styles.error}>
          {field.error}
        </p>
      )}
    </>
  );
}
