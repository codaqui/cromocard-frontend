import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import styles from './RemoveCardButton.module.css';

interface RemoveCardButtonProps {
  disabled: boolean;
  onClick: () => void;
  className?: string;
}

/** A lixeira do cartão é o "Remover" do caso de uso (CCD018, L2), desabilitada com quantidade 0 (L5). */
export function RemoveCardButton({ disabled, onClick, className }: RemoveCardButtonProps) {
  return (
    <button
      type="button"
      className={cn(styles.remove, className)}
      disabled={disabled}
      aria-label={texts.remove}
      title={texts.remove}
      onClick={onClick}
    >
      <Icon name="deleteOutline" size={16} />
    </button>
  );
}
