import { Link } from 'react-router';

import { cardProfilePathFor } from '@/routes/paths';

import { formatAlbumNumber } from '../../catalog.format';
import type { CardDuplicate } from '../../catalog.types';
import styles from './DuplicateWarning.module.css';

interface DuplicateWarningProps {
  duplicate: CardDuplicate;
  inAlbum: boolean;
}

function identityOf({ name, number, code }: CardDuplicate): string {
  const numbered = number ? `${name} #${formatAlbumNumber(number)}` : name;
  return code ? `${numbered} (${code})` : numbered;
}

/** "Já existe uma carta com este nome neste álbum: …", acima dos dados (frame 832-7887, L7). */
export function DuplicateWarning({ duplicate, inAlbum }: DuplicateWarningProps) {
  const where = inAlbum ? 'neste álbum' : 'sem álbum';
  const draftNote = duplicate.status === 'DRAFT' ? ', salva como rascunho' : '';

  return (
    <div className={styles.warning} role="status">
      <p className={styles.text}>
        Já existe uma carta com este nome {where}: {identityOf(duplicate)}
        {draftNote}. Você pode cadastrar mesmo assim.
      </p>
      {duplicate.status === 'ACTIVE' && (
        <Link
          className={styles.link}
          to={cardProfilePathFor(duplicate.id)}
          target="_blank"
          rel="noreferrer"
        >
          Ver carta existente
        </Link>
      )}
    </div>
  );
}
