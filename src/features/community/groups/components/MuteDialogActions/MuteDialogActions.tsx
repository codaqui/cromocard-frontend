import { Button } from '@/components/Button/Button';

export interface MuteDialogActionsProps {
  confirmLabel: string;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function MuteDialogActions(props: MuteDialogActionsProps) {
  return (
    <>
      <Button variant="secondary" onClick={props.onCancel}>
        Cancelar
      </Button>
      <Button onClick={props.onConfirm} disabled={props.isSubmitting}>
        {props.confirmLabel}
      </Button>
    </>
  );
}
