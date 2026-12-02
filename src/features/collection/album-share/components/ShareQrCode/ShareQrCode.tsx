import { useState } from 'react';

import { Icon } from '@/components/Icon/Icon';
import { Modal } from '@/components/Modal/Modal';
import { cn } from '@/utils/cn';

import { albumShareTexts as texts } from '../../album-share.labels';
import { displayUrlOf } from '../../album-share.links';
import type { QrMatrix } from '../../album-share.qr';
import { useQrMatrix } from '../../hooks/useQrMatrix';
import styles from './ShareQrCode.module.css';

interface ShareQrCodeProps {
  /** O link público do álbum; `null` com o compartilhar desabilitado (R16). */
  url: string | null;
  title: string;
}

const QUIET_ZONE = 2;

function QrImage({
  matrix,
  label,
  large = false,
}: {
  matrix: QrMatrix;
  label: string;
  large?: boolean;
}) {
  const margin = large ? QUIET_ZONE : 0;
  const box = matrix.size + 2 * margin;
  return (
    <svg
      className={cn(styles.qr, large && styles.large)}
      viewBox={`${String(-margin)} ${String(-margin)} ${String(box)} ${String(box)}`}
      role="img"
      aria-label={label}
      shapeRendering="crispEdges"
    >
      {large && <rect x={-margin} y={-margin} width={box} height={box} className={styles.paper} />}
      <path d={matrix.path} />
    </svg>
  );
}

function QrTile({ matrix, label }: { matrix: QrMatrix | null; label: string }) {
  return (
    <span className={styles.tile}>
      {matrix ? <QrImage matrix={matrix} label={label} /> : <Icon name="qrCode" size={40} />}
    </span>
  );
}

function QrTexts({ canExpand, onExpand }: { canExpand: boolean; onExpand: () => void }) {
  return (
    <div className={styles.texts}>
      <p className={styles.title}>{texts.qrTitle}</p>
      <p className={styles.description}>{texts.qrDescription}</p>
      <button type="button" className={styles.expand} disabled={!canExpand} onClick={onExpand}>
        {texts.qrExpand}
        <Icon name="openInNew" size={12} />
      </button>
    </div>
  );
}

interface ExpandedQrProps {
  open: boolean;
  url: string;
  matrix: QrMatrix;
  label: string;
  onClose: () => void;
}

function ExpandedQr({ open, url, matrix, label, onClose }: ExpandedQrProps) {
  return (
    <Modal
      open={open}
      title={texts.qrTitle}
      subtitle={displayUrlOf(url)}
      size="narrow"
      onClose={onClose}
    >
      <QrImage matrix={matrix} label={label} large />
    </Modal>
  );
}

/** "QR Code Rápido" com o QR do link e "Ampliar QR", que abre o código maior para escanear (R13, L3). */
export function ShareQrCode({ url, title }: ShareQrCodeProps) {
  const matrix = useQrMatrix(url);
  const [isExpanded, setExpanded] = useState(false);
  const label = texts.qrImage(title);
  return (
    <section className={styles.box} aria-label={texts.qrTitle}>
      <QrTile matrix={matrix} label={label} />
      <QrTexts canExpand={matrix !== null} onExpand={() => setExpanded(true)} />
      {matrix && url && (
        <ExpandedQr
          open={isExpanded}
          url={url}
          matrix={matrix}
          label={label}
          onClose={() => setExpanded(false)}
        />
      )}
    </section>
  );
}
