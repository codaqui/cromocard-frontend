import { cn } from '@/utils/cn';
import { formatReaisWithCents } from '@/utils/formatReais';

import {
  hoursLeftOf,
  buyerInitialsOf,
  cardTitleOf,
  orderCodeOf,
  saleDateOf,
} from '../../sales.format';
import { salesTexts as texts } from '../../sales.labels';
import type { SaleListItem } from '../../sales.types';
import { SaleStatusBadge } from '../SaleStatusBadge/SaleStatusBadge';
import styles from './SalesTable.module.css';

export interface SaleActions {
  onGenerate: (sale: SaleListItem) => void;
  onDetails: (sale: SaleListItem) => void;
}

interface SalesTableProps extends SaleActions {
  sales: SaleListItem[];
  now: Date;
}

const AVATAR_TONES = ['info', 'positive', 'warning', 'neutral'] as const;

const toneOf = (name: string) => AVATAR_TONES[name.length % AVATAR_TONES.length] ?? 'neutral';

function CardCell({ card }: { card: SaleListItem['card'] }) {
  const detail = [card.conditionName, texts.unit].filter(Boolean).join(' • ');
  return (
    <span className={styles.card}>
      {card.frontImageUrl ? (
        <img src={card.frontImageUrl} alt="" className={styles.thumb} />
      ) : (
        <span className={styles.thumb} aria-hidden="true" />
      )}
      <span className={styles.stack}>
        <span className={styles.strong}>{cardTitleOf(card)}</span>
        <span className={styles.detail}>{detail}</span>
      </span>
    </span>
  );
}

function BuyerCell({ buyer }: { buyer: SaleListItem['buyer'] }) {
  return (
    <span className={styles.buyer}>
      <span className={cn(styles.avatar, styles[toneOf(buyer.displayName)])} aria-hidden="true">
        {buyerInitialsOf(buyer.displayName)}
      </span>
      <span className={styles.stack}>
        <span className={styles.name}>{buyer.displayName}</span>
        <span className={styles.muted}>{`${buyer.city} - ${buyer.state}`}</span>
      </span>
    </span>
  );
}

function statusNoteOf(sale: SaleListItem, now: Date): string | null {
  if (sale.status === 'PAID' && sale.shipBy) {
    const hours = hoursLeftOf(sale.shipBy, now);
    return hours > 0 ? texts.shipIn(hours) : texts.overdue;
  }
  if (sale.status === 'SHIPPED') return sale.trackingCode;
  return sale.status === 'COMPLETED' ? texts.released : null;
}

function StatusCell({ sale, now }: { sale: SaleListItem; now: Date }) {
  const note = statusNoteOf(sale, now);
  return (
    <span className={styles.stack}>
      <span>
        <SaleStatusBadge status={sale.status} />
      </span>
      {note && <span className={styles.muted}>{note}</span>}
    </span>
  );
}

function GenerateButton({
  sale,
  onGenerate,
}: { sale: SaleListItem } & Pick<SaleActions, 'onGenerate'>) {
  return (
    <button
      type="button"
      className={cn(styles.action, styles.primary)}
      onClick={() => onGenerate(sale)}
    >
      {texts.generate}
    </button>
  );
}

function ActionCell({ sale, onGenerate, onDetails }: { sale: SaleListItem } & SaleActions) {
  if (sale.status === 'PAID') return <GenerateButton sale={sale} onGenerate={onGenerate} />;
  if (sale.status === 'CANCELED') return null;
  if (sale.status === 'SHIPPED' && sale.trackingUrl) {
    return (
      <a className={styles.action} href={sale.trackingUrl} target="_blank" rel="noreferrer">
        {texts.track}
      </a>
    );
  }
  return (
    <button type="button" className={styles.action} onClick={() => onDetails(sale)}>
      {texts.details}
    </button>
  );
}

function SaleRow({ sale, now, ...actions }: { sale: SaleListItem; now: Date } & SaleActions) {
  return (
    <tr className={styles.row}>
      <td className={styles.order}>
        <span className={styles.stack}>
          <span className={styles.code}>{orderCodeOf(sale.code)}</span>
          <span className={styles.muted}>{saleDateOf(sale.createdAt, now)}</span>
        </span>
      </td>
      <td className={styles.cardCell}>
        <CardCell card={sale.card} />
      </td>
      <td className={styles.buyerCell}>
        <BuyerCell buyer={sale.buyer} />
      </td>
      <td className={styles.amount}>{formatReaisWithCents(sale.itemsAmount)}</td>
      <td className={styles.statusCell}>
        <StatusCell sale={sale} now={now} />
      </td>
      <td className={styles.actionCell}>
        <ActionCell sale={sale} {...actions} />
      </td>
    </tr>
  );
}

function SalesHead() {
  return (
    <thead>
      <tr className={styles.head}>
        {texts.columns.map((column) => (
          <th key={column} scope="col">
            {column}
          </th>
        ))}
      </tr>
    </thead>
  );
}

export function SalesTable({ sales, now, ...actions }: SalesTableProps) {
  return (
    <div className={styles.container}>
      <table className={styles.table} aria-label={texts.tableLabel}>
        <SalesHead />
        <tbody>
          {sales.map((sale) => (
            <SaleRow key={sale.id} sale={sale} now={now} {...actions} />
          ))}
        </tbody>
      </table>
    </div>
  );
}
