import { ButtonLink } from '@/components/ButtonLink/ButtonLink';
import { Icon } from '@/components/Icon/Icon';
import { cardProfilePathFor } from '@/routes/paths';

import { albumDetailTexts as texts } from '../../album-detail.labels';
import styles from './CardDetailsLink.module.css';

/** "Ver Detalhes" leva ao perfil da carta, que já existe (CCD030, L17). */
export function CardDetailsLink({ cardId, name }: { cardId: string; name: string }) {
  return (
    <ButtonLink
      variant="secondary"
      className={styles.details}
      to={cardProfilePathFor(cardId)}
      aria-label={`${texts.details} de ${name}`}
    >
      {texts.details}
      <Icon name="arrowForward" size={14} />
    </ButtonLink>
  );
}
