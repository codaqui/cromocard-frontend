import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';

import { EmptyAlbumShareDialog } from '../EmptyAlbumShareDialog/EmptyAlbumShareDialog';
import { ShareProgressModal } from '../ShareProgressModal/ShareProgressModal';

export interface ShareableAlbum {
  albumId: string;
  title: string;
  totalCards: number;
  counts: { owned: number };
}

interface ShareProgressButtonProps {
  album: ShareableAlbum;
  label: string;
  className?: string;
}

type ShareStep = 'closed' | 'emptyAlert' | 'modal';

/** Álbum com total e nenhuma possuída: 1 de 200 arredonda para 0%, mas já não é vazio (R7, L13). */
const isEmptyAlbum = ({ totalCards, counts }: ShareableAlbum) =>
  totalCards > 0 && counts.owned === 0;

/** "Compartilhar progresso" do cabeçalho do álbum: o alerta do álbum vazio e depois o modal (R2, R7). */
export function ShareProgressButton({ album, label, className }: ShareProgressButtonProps) {
  const [step, setStep] = useState<ShareStep>('closed');
  const close = () => setStep('closed');
  return (
    <>
      <Button
        variant="secondary"
        className={className}
        onClick={() => setStep(isEmptyAlbum(album) ? 'emptyAlert' : 'modal')}
      >
        <Icon name="share" size={16} />
        {label}
      </Button>
      <EmptyAlbumShareDialog
        open={step === 'emptyAlert'}
        albumTitle={album.title}
        onCancel={close}
        onConfirm={() => setStep('modal')}
      />
      <ShareProgressModal open={step === 'modal'} albumId={album.albumId} onClose={close} />
    </>
  );
}
