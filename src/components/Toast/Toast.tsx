import { useEffect, useEffectEvent } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { cn } from '@/utils/cn';

import styles from './Toast.module.css';

type ToastTone = 'success' | 'danger' | 'warning';

type ToastPlacement = 'top' | 'bottom' | 'bottomCenter';

export interface ToastAction {
  label: string;
  onClick: () => void;
}

interface ToastProps {
  message: string | null;
  /** Segunda linha do aviso, como no Figma: "Charizard foi publicada e já aparece nas buscas." */
  detail?: string;
  tone?: ToastTone;
  /**
   * `top`: no alto, à direita, abaixo da barra, como no frame 832-1149. `bottomCenter`: embaixo, no centro da área
   * de conteúdo (fora o menu lateral), como o "Desfazer" do frame 675-10770.
   */
  placement?: ToastPlacement;
  tinted?: boolean;
  /** Ação do aviso, como o "Desfazer" do frame 675-11716: entra no lugar do botão de fechar. */
  action?: ToastAction;
  durationMs?: number;
  onDismiss: () => void;
}

const DEFAULT_DURATION_MS = 5000;

const toneIcon = { success: 'check', danger: 'errorCircle', warning: 'infoOutline' } as const;

interface ToastMessageProps {
  message: string;
  detail?: string;
  tone?: ToastTone;
  tinted?: boolean;
  action?: ToastAction;
  onDismiss: () => void;
}

interface ToastLook {
  tone: ToastTone;
  asCard: boolean;
  withAction: boolean;
  tinted: boolean;
}

const toastClass = ({ tone, asCard, withAction, tinted }: ToastLook) =>
  cn(
    styles.toast,
    styles[tone],
    asCard && styles.card,
    withAction && styles.withAction,
    tinted && styles.tinted,
  );

function ToastEnd({ action, onDismiss }: Pick<ToastMessageProps, 'action' | 'onDismiss'>) {
  if (action)
    return (
      <button type="button" className={styles.action} onClick={action.onClick}>
        {action.label}
      </button>
    );
  return (
    <button type="button" className={styles.close} aria-label="Fechar aviso" onClick={onDismiss}>
      ×
    </button>
  );
}

/** Com a segunda linha, o aviso vira o cartão do Figma: ícone, borda na cor do tom e título claro. */
function ToastMessage({
  message,
  detail,
  tone = 'success',
  tinted = false,
  action,
  onDismiss,
}: ToastMessageProps) {
  const asCard = Boolean(detail) || action !== undefined;
  return (
    <div className={toastClass({ tone, asCard, withAction: action !== undefined, tinted })}>
      {asCard && (
        <span className={styles.icon} aria-hidden="true">
          <Icon name={toneIcon[tone]} size={20} />
        </span>
      )}
      <span className={styles.text}>
        <span className={detail && styles.title}>{message}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      <ToastEnd action={action} onDismiss={onDismiss} />
    </div>
  );
}

export function Toast({
  message,
  placement = 'bottom',
  durationMs = DEFAULT_DURATION_MS,
  onDismiss,
  ...look
}: ToastProps) {
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => dismiss(), durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs]);

  return (
    <div
      className={cn(styles.region, styles[placement])}
      role={look.tone === 'danger' ? 'alert' : 'status'}
    >
      {message && <ToastMessage message={message} {...look} onDismiss={onDismiss} />}
    </div>
  );
}
