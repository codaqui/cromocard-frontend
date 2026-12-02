import { Icon } from '@/components/Icon/Icon';

import { previewLabels as labels } from '../../customer-requests.labels';
import type { PreviewItem } from '../../customer-requests.types';
import styles from './RequestPreview.module.css';

export function PreviewCard({ item }: { item: PreviewItem }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardHeader}>
        <span className={styles.eyebrow}>{item.eyebrow}</span>
        {item.year !== null && <span className={styles.year}>{item.year}</span>}
        <Icon name="verifiedUser" size={16} />
      </div>
      <div className={styles.frame}>
        {item.imageUrl ? (
          <img className={styles.image} src={item.imageUrl} alt={`Prévia: ${item.name}`} />
        ) : (
          <span className={styles.noImage}>{labels.noPhoto}</span>
        )}
        {item.footnote && <span className={styles.footnote}>{item.footnote}</span>}
      </div>
    </div>
  );
}

export interface RequestPreviewProps {
  description: string;
  /** O que aparece no lugar do nome ainda vazio ("Nome da carta", "Nome do álbum"). */
  namePlaceholder: string;
  item: PreviewItem;
}

/** "Prévia no catálogo", atualizada enquanto o cliente digita, sem preço (CCD023, R13; CCD010, R12). */
export function RequestPreview({ description, namePlaceholder, item }: RequestPreviewProps) {
  return (
    <section className={styles.panel} aria-label={labels.title}>
      <h2 className={styles.title}>
        <Icon name="visibility" size={20} />
        {labels.title}
      </h2>
      <p className={styles.description}>{description}</p>
      <div className={styles.showcase}>
        <PreviewCard item={item} />
        <strong className={styles.name}>{item.name || namePlaceholder}</strong>
        <span className={styles.details}>{item.details}</span>
      </div>
    </section>
  );
}
