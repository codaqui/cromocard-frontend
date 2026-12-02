import { Link } from 'react-router';

import { Badge, type BadgeTone } from '@/components/Badge/Badge';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/Icon/icon-paths';
import { paths } from '@/routes/paths';

import type { CatalogRequestStatus } from '../../catalog-requests.types';
import { requestSubtitle, requestTitle } from '../../customer-requests.format';
import { myRequestsLabels as labels, requestStatusLabels } from '../../customer-requests.labels';
import type { MyCatalogRequest } from '../../customer-requests.types';
import styles from './MyRequestsPanel.module.css';

const STATUS_LOOK: Record<CatalogRequestStatus, { tone: BadgeTone; icon: IconName }> = {
  PENDING: { tone: 'warning', icon: 'hourglassEmpty' },
  APPROVED: { tone: 'success', icon: 'checkCircleOutline' },
  REJECTED: { tone: 'danger', icon: 'errorCircle' },
};

export function RequestStatusBadge({ status }: { status: CatalogRequestStatus }) {
  const { tone, icon } = STATUS_LOOK[status];
  return (
    <Badge tone={tone}>
      <Icon name={icon} size={12} />
      {requestStatusLabels[status]}
    </Badge>
  );
}

function RequestRow({ request }: { request: MyCatalogRequest }) {
  return (
    <li className={styles.row}>
      {request.imageUrl ? (
        <img className={styles.thumb} src={request.imageUrl} alt="" />
      ) : (
        <span className={styles.thumb} aria-hidden="true">
          <Icon name="cards" size={18} />
        </span>
      )}
      <div className={styles.info}>
        <strong className={styles.name}>{requestTitle(request)}</strong>
        <span className={styles.subtitle}>{requestSubtitle(request)}</span>
        <RequestStatusBadge status={request.status} />
      </div>
    </li>
  );
}

/** As 3 últimas solicitações do cliente, com o status (CCD023, R14 e L19). */
export function MyRequestsPanel({ requests }: { requests: MyCatalogRequest[] }) {
  return (
    <section className={styles.panel} aria-label={labels.title}>
      <header className={styles.header}>
        <h2 className={styles.title}>
          <Icon name="receiptLong" size={20} />
          {labels.title}
        </h2>
        <Link to={paths.myCatalogRequests} className={styles.seeAll}>
          {labels.seeAll}
        </Link>
      </header>
      {requests.length === 0 ? (
        <p className={styles.empty}>{labels.empty}</p>
      ) : (
        <ul className={styles.list}>
          {requests.map((request) => (
            <RequestRow key={request.id} request={request} />
          ))}
        </ul>
      )}
    </section>
  );
}
