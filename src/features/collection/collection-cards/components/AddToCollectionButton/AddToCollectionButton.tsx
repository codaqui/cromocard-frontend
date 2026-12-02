import { useState } from 'react';

import { Button } from '@/components/Button/Button';
import { Toast } from '@/components/Toast/Toast';
import { LoginRequiredDialog } from '@/features/auth';
import { useAuth } from '@/hooks/useAuth';

import { collectionCardsTexts as texts } from '../../collection-cards.labels';
import { useCollectionCardHolding } from '../../collection-cards.queries';
import { useCardAdding } from '../../hooks/useCardAdding';

interface AddToCollectionButtonProps {
  cardId: string;
}

function GuestButton() {
  const [loginOpen, setLoginOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setLoginOpen(true)}>
        {texts.addToCollection}
      </Button>
      <LoginRequiredDialog open={loginOpen} onClose={() => setLoginOpen(false)} />
    </>
  );
}

/** O cliente adiciona a carta; com ela na coleção, o botão vira "Na coleção", desabilitado (R12, L7). */
function CustomerButton({ cardId }: AddToCollectionButtonProps) {
  const holding = useCollectionCardHolding(cardId, true);
  const adding = useCardAdding();
  const inCollection = holding.data !== undefined && holding.data.status !== 'MISSING';
  return (
    <>
      <Button
        variant="secondary"
        disabled={!holding.data || inCollection || adding.savingCardId === cardId}
        onClick={() => adding.add({ cardId, quantity: 1 })}
      >
        {inCollection ? texts.inCollection : texts.addToCollection}
      </Button>
      <Toast
        message={adding.notice?.message ?? null}
        tone={adding.notice?.tone}
        onDismiss={adding.dismissNotice}
      />
    </>
  );
}

/** "Adicionar à coleção" do perfil da carta: o visitante entra antes (CCD030) e o administrador não vê (L11). */
export function AddToCollectionButton({ cardId }: AddToCollectionButtonProps) {
  const { user } = useAuth();
  if (!user) return <GuestButton />;
  if (user.role === 'ADMIN') return null;
  return <CustomerButton cardId={cardId} />;
}
