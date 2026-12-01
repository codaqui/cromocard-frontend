import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import { MAX_CARD_QUANTITY } from '../../album-detail.schemas';
import { type QuantityEditor, useQuantityEditor } from '../../hooks/useQuantityEditor';
import styles from './CardQuantityControl.module.css';

interface CardQuantityControlProps {
  quantity: number;
  isSaving: boolean;
  onChange: (quantity: number) => void;
  onDecrement: () => void;
}

interface QuantityValueProps {
  quantity: number;
  editable: boolean;
  editor: QuantityEditor;
}

function QuantityInput({ editor }: { editor: QuantityEditor }) {
  return (
    <input
      className={styles.input}
      aria-label={texts.quantityInput}
      aria-invalid={Boolean(editor.error)}
      inputMode="numeric"
      autoFocus
      value={editor.draft}
      onChange={(event) => editor.change(event.target.value)}
      onKeyDown={editor.onKeyDown}
      onBlur={editor.confirm}
    />
  );
}

function QuantityValue({ quantity, editable, editor }: QuantityValueProps) {
  const label = `${texts.quantity} ${String(quantity)}`;
  if (editor.isEditing) return <QuantityInput editor={editor} />;
  if (!editable) {
    return (
      <output className={styles.value} aria-label={label}>
        {quantity}
      </output>
    );
  }
  return (
    <button
      type="button"
      className={cn(styles.value, styles.editable)}
      aria-label={label}
      title={texts.editQuantity}
      onClick={editor.start}
    >
      {quantity}
    </button>
  );
}

interface StepButtonProps {
  label: string;
  icon: 'addBold' | 'removeBold';
  onClick?: () => void;
}

function StepButton({ label, icon, onClick }: StepButtonProps) {
  return (
    <button
      type="button"
      className={styles.step}
      disabled={!onClick}
      aria-label={label}
      onClick={onClick}
    >
      <Icon name={icon} size={16} />
    </button>
  );
}

function QuantityAlert({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <p className={styles.alert} role="alert">
      {message}
    </p>
  );
}

/**
 * "Qtd:" com o "−" (CCD018), o número editável e o "+" (CCD017). Na carta faltante (0) nada muda a quantidade, e
 * enquanto a resposta não chega o controle espera.
 */
export function CardQuantityControl({ quantity, isSaving, ...on }: CardQuantityControlProps) {
  const editor = useQuantityEditor(quantity, on.onChange);
  const isMissing = quantity === 0;
  const canChange = !isMissing && !isSaving;
  const canIncrease = canChange && quantity < MAX_CARD_QUANTITY;
  return (
    <div className={styles.field}>
      <div className={cn(styles.quantity, isMissing && styles.empty)}>
        <span className={styles.label}>{texts.quantity}</span>
        <StepButton
          label={texts.decrease}
          icon="removeBold"
          onClick={canChange ? on.onDecrement : undefined}
        />
        <QuantityValue quantity={quantity} editable={canChange} editor={editor} />
        <StepButton
          label={texts.increase}
          icon="addBold"
          onClick={canIncrease ? () => on.onChange(quantity + 1) : undefined}
        />
      </div>
      <QuantityAlert message={editor.error} />
    </div>
  );
}
