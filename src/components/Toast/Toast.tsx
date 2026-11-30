import { useEffect, useEffectEvent, useId, useState } from 'react';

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
  action?: ToastAction;
  durationMs?: number;
  onDismiss: () => void;
}

const DEFAULT_DURATION_MS = 5000;
export const ACTION_DURATION_MS = 10_000;

const toneIcon = { success: 'check', danger: 'errorCircle', warning: 'infoOutline' } as const;

interface ToastMessageProps {
  textId: string;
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

function ToastEnd({
  textId,
  action,
  onDismiss,
}: Pick<ToastMessageProps, 'textId' | 'action' | 'onDismiss'>) {
  if (action)
    return (
      <button
        type="button"
        className={styles.action}
        aria-describedby={textId}
        onClick={action.onClick}
      >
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
  textId,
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
      <span id={textId} className={styles.text}>
        <span className={detail && styles.title}>{message}</span>
        {detail && <span className={styles.detail}>{detail}</span>}
      </span>
      <ToastEnd textId={textId} action={action} onDismiss={onDismiss} />
    </div>
  );
}

function useAutoDismiss(message: string | null, durationMs: number, onDismiss: () => void) {
  const [paused, setPaused] = useState(false);
  const dismiss = useEffectEvent(onDismiss);

  useEffect(() => {
    if (!message || paused) return;
    const timer = setTimeout(() => dismiss(), durationMs);
    return () => clearTimeout(timer);
  }, [message, durationMs, paused]);

  return {
    onMouseEnter: () => setPaused(true),
    onMouseLeave: () => setPaused(false),
    onFocus: () => setPaused(true),
    onBlur: () => setPaused(false),
  };
}

export function Toast({
  message,
  placement = 'bottom',
  durationMs,
  onDismiss,
  ...look
}: ToastProps) {
  const textId = useId();
  const duration = durationMs ?? (look.action ? ACTION_DURATION_MS : DEFAULT_DURATION_MS);
  const pause = useAutoDismiss(message, duration, onDismiss);

  return (
    <div
      className={cn(styles.region, styles[placement])}
      role={look.tone === 'danger' ? 'alert' : 'status'}
      {...pause}
    >
      {message && (
        <ToastMessage textId={textId} message={message} {...look} onDismiss={onDismiss} />
      )}
    </div>
  );
}
