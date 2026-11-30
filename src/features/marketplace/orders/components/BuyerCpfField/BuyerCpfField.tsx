import { TextField } from '@/components/TextField/TextField';

import { maskCpfInput } from '../../checkout.format';
import { checkoutTexts as texts } from '../../checkout.labels';

interface BuyerCpfFieldProps {
  value: string;
  error: string | null;
  onChange: (value: string) => void;
}

export function BuyerCpfField({ value, error, onChange }: BuyerCpfFieldProps) {
  return (
    <TextField
      label={texts.cpf}
      hideLabel
      inputMode="numeric"
      autoComplete="off"
      placeholder={texts.cpfPlaceholder}
      value={value}
      error={error ?? undefined}
      onChange={(event) => onChange(maskCpfInput(event.target.value))}
    />
  );
}
