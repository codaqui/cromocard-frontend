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

/** "Qtd:" com o "+" e o número editável (CCD017); o "−" ganha ação na CCD018. A faltante não muda a quantidade (R8). */
export function CardQuantityControl({ quantity, isSaving, onChange }: CardQuantityControlProps) {
  const editor = useQuantityEditor(quantity, onChange);
  const isMissing = quantity === 0;
  const canIncrease = !isMissing && !isSaving && quantity < MAX_CARD_QUANTITY;
  return (
    <div className={styles.field}>
      <div className={cn(styles.quantity, isMissing && styles.empty)}>
        <span className={styles.label}>{texts.quantity}</span>
        <StepButton label={texts.decrease} icon="removeBold" />
        <QuantityValue quantity={quantity} editable={!isMissing && !isSaving} editor={editor} />
        <StepButton
          label={texts.increase}
          icon="addBold"
          onClick={canIncrease ? () => onChange(quantity + 1) : undefined}
        />
      </div>
      {editor.error && (
        <p className={styles.alert} role="alert">
          {editor.error}
        </p>
      )}
    </div>
  );
}
