import { type MouseEvent, type ReactNode, type Ref, useId } from 'react';

import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { useOverlay } from '@/hooks/useOverlay';
import { cn } from '@/utils/cn';

import styles from './OverlayDialog.module.css';

export interface OverlayDialogProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  footer?: ReactNode;
  dismissible?: boolean;
  role?: 'dialog' | 'alertdialog';
  descriptionId?: string;
  /** Um `IconName` entra no quadro padrão à esquerda do título; qualquer outro nó renderiza como veio, para ícones com estilo próprio (como o selo colorido por gravidade dos diálogos de moderação). */
  icon?: IconName | Exclude<ReactNode, string>;
  /** Linha de apoio acima do título, como nos diálogos de moderação do Figma. */
  eyebrow?: ReactNode;
  /** Linha de apoio abaixo do título, como nos formulários do catálogo no Figma. */
  subtitle?: ReactNode;
  /** Ao lado do título, como o selo do status no detalhe do pedido do BackOffice (1157-30793). */
  titleAddon?: ReactNode;
  /**
   * `confirm` (30rem) para o Confirmar recebimento do comprador (1112-9136);
   * `narrow` (35rem) para os modais do chat, como o de bloquear ou denunciar (1160-34298);
   * `label` (37,5rem) para o modal Gerar etiqueta do vendedor (675-7788);
   * `wide` para formulários de duas colunas (48rem), como o cadastro de usuário no Figma;
   * `form` para formulários de uma coluna larga (42rem), como o Criar anúncio;
   * `large` para formulários com dois painéis (64rem), como o cadastro de carta.
   */
  size?: DialogSize;
  /**
   * `framed`: cabeçalho e rodapé em faixas separadas, como os formulários do catálogo no Figma;
   * `compact`: modal pequeno, com borda e sem o botão de fechar, como os avisos do catálogo;
   * `dense`: faixas de cabeçalho e rodapé mais baixas e título de 18 px, como os modais do chat;
   * `search`: modal de busca de 600 px, borda azul e respiro de 28 px, como o Adicionar carta (1160-28449);
   * `share`: modal de 768 px com o título pequeno em caixa alta e faixas no cabeçalho e no rodapé, como o
   * Compartilhar progresso (1160-25301);
   * `alert`: aviso de 480 px com respiro de 28 px e título de 20 px, como o álbum vazio (1160-26693).
   * `confirm`: confirmação de 500 px, borda azul, respiro de 28 px e título de 20 px, como o Remover álbum (1160-27915).
   * `outlined`: painel escuro com borda azul fina e sem faixas, como o de denunciar perfil (1160-17495).
   */
  variant?: DialogVariant;
}

interface OverlayDialogWithPlacementProps extends OverlayDialogProps {
  placement: 'center' | 'right';
}

type DialogSize = 'default' | 'confirm' | 'narrow' | 'label' | 'medium' | 'form' | 'wide' | 'large';

type DialogVariant =
  | 'default'
  | 'framed'
  | 'compact'
  | 'dense'
  | 'search'
  | 'share'
  | 'alert'
  | 'confirm'
  | 'outlined';

const keepOpen = () => undefined;

const closeOnBackdropClick = (onClose: () => void) => (event: MouseEvent) =>
  event.target === event.currentTarget && onClose();

interface DialogHeaderProps extends Pick<
  OverlayDialogProps,
  'title' | 'icon' | 'eyebrow' | 'titleAddon'
> {
  titleId: string;
  subtitle?: ReactNode;
  dismissible: boolean;
  /** O modal compacto do Figma não tem o botão de fechar: fecha pelos botões ou pelo Esc. */
  closable: boolean;
  onClose: () => void;
}

function isIconName(icon: OverlayDialogProps['icon']): icon is IconName {
  return typeof icon === 'string';
}

function DialogIcon({ icon }: Pick<DialogHeaderProps, 'icon'>) {
  if (!icon) return null;
  if (isIconName(icon)) {
    return (
      <span className={styles.headerIcon} aria-hidden="true">
        <Icon name={icon} size={22} />
      </span>
    );
  }
  return icon;
}

