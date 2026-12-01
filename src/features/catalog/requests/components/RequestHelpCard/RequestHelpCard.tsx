import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { helpLabels as labels } from '../../customer-requests.labels';
import styles from './RequestHelpCard.module.css';

export function RequestHelpCard() {
  return (
    <aside className={styles.card} aria-label={labels.title}>
      <span className={styles.icon}>
        <Icon name="infoOutline" size={22} />
      </span>
      <div className={styles.text}>
        <strong className={styles.title}>{labels.title}</strong>
        <span className={styles.hint}>{labels.text}</span>
      </div>
      <Link to={paths.help} className={styles.action}>
        {labels.action}
      </Link>
    </aside>
  );
}
