import { ListingNoticeDialog } from '../ListingNoticeDialog/ListingNoticeDialog';

interface ListingBlockedDialogProps {
  onClose: () => void;
  onConnectAccount: () => void;
}

export function ListingBlockedDialog({ onClose, onConnectAccount }: ListingBlockedDialogProps) {
  return (
    <ListingNoticeDialog
      title="Conecte sua conta de recebimento antes de anunciar"
      text="Para publicar um anúncio, sua conta Stripe precisa estar pronta para receber. O cadastro leva poucos minutos."
      actions={[
        { label: 'Agora não', onClick: onClose, variant: 'secondary' },
        { label: 'Conectar conta Stripe', onClick: onConnectAccount },
      ]}
      onClose={onClose}
    />
  );
}
