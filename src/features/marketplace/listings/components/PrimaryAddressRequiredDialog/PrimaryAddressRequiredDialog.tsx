import { ListingNoticeDialog } from '../ListingNoticeDialog/ListingNoticeDialog';

interface PrimaryAddressRequiredDialogProps {
  onClose: () => void;
  onRegisterAddress: () => void;
}

export function PrimaryAddressRequiredDialog({
  onClose,
  onRegisterAddress,
}: PrimaryAddressRequiredDialogProps) {
  return (
    <ListingNoticeDialog
      title="Cadastre seu endereço principal antes de anunciar. Ele é a origem do frete."
      actions={[{ label: 'Cadastrar endereço', onClick: onRegisterAddress }]}
      onClose={onClose}
      closable
    />
  );
}
