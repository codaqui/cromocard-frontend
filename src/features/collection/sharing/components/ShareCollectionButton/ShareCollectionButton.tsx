import { type ReactNode, useState } from 'react';

import { Button } from '@/components/Button/Button';

import { ShareCollectionDialog } from '../ShareCollectionDialog/ShareCollectionDialog';

interface ShareCollectionButtonProps {
  children: ReactNode;
  className?: string;
}

/** "Compartilhar coleção" do Início e de Meus álbuns (R2, L11): abre o modal do frame 1160-9616. */
export function ShareCollectionButton({ children, className }: ShareCollectionButtonProps) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button variant="secondary" className={className} onClick={() => setOpen(true)}>
        {children}
      </Button>
      <ShareCollectionDialog open={open} onClose={() => setOpen(false)} />
    </>
  );
}