type DialogTitlesProps = Pick<
  DialogHeaderProps,
  'titleId' | 'title' | 'subtitle' | 'eyebrow' | 'titleAddon'
>;

function DialogTitle({ titleId, title, titleAddon }: DialogTitlesProps) {
  const heading = (
    <h2 id={titleId} className={styles.title}>
      {title}
    </h2>
  );
  if (!titleAddon) return heading;
  return (
    <div className={styles.titleRow}>
      {heading}
      {titleAddon}
    </div>
  );
}

function DialogTitles({ subtitle, eyebrow, ...title }: DialogTitlesProps) {
  return (
    <div className={styles.titles}>
      {eyebrow}
      <DialogTitle {...title} />
      {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
    </div>
  );
}

function CloseButton({ dismissible, onClose }: Pick<DialogHeaderProps, 'dismissible' | 'onClose'>) {
  return (
    <button
      type="button"
      className={styles.close}
      aria-label="Fechar"
      disabled={!dismissible}
      onClick={onClose}
    >
      ×
    </button>
  );
}

function DialogHeader({ icon, closable, dismissible, onClose, ...titles }: DialogHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.heading}>
        <DialogIcon icon={icon} />
        <DialogTitles {...titles} />
      </div>
      {closable && <CloseButton dismissible={dismissible} onClose={onClose} />}
    </header>
  );
}

interface DialogPanelProps extends Omit<OverlayDialogWithPlacementProps, 'open'> {
  ref: Ref<HTMLDivElement>;
  titleId: string;
  dismissible: boolean;
}

const sizeClassName: Record<DialogSize, string | undefined> = {
  default: undefined,
  confirm: styles.receiptDialog,
  narrow: styles.narrowDialog,
  label: styles.labelDialog,
  medium: styles.mediumDialog,
  form: styles.formDialog,
  wide: styles.wideDialog,
  large: styles.largeDialog,
};

const variantClassName: Record<DialogVariant, string | undefined> = {
  default: undefined,
  framed: styles.framedDialog,
  compact: styles.compactDialog,
  dense: cn(styles.framedDialog, styles.denseDialog),
  search: styles.searchDialog,
  share: styles.shareDialog,
  alert: styles.alertDialog,
  confirm: styles.confirmDialog,
  outlined: styles.outlinedDialog,
};

interface DialogLook {
  placement: 'center' | 'right';
  size: DialogSize;
  variant: DialogVariant;
}

function dialogClassName({ placement, size, variant }: DialogLook) {
  return cn(
    styles.dialog,
    styles[`${placement}Dialog`],
    variantClassName[variant],
    sizeClassName[size],
  );
}

function DialogPanel({
  ref,
  titleId,
  placement,
  role = 'dialog',
  size = 'default',
  variant = 'default',
  ...content
}: DialogPanelProps) {
  return (
    <div
      ref={ref}
      role={role}
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={content.descriptionId}
      tabIndex={-1}
      className={dialogClassName({ placement, size, variant })}
    >
      <DialogHeader {...content} titleId={titleId} closable={variant !== 'compact'} />
      <div className={styles.body}>{content.children}</div>
      {content.footer && <footer className={styles.footer}>{content.footer}</footer>}
    </div>
  );
}

/** O modal compacto do Figma escurece o fundo sem desfocar. */
function overlayClassName({
  placement,
  variant,
}: Pick<OverlayDialogWithPlacementProps, 'placement' | 'variant'>) {
  return cn(styles.overlay, styles[placement], variant === 'compact' && styles.sharpOverlay);
}

export function OverlayDialog({
  open,
  dismissible = true,
  ...panel
}: OverlayDialogWithPlacementProps) {
  const titleId = useId();
  const close = dismissible ? panel.onClose : keepOpen;
  const dialogRef = useOverlay<HTMLDivElement>(open, close);

  if (!open) return null;

  return (
    <div className={overlayClassName(panel)} onMouseDown={closeOnBackdropClick(close)}>
      <DialogPanel
        {...panel}
        ref={dialogRef}
        titleId={titleId}
        dismissible={dismissible}
        onClose={close}
      />
    </div>
  );
}
