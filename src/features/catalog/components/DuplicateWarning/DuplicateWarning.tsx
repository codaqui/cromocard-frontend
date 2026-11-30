import { Link } from 'react-router';

import { cardProfilePathFor, catalogDraftsPathFor } from '@/routes/paths';

import { formatAlbumNumber, isDraftCard } from '../../catalog.format';
import type { CardDuplicate } from '../../catalog.types';
import styles from './DuplicateWarning.module.css';

const NEW_TAB_LINK_LABEL = 'Ver carta existente (abre em nova aba)';

interface DuplicateWarningProps {
  duplicate: CardDuplicate;
  inAlbum: boolean;
}

function identityOf({ name, number, code }: CardDuplicate): string {
  const numbered = number ? `${name} #${formatAlbumNumber(number)}` : name;
  return code ? `${numbered} (${code})` : numbered;
}

function existingCardPathOf(duplicate: CardDuplicate): string {
  return isDraftCard(duplicate)
    ? catalogDraftsPathFor(duplicate.name)
    : cardProfilePathFor(duplicate.id);
}

export function DuplicateWarning({ duplicate, inAlbum }: DuplicateWarningProps) {
  const where = inAlbum ? 'neste álbum' : 'sem álbum';
  const draftNote = isDraftCard(duplicate) ? ', salva como rascunho' : '';

  return (
    <div className={styles.warning} role="status">
      <p className={styles.text}>
        Já existe uma carta com este nome {where}: {identityOf(duplicate)}
        {draftNote}. Você pode cadastrar mesmo assim.
      </p>
      <Link
        className={styles.link}
        to={existingCardPathOf(duplicate)}
        target="_blank"
        rel="noreferrer"
        aria-label={NEW_TAB_LINK_LABEL}
      >
        Ver carta existente
      </Link>
    </div>
  );
}
