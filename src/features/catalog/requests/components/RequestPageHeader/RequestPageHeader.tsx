import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import { requestPageLabels as labels } from '../../customer-requests.labels';
import styles from './RequestPageHeader.module.css';

interface RequestPageHeaderProps {
  crumb: string;
  title: string;
  intro: string;
  /** Total de solicitações do cliente, para "Minhas Solicitações Anteriores" (CCD023, R14). */
  total?: number;
}

function Breadcrumb({ crumb }: Pick<RequestPageHeaderProps, 'crumb'>) {
  return (
    <nav aria-label="Caminho" className={styles.breadcrumb}>
      <Link to={paths.home} className={styles.crumbLink}>
        <Icon name="homeOutline" size={16} />
        {labels.home}
      </Link>
      <Icon name="chevronRight" size={14} />
      <Link to={paths.albums} className={styles.crumbLink}>
        {labels.albums}
      </Link>
      <Icon name="chevronRight" size={14} />
      <span>{labels.requestSection}</span>
      <Icon name="chevronRight" size={14} />
      <span className={styles.current} aria-current="page">
        {crumb}
      </span>
    </nav>
  );
}

function HeaderActions({ total }: Pick<RequestPageHeaderProps, 'total'>) {
  return (
    <div className={styles.actions}>
      <Link to={paths.myCatalogRequests} className={styles.action}>
        <Icon name="history" size={16} />
        {labels.previousRequests}
        {total !== undefined && <span className={styles.count}>{total}</span>}
      </Link>
      <Link to={paths.albums} className={styles.action}>
        <Icon name="chevronLeft" size={16} />
        {labels.backToAlbums}
      </Link>
    </div>
  );
}

export function RequestPageHeader({ crumb, title, intro, total }: RequestPageHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <Breadcrumb crumb={crumb} />
        <HeaderActions total={total} />
      </div>
      <div className={styles.intro}>
        <h1 className={styles.title}>
          {title}
          <span className={styles.titleIcon}>
            <Icon name="verifiedUserOutline" size={26} />
          </span>
        </h1>
        <p className={styles.text}>{intro}</p>
      </div>
    </header>
  );
}
