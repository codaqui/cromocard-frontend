import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { orderCodeOf } from '@/features/marketplace';
import { WARNING_REASON_MAX_LENGTH } from '@/lib/reason';
import { formatReaisWithCents } from '@/utils/formatReais';

import { actionErrorMessageOf } from '../../admin-orders.format';
import { cancelRefundTexts as texts } from '../../admin-orders.labels';
import { useCancelAdminOrder } from '../../admin-orders.queries';
import type { AdminOrderDetail, OrderNotice } from '../../admin-orders.types';

const reasonField = {
  requireReason: true,
  plainReasonLabel: true,
  reasonLabel: texts.reasonLabel,
  reasonPlaceholder: texts.reasonPlaceholder,
  reasonRequiredMessage: texts.reasonRequired,
  reasonMaxLength: WARNING_REASON_MAX_LENGTH,
};

interface CancelRefundDialogProps {
  order: AdminOrderDetail;
  onClose: () => void;
  onDone: (notice: OrderNotice) => void;
}

export function CancelRefundDialog({ order, onClose, onDone }: CancelRefundDialogProps) {
  const cancel = useCancelAdminOrder(order.id);
  const code = orderCodeOf(order.code);
  const confirm = (reason = '') =>
    cancel.mutate(reason, {
      onSuccess: () => onDone({ message: texts.success(code), detail: texts.successDetail }),
    });
  return (
    <ConfirmDialog
      open
      variant="compact"
      tone="danger"
      title={texts.title(code)}
      message={texts.message(formatReaisWithCents(order.payment.totalAmount))}
      {...reasonField}
      confirmLabel={texts.confirm}
      cancelLabel={texts.back}
      isConfirming={cancel.isPending}
      errorMessage={actionErrorMessageOf(cancel.error)}
      onConfirm={confirm}
      onCancel={onClose}
    />
  );
}
