import { ConfirmDialog } from '@/components/ConfirmDialog/ConfirmDialog';
import { orderCodeOf, sellerHandleOf } from '@/features/marketplace';
import { formatReaisWithCents } from '@/utils/formatReais';

import { actionErrorMessageOf } from '../../admin-orders.format';
import { releaseNowTexts as texts } from '../../admin-orders.labels';
import { useReleaseAdminOrder } from '../../admin-orders.queries';
import type { AdminOrderDetail, OrderNotice } from '../../admin-orders.types';
import styles from './ReleaseNowDialog.module.css';

interface ReleaseNowDialogProps {
  order: AdminOrderDetail;
  onClose: () => void;
  onDone: (notice: OrderNotice) => void;
}

function messageOf({ payment, seller }: AdminOrderDetail) {
  const net = formatReaisWithCents(payment.sellerNetAmount);
  return texts.message(net, sellerHandleOf(seller), formatReaisWithCents(payment.itemsAmount));
}

export function ReleaseNowDialog({ order, onClose, onDone }: ReleaseNowDialogProps) {
  const release = useReleaseAdminOrder(order.id);
  const code = orderCodeOf(order.code);
  const confirm = () =>
    release.mutate(undefined, {
      onSuccess: () => onDone({ message: texts.success(code), detail: texts.successDetail }),
    });
  return (
    <ConfirmDialog
      open
      variant="compact"
      title={texts.title}
      message={messageOf(order)}
      extraFields={<p className={styles.hint}>{texts.hint}</p>}
      confirmLabel={texts.confirm}
      cancelLabel={texts.back}
      isConfirming={release.isPending}
      errorMessage={actionErrorMessageOf(release.error)}
      onConfirm={confirm}
      onCancel={onClose}
    />
  );
}
